//! Resolve the profile before Tauri, the profile lock and any workers start.
use std::{
    env, fs,
    path::{Path, PathBuf},
};

#[tauri::command]
pub fn portable_mode() -> bool {
    cfg!(all(windows, not(debug_assertions))) && tauri::utils::platform::bundle_type().is_none()
}

#[tauri::command]
pub fn picker_directory(projects: bool) -> Result<Option<PathBuf>, String> {
    if !portable_mode() {
        return Ok(None);
    }
    let base = root()?;
    let folder = base.join(if projects { "Projects" } else { "Plugins" });
    Ok(Some(if folder.is_dir() { folder } else { base }))
}

pub fn root() -> Result<PathBuf, String> {
    let exe = env::current_exe().map_err(|e| e.to_string())?;
    Ok(exe.parent().ok_or("无法定位程序目录")?.to_owned())
}

pub fn profile_environment(data: PathBuf) -> [(&'static str, PathBuf); 9] {
    let cache = data.join("Cache");
    [
        ("USERPROFILE", data.clone()),
        ("HOME", data.clone()),
        ("APPDATA", data.join("Roaming")),
        ("LOCALAPPDATA", data.join("Local")),
        ("WEBVIEW2_USER_DATA_FOLDER", data.join("WebView2")),
        ("XDG_CACHE_HOME", cache.clone()),
        ("MPLCONFIGDIR", cache.join("matplotlib")),
        ("PYTHONPYCACHEPREFIX", cache.join("pycache")),
        ("HF_HOME", cache.join("huggingface")),
    ]
}

pub fn initialize() -> Result<(), String> {
    if !portable_mode() {
        return Ok(());
    }
    let base = root()?;
    let data = base.join("Data");
    for key in ["Roaming", "Local", "Temp", "WebView2", "Desktop"] {
        let dir = data.join(key);
        fs::create_dir_all(&dir)
            .map_err(|e| format!("请解压到可写目录。{}：{e}", dir.display()))?;
    }
    tempfile::NamedTempFile::new_in(&data).map_err(|e| {
        format!(
            "便携数据目录不可写，请移动到可写位置。{}：{e}",
            data.display()
        )
    })?;
    env::set_current_dir(&base).map_err(|e| e.to_string())?;
    for key in ["TEMP", "TMP", "TMPDIR"] {
        env::set_var(key, data.join("Temp"));
    }
    for (name, path) in profile_environment(data) {
        env::set_var(name, path)
    }
    Ok(())
}

fn relocated<'a>(path: &'a Path, name: &str, target: &Path) -> Option<(&'a Path, PathBuf)> {
    let old = crate::next2_install::data_root(path).ok()?;
    if old == target || !old.ends_with("Data/Roaming/cruciblebox") {
        return None;
    }
    let relative = path.strip_prefix(old.join("plugins")).ok()?;
    if !relative.starts_with(name)
        || !relative
            .components()
            .all(|c| matches!(c, std::path::Component::Normal(_)))
    {
        return None;
    }
    Some((
        old.ancestors().nth(3)?,
        target.join("plugins").join(relative),
    ))
}

pub fn relocate_plugins(db: &crate::db::Db, target: &Path) -> Result<(), String> {
    if !portable_mode() {
        return Ok(());
    }
    let mut moved = std::collections::HashSet::new();
    for (id, name, path) in db.plugin_all_roots()? {
        if let Some((old, new)) = relocated(Path::new(&path), &name, target) {
            if new.is_dir() && moved.insert(old.to_owned()) {
                cruciblebox_repository::task_projection::migrate_portable_refs(
                    db.repository(),
                    old,
                )
                .map_err(|e| e.to_string())?;
            }
            db.plugin_update_installed_path(&id, &new.to_string_lossy())
                .map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

pub fn workspace() -> Result<PathBuf, String> {
    if portable_mode() {
        root()
    } else {
        Ok(crate::data_dir::resolve_paths(None).1)
    }
}

fn measure(dir: &Path, clean: bool) -> std::io::Result<u64> {
    let meta = match fs::symlink_metadata(dir) {
        Ok(m) => m,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(0),
        Err(e) => return Err(e),
    };
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        if meta.file_attributes() & 0x400 != 0 {
            return Ok(0);
        }
    }
    if meta.is_file() {
        let disposable = match dir.extension().and_then(|s| s.to_str()) {
            Some("part" | "pyc") => true,
            Some("zip") => dir.starts_with(crate::marketplace_download::cache_root()),
            _ => false,
        };
        if clean
            && disposable
            && meta
                .modified()?
                .elapsed()
                .is_ok_and(|age| age.as_secs() > 7 * 86400)
        {
            fs::remove_file(dir)?;
            return Ok(0);
        }
        return Ok(meta.len());
    }
    let mut bytes = 0;
    for entry in fs::read_dir(dir)? {
        bytes += measure(&entry?.path(), clean)?;
    }
    Ok(bytes)
}

#[tauri::command(async)]
pub fn storage_overview(
    window: tauri::WebviewWindow,
    action: String,
) -> Result<serde_json::Value, String> {
    if window.label() != "main" {
        return Err("unauthorized".into());
    }
    let base = workspace()?;
    let profile = crate::data_dir::resolve_paths(None).1;
    let data = if portable_mode() {
        base.join("Data")
    } else {
        profile.clone()
    };
    fs::create_dir_all(&data).map_err(|e| e.to_string())?;
    if action == "open" {
        std::process::Command::new("explorer.exe")
            .arg(&data)
            .spawn()
            .map_err(|e| e.to_string())?;
        return Ok(serde_json::Value::Null);
    }
    let cache = data.join("Cache");
    let temp = data.join("Temp");
    if action == "clean" && portable_mode() {
        for dir in [cache.join("pycache"), temp.join("cruciblebox-marketplace")] {
            if dir.exists()
                && dir
                    .canonicalize()
                    .map_err(|e| e.to_string())?
                    .starts_with(base.canonicalize().map_err(|e| e.to_string())?)
            {
                measure(&dir, true).map_err(|e| e.to_string())?;
            }
        }
    }
    let size = |p: PathBuf| measure(&p, false).map_err(|e| e.to_string());
    let plugins = size(profile.join("plugins"))?;
    let runtime = size(profile.join("plugin-resources"))?;
    let cache_bytes = size(cache)? + size(temp)?;
    let projects = size(base.join("Projects"))?;
    let mut user = size(data.clone())?.saturating_sub(plugins + runtime + cache_bytes);
    if !portable_mode() {
        user = user.saturating_sub(projects + size(base.join("Outputs"))?);
    }
    let app = root()?;
    let program = size(env::current_exe().map_err(|e| e.to_string())?)?
        + if portable_mode() {
            size(app.join("App"))?
        } else {
            size(app.join("cruciblebox-plugin-host.exe"))? + size(app.join("WebView2Loader.dll"))?
        };
    Ok(serde_json::json!({"path":data,"sizes":{
        "程序":program,"插件":plugins+if portable_mode(){size(base.join("Plugins"))?}else{0},
        "运行资源":runtime+size(base.join("Runtime"))?,"缓存及临时文件":cache_bytes,
        "项目与输出":projects+size(base.join("Outputs"))?,"其他数据":user
    }}))
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn only_move_managed_plugins() {
        let target = Path::new("新 工具箱/Data/Roaming/cruciblebox");
        let tail = Path::new("plugins/demo")
            .join(cruciblebox_next2_protocol::CODE_DIRECTORY)
            .join("1.0.0");
        assert_eq!(
            relocated(
                &Path::new("old/Data/Roaming/cruciblebox").join(&tail),
                "demo",
                target
            ),
            Some((Path::new("old"), target.join(&tail)))
        );
        assert_eq!(
            relocated(&Path::new("outside").join(tail), "demo", target),
            None
        );
    }
}
