//! The model selects indices only. The trusted window supplies all file paths.
use super::{protocol, Execution, Manager};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    fs,
    path::PathBuf,
    sync::Arc,
    time::{Duration, Instant},
};
use tauri::{Emitter, State, WebviewWindow};

#[derive(Clone, Serialize, Deserialize, PartialEq)]
pub struct Tool {
    plugin: String,
    version: String,
    method: String,
    description: String,
    input: String,
    output: String,
}
#[derive(Serialize, Deserialize)]
pub struct Plan {
    tools: Vec<Tool>,
    sources: Vec<Vec<usize>>,
    inputs: Vec<PathBuf>,
    project: Option<String>,
    run: String,
}

fn formats(method: &str) -> Option<(&str, &str)> {
    let (input, output) = method.strip_prefix("assistant.")?.split_once('.')?;
    let valid = |s: &str| {
        !s.is_empty()
            && s.len() <= 12
            && s.bytes()
                .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit())
    };
    (valid(input) && valid(output)).then_some((input, output))
}
fn validate(plan: &Plan, available: &[Tool]) -> Result<(), String> {
    if plan.tools.is_empty()
        || plan.tools.len() > 16
        || plan.sources.len() != plan.tools.len()
        || plan.inputs.is_empty()
        || plan.inputs.len() > 64
    {
        return Err("请选择文件和 1 到 16 个步骤".into());
    }
    if plan.run.len() != 36 || !plan.run.bytes().all(|b| b.is_ascii_hexdigit() || b == b'-') {
        return Err("计划标识无效".into());
    }
    for (i, tool) in plan.tools.iter().enumerate() {
        if !available.contains(tool) {
            return Err("插件能力或版本已变化，请重新确认".into());
        }
        let sources = &plan.sources[i];
        if sources.is_empty()
            || sources.len() > i + 1
            || sources.iter().any(|&s| s > i)
            || !sources.windows(2).all(|pair| pair[0] < pair[1])
            || (sources[0] == 0 && plan.inputs.len() + sources.len() - 1 > 64)
        {
            return Err(format!("第 {} 步输入引用无效", i + 1));
        }
        if tool.input == "files" {
            continue;
        }
        let matches = if sources.len() != 1 {
            false
        } else if sources[0] == 0 {
            plan.inputs.len() == 1
                && plan.inputs[0].extension().is_some_and(|e| {
                    e.to_str()
                        .is_some_and(|s| s.eq_ignore_ascii_case(&tool.input))
                })
        } else {
            plan.tools[sources[0] - 1].output == tool.input
        };
        if !matches {
            return Err(format!("第 {} 步需要 {} 输入", i + 1, tool.input));
        }
    }
    Ok(())
}
impl Manager {
    fn assistant_tools(&self) -> Result<Vec<Tool>, String> {
        let registry = self.registry()?;
        let mut result = vec![];
        for binding in registry.providers() {
            if !binding.export.id.starts_with("assistant-")
                || !registry.provider_enabled(&binding.provider_id)
            {
                continue;
            }
            for method in &binding.export.methods {
                if let protocol::ServiceMethod::CapabilityMethod(m) = method {
                    if let (Some((input, output)), Some(description)) =
                        (formats(&m.name), &m.ai_description)
                    {
                        result.push(Tool {
                            plugin: binding.provider_id.clone(),
                            version: binding.provider_version.clone(),
                            method: m.name.clone(),
                            description: description.clone(),
                            input: input.into(),
                            output: output.into(),
                        });
                    }
                }
            }
        }
        Ok(result)
    }
    fn observe_plan(&self, owner: &str) {
        let app = self.services.platform.app_handle.clone();
        self.services.runtime.set_observer(
            owner,
            crate::host_task::executor_observer(
                self.db.clone(),
                Arc::new(move |event, payload| {
                    if let Some(app) = &app {
                        let _ = app.emit(event, payload);
                    }
                }),
                owner,
            ),
        );
    }
    fn run_steps(
        self: &Arc<Self>,
        ctx: &crate::task_runtime::Context,
        plan: Plan,
        folder: PathBuf,
        project_id: Option<String>,
    ) -> Result<Value, String> {
        let parent = ctx.task_id();
        let mut results = vec![plan.inputs];
        let count = plan.tools.len();
        let runtime = &self.services.runtime;
        for (index, tool) in plan.tools.into_iter().enumerate() {
            ctx.check_cancelled()?;
            let target = folder.join(format!("{}-{}.{}", plan.run, index + 1, tool.output));
            if target.exists() {
                return Err("输出文件已经存在，请重新生成计划".into());
            }
            let row = self.record(&tool.plugin)?;
            let plugin = self.installed(&row)?;
            if row.version != tool.version
                || !plugin
                    .manifest()
                    .permissions
                    .iter()
                    .any(|s| s == "tasks:execute")
            {
                return Err("插件版本或任务权限已改变".into());
            }
            let inputs_resolved = plan.sources[index]
                .iter()
                .flat_map(|&s| &results[s])
                .map(fs::canonicalize)
                .collect::<std::io::Result<Vec<_>>>()
                .map_err(|e| e.to_string())?;
            let params = json!({"inputs":inputs_resolved,"output":target});
            let method = plugin
                .manifest()
                .exports
                .iter()
                .filter(|e| e.id.starts_with("assistant-"))
                .flat_map(|e| &e.methods)
                .find_map(|m| match m {
                    protocol::ServiceMethod::CapabilityMethod(m)
                        if m.name == tool.method
                            && m.ai_description.as_ref() == Some(&tool.description) =>
                    {
                        Some(m)
                    }
                    _ => None,
                })
                .ok_or("METHOD_UNAVAILABLE")?;
            if !protocol::matches_capability(&method.params, &params) {
                return Err("插件参数不符合声明".into());
            }
            let schema = method.result.clone();
            let req=protocol::validate_request(&json!({"wireVersion":protocol::WIRE_VERSION,"requestId":crate::rand_token::random_token_hex()?,"session":crate::rand_token::random_token_hex()?,"target":{"kind":"backend"},"method":tool.method,"params":params}).to_string())?;
            let route = self
                .registry()?
                .resolve(&tool.plugin, &req, "approved-plan")?;
            let manager = self.clone();
            let provider = tool.plugin.clone();
            let owner = row.id;
            let title = format!("{} · {}", index + 1, tool.method);
            ctx.update_progress("execute", (index * 100 / count) as u32, &title, None);
            self.observe_plan(&owner);
            let expected = target.clone();
            let child = runtime.enqueue(
                &owner,
                &format!("next2:{provider}"),
                Box::new(move |child| {
                    child.check_cancelled()?;
                    let result = manager.execute(
                        &provider,
                        &req,
                        route,
                        Execution {
                            approved_output: Some(&expected),
                            task: Some((child, &provider)),
                            deadline: Some(Instant::now() + Duration::from_secs(600)),
                            ..Execution::default()
                        },
                    );
                    manager.file_operations.clear_task(&child.task_id())?;
                    let value = result.map_err(|e| format!("{}: {}", e.code, e.message))?;
                    if !protocol::matches_capability(&schema, &value)
                        || value["path"] != json!(expected)
                        || !expected.is_file()
                    {
                        return Err("插件没有生成批准的结果".into());
                    }
                    Ok(value)
                }),
            )?;
            let linked = cruciblebox_repository::task_projection::link_plan(
                &*self.db.lock().map_err(|_| "STORAGE_UNAVAILABLE")?,
                &child,
                Some(&parent),
                project_id.as_deref(),
                None,
            );
            if let Err(e) = linked {
                runtime.cancel(&owner, &child);
                return Err(e);
            }
            loop {
                if ctx.is_cancelled() {
                    runtime.cancel(&owner, &child);
                    return Err("已取消".into());
                }
                let state = runtime.get(&owner, &child).ok_or("任务记录不存在")?;
                if let Some(message) = state["error"]["message"].as_str() {
                    return Err(format!("{title}：{message}"));
                }
                match state["status"].as_str() {
                    Some("succeeded") => break,
                    Some("failed" | "interrupted" | "cancelled") => {
                        return Err(format!(
                            "{title}：{}",
                            state["error"]["message"].as_str().unwrap_or("执行中断")
                        ))
                    }
                    _ => std::thread::sleep(Duration::from_millis(150)),
                }
            }
            results.push(vec![target]);
        }
        Ok(json!({"outputPath":results[count][0]}))
    }
}

#[tauri::command(async)]
pub fn assistant_tools(
    window: WebviewWindow,
    backend: State<'_, Arc<crate::next_backend::Manager>>,
) -> Result<Vec<Tool>, String> {
    if window.label() != "main" {
        return Err("unauthorized".into());
    }
    backend.next2.assistant_tools()
}
#[tauri::command(async)]
pub fn assistant_review(
    window: WebviewWindow,
    db: State<'_, Arc<std::sync::Mutex<crate::db::Db>>>,
    id: String,
) -> Result<Value, String> {
    if window.label() != "main" {
        return Err("unauthorized".into());
    }
    let mut plan =
        cruciblebox_repository::task_projection::task_plan(db.lock().unwrap().repository(), &id)?;
    if let Some(dir) = plan["project"].as_str() {
        let root = crate::portable::workspace()?.join("Projects");
        if let Ok(folder) = std::path::Path::new(dir).strip_prefix(root) {
            plan["project"] = json!(folder);
        }
    }
    Ok(plan)
}

#[tauri::command(async)]
pub fn assistant_start(
    window: WebviewWindow,
    backend: State<'_, Arc<crate::next_backend::Manager>>,
    plan: Plan,
) -> Result<String, String> {
    if window.label() != "main" {
        return Err("unauthorized".into());
    }
    start_approved(backend.next2.clone(), plan)
}

pub(crate) fn start_approved(manager: Arc<Manager>, plan: Plan) -> Result<String, String> {
    validate(&plan, &manager.assistant_tools()?)?;
    if plan.inputs.iter().any(|p| !p.is_absolute() || !p.is_file()) {
        return Err("输入文件不存在".into());
    }
    let db = manager
        .db
        .lock()
        .map_err(|_| "STORAGE_UNAVAILABLE")?
        .clone();
    let (folder, project) =
        crate::projects::approved_outputs(db.repository(), plan.project.as_deref())?;
    fs::create_dir_all(&folder).map_err(|e| e.to_string())?;
    let folder = folder.canonicalize().map_err(|e| e.to_string())?;
    let runtime = manager.services.runtime.clone();
    manager.observe_plan("assistant");
    let id = runtime.start(
        "assistant",
        "approved-plan",
        Box::new(move |ctx| {
            cruciblebox_repository::task_projection::link_plan(
                &db,
                &ctx.task_id(),
                None,
                project.as_deref(),
                Some(json!(plan)),
            )?;
            manager.run_steps(ctx, plan, folder, project)
        }),
    )?;
    Ok(id)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn reject_substitution() {
        let tool = Tool {
            plugin: "fixture".into(),
            version: "1".into(),
            method: "assistant.csv.md".into(),
            description: "fixture".into(),
            input: "csv".into(),
            output: "md".into(),
        };
        let mut plan = Plan {
            tools: vec![tool.clone()],
            sources: vec![vec![0]],
            inputs: vec![PathBuf::from("table.csv")],
            project: None,
            run: "a".repeat(36),
        };
        assert!(validate(&plan, std::slice::from_ref(&tool)).is_ok());
        plan.tools[0].method = "run".into();
        assert!(validate(&plan, &[tool]).is_err());
        assert!(formats("assistant.csv.../bad").is_none());
    }
}
