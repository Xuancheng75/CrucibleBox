use serde::Deserialize;
use serde_json::{json, Value};
use std::{io::Read, net::IpAddr, time::Duration};

#[derive(Deserialize)]
pub struct Query {
    base: String,
    model: String,
    key: String,
    timeout: u64,
    prompt: Option<String>,
    system: Option<String>,
}
fn endpoint(base: &str, child: &str) -> Result<String, String> {
    let mut url = url::Url::parse(base).map_err(|e| e.to_string())?;
    let local = match url.host() {
        Some(url::Host::Ipv4(addr)) => IpAddr::V4(addr).is_loopback(),
        Some(url::Host::Ipv6(addr)) => addr.is_loopback(),
        Some(url::Host::Domain("localhost")) => {
            url.set_host(Some("127.0.0.1")).map_err(|e| e.to_string())?;
            true
        }
        _ => false,
    };
    if !local
        || !matches!(url.scheme(), "http" | "https")
        || !url.username().is_empty()
        || url.password().is_some()
        || url.query().is_some()
        || url.fragment().is_some()
    {
        return Err("仅支持本机回环 API 地址".into());
    }
    Ok(format!("{}/{child}", url.as_str().trim_end_matches('/')))
}

fn query(q: Query) -> Result<Value, String> {
    if !(1..=600).contains(&q.timeout) {
        return Err("超时范围为 1 到 600 秒".into());
    }
    let agent = ureq::AgentBuilder::new()
        .try_proxy_from_env(false)
        .redirects(0)
        .timeout(Duration::from_secs(q.timeout))
        .build();
    let mut req = if q.prompt.is_some() {
        agent.post(&endpoint(&q.base, "chat/completions")?)
    } else {
        agent.get(&endpoint(&q.base, "models")?)
    };
    if !q.key.is_empty() {
        if q.key.contains(['\r', '\n']) {
            return Err("密钥不能包含换行".into());
        }
        req = req.set("Authorization", &format!("Bearer {}", q.key));
    }
    let chat = q.prompt.is_some();
    let response = if let Some(prompt) = q.prompt {
        if q.model.trim().is_empty() {
            return Err("请先选择模型".into());
        }
        let mut messages = Vec::new();
        if let Some(system) = q.system {
            messages.push(json!({"role":"system","content":system}));
        }
        messages.push(json!({"role":"user","content":prompt}));
        req.set("Content-Type", "application/json")
            .send_string(&json!({"model":q.model,"stream":false,"messages":messages}).to_string())
    } else {
        req.call()
    }
    .map_err(|e| e.to_string())?;
    if response.status() != 200 {
        return Err(format!(
            "本地模型响应 HTTP {}，不跟随重定向",
            response.status()
        ));
    }
    let value: Value = serde_json::from_reader(response.into_reader().take(4 * 1024 * 1024))
        .map_err(|e| e.to_string())?;
    if chat {
        return value["choices"][0]["message"]["content"]
            .as_str()
            .map(|s| json!(s))
            .ok_or("模型未返回文本".into());
    }
    let models = value["data"]
        .as_array()
        .ok_or("模型列表格式错误")?
        .iter()
        .filter_map(|m| m["id"].as_str())
        .collect::<Vec<_>>();
    Ok(json!(models))
}

#[tauri::command(async)]
pub fn local_ai(window: tauri::WebviewWindow, query_data: Query) -> Result<Value, String> {
    if window.label() != "main" {
        return Err("unauthorized".into());
    }
    query(query_data)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn loopback_only() {
        assert_eq!(
            endpoint("http://localhost:8000/v1/", "models").unwrap(),
            "http://127.0.0.1:8000/v1/models"
        );
        assert!(endpoint("http://[::1]:5000/v1", "models").is_ok());
        for base in [
            "https://example.org",
            "http://192.168.1.1",
            "http://localhost@example.org",
            "file:///c:/",
            "http://127.0.0.1?key=1",
        ] {
            assert!(endpoint(base, "models").is_err());
        }
    }
    #[test]
    fn local_api() {
        use std::{io::Write, net::TcpListener};
        let socket = TcpListener::bind("127.0.0.1:0").unwrap();
        let base = format!("http://{}/v1", socket.local_addr().unwrap());
        let worker = std::thread::spawn(move || {
            for response in ["200 OK", "302 Found"] {
                let (mut stream, _) = socket.accept().unwrap();
                let mut buf = [0; 4096];
                let n = stream.read(&mut buf).unwrap();
                assert!(buf[..n].starts_with(b"GET /v1/models "));
                let body = if response.starts_with("302") {
                    String::new()
                } else {
                    json!({"data":[{"id":"fixture"}]}).to_string()
                };
                let reply=format!("HTTP/1.1 {response}\r\nLocation: http://127.0.0.1:1/\r\nConnection: close\r\nContent-Length: {}\r\n\r\n{body}",body.len());
                stream.write_all(reply.as_bytes()).unwrap();
            }
        });
        let request = || {
            query(Query {
                base: base.clone(),
                model: String::new(),
                key: String::new(),
                timeout: 5,
                prompt: None,
                system: None,
            })
        };
        assert_eq!(request().unwrap(), json!(["fixture"]));
        assert!(request().unwrap_err().contains("302"));
        worker.join().unwrap();
    }
}
