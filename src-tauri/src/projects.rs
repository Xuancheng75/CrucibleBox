use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    fs::{self, File},
    io::{self, Write},
    path::{Path, PathBuf},
    time::{SystemTime, UNIX_EPOCH},
};
const FOLDERS: [&str; 4] = ["Inputs", "Documents", "Artifacts", "Outputs"];
#[derive(Serialize, Deserialize)]
struct Project {
    id: String,
    name: String,
    created: u64,
    modified: u64,
    external: Vec<PathBuf>,
}
fn now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs()
}
fn invalid(msg: &str) -> io::Error {
    io::Error::new(io::ErrorKind::InvalidInput, msg)
}
fn valid_name(name: &str) -> io::Result<()> {
    if name.trim().is_empty()
        || name.contains(['/', '\\', ':', '*', '?', '"', '<', '>', '|'])
        || name.ends_with(['.', ' '])
    {
        return Err(invalid("请输入有效项目名称"));
    }
    Ok(())
}
fn save(dir: &Path, p: &Project) -> io::Result<()> {
    let mut tmp = tempfile::NamedTempFile::new_in(dir)?;
    serde_json::to_writer_pretty(&mut tmp, p)?;
    tmp.flush()?;
    tmp.persist(dir.join("project.json"))?;
    Ok(())
}
fn files(dir: &Path) -> io::Result<Vec<PathBuf>> {
    let mut result = Vec::new();
    let mut folders: Vec<_> = FOLDERS.into_iter().map(PathBuf::from).collect();
    while let Some(relative) = folders.pop() {
        let folder = dir.join(&relative);
        let metadata = fs::symlink_metadata(&folder)?;
        #[cfg(windows)]
        {
            use std::os::windows::fs::MetadataExt;
            if metadata.file_attributes() & 0x400 != 0 {
                return Err(invalid("项目子目录不能是链接或联接点"));
            }
        }
        if !metadata.is_dir() {
            return Err(invalid("项目目录无效"));
        }
        for entry in fs::read_dir(folder)? {
            let entry = entry?;
            let kind = entry.file_type()?;
            let path = relative.join(entry.file_name());
            if kind.is_dir() {
                folders.push(path);
            } else if kind.is_file() {
                result.push(path);
            }
        }
    }
    result.sort();
    Ok(result)
}
fn project(
    base: &Path,
    action: &str,
    folder: &str,
    name: &str,
    db: &cruciblebox_repository::Db,
    paths: Vec<PathBuf>,
) -> io::Result<Value> {
    let root = base.join("Projects");
    if action == "create" {
        fs::create_dir_all(&root)?;
    }
    if action == "names" {
        return Ok(json!(
            cruciblebox_repository::task_projection::project_names(db).map_err(io::Error::other)?
        ));
    }
    if action == "list" {
        if !root.try_exists()? {
            return Ok(json!([]));
        }
        let mut list = Vec::new();
        for ent in fs::read_dir(root)? {
            let ent = ent?;
            if ent.file_type()?.is_dir() && ent.path().join("project.json").is_file() {
                list.push(ent.file_name().to_string_lossy().into_owned())
            }
        }
        list.sort();
        return Ok(json!(list));
    }
    let external = Path::new(folder).is_absolute();
    let mut dir = if external && action != "create" {
        let selected = PathBuf::from(folder);
        if selected.file_name().is_none() {
            return Err(invalid("请选择项目目录"));
        }
        selected
    } else {
        valid_name(folder)?;
        root.join(folder)
    };
    let mut p: Project = if action == "create" {
        fs::create_dir(&dir)?;
        for sub in FOLDERS {
            fs::create_dir(dir.join(sub))?
        }
        Project {
            id: crate::rand_token::random_token_hex().map_err(io::Error::other)?,
            name: folder.to_owned(),
            created: now(),
            modified: now(),
            external: vec![],
        }
    } else {
        if !external && !dir.canonicalize()?.starts_with(root.canonicalize()?) {
            return Err(invalid("项目目录越界"));
        }
        serde_json::from_reader(File::open(dir.join("project.json"))?)?
    };
    let mut output = None;
    let mut entries = files(&dir)?;
    let relocated = cruciblebox_repository::task_projection::open_project(db, &p.id, &dir)?;
    match action {
        "rename" => {
            valid_name(name)?;
            let dest = dir.with_file_name(name);
            if dest.exists() {
                return Err(invalid("同名项目已存在"));
            }
            cruciblebox_repository::task_projection::rename_project(db, &p.id, &dir, &dest)?;
            dir = dest;
            p.name = name.to_owned();
        }
        "copy" | "link" => {
            for path in paths {
                if !path.is_absolute() || !path.is_file() {
                    return Err(invalid("请选择已有文件"));
                }
                if action == "link" {
                    if !p.external.contains(&path) {
                        p.external.push(path)
                    }
                    continue;
                }
                let dest = dir
                    .join("Inputs")
                    .join(path.file_name().ok_or_else(|| invalid("文件名无效"))?);
                let mut tmp = tempfile::NamedTempFile::new_in(dir.join("Inputs"))?;
                io::copy(&mut File::open(path)?, &mut tmp)?;
                tmp.persist_noclobber(dest)?;
            }
            entries = files(&dir)?;
        }
        "export" => {
            let out = base.join("Outputs");
            fs::create_dir_all(&out)?;
            let tmp = tempfile::NamedTempFile::new_in(&out)?;
            let mut zip = zip::ZipWriter::new(tmp);
            for sub in FOLDERS {
                zip.add_directory(format!("{sub}/"), zip::write::SimpleFileOptions::default())?;
            }
            for path in entries
                .iter()
                .map(PathBuf::as_path)
                .chain([Path::new("project.json")])
            {
                zip.start_file(
                    path.to_string_lossy().replace('\\', "/"),
                    zip::write::SimpleFileOptions::default(),
                )?;
                io::copy(&mut File::open(dir.join(path))?, &mut zip)?;
            }
            let basename = dir
                .file_name()
                .ok_or_else(|| invalid("项目目录无效"))?
                .to_string_lossy();
            let dest = out.join(format!("{}-{}.zip", basename, now()));
            zip.finish()?.persist_noclobber(&dest)?;
            output = Some(dest);
        }
        "create" | "open" => {}
        _ => return Err(invalid("未知项目操作")),
    }
    if action != "open" && action != "export" {
        p.modified = now();
        save(&dir, &p)?;
    }
    let key = if dir.parent() == Some(root.as_path()) {
        dir.strip_prefix(&root).unwrap()
    } else {
        &dir
    };
    Ok(
        json!({"relocated":relocated,"project":p,"folder":key,"dir":dir,"files":entries,"output":output}),
    )
}
pub(crate) fn approved_outputs(
    db: &cruciblebox_repository::Db,
    folder: Option<&str>,
) -> Result<(PathBuf, Option<String>), String> {
    let root = crate::portable::workspace()?;
    let Some(folder) = folder else {
        return Ok((root.join("Outputs"), None));
    };
    let info = project(&root, "open", folder, "", db, vec![]).map_err(|e| e.to_string())?;
    Ok((
        root.join("Projects").join(folder).join("Outputs"),
        Some(info["project"]["id"].as_str().ok_or("无效项目")?.into()),
    ))
}

#[tauri::command(async)]
pub fn project_action(
    window: tauri::WebviewWindow,
    db: tauri::State<'_, std::sync::Arc<std::sync::Mutex<crate::db::Db>>>,
    action: String,
    folder: String,
    name: String,
    paths: Vec<PathBuf>,
) -> Result<Value, String> {
    if window.label() != "main" {
        return Err("unauthorized".into());
    }
    let db = db.lock().unwrap().clone();
    project(
        &crate::portable::workspace()?,
        &action,
        &folder,
        &name,
        db.repository(),
        paths,
    )
    .map_err(|e| e.to_string())
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn move_and_export() {
        let t = tempfile::tempdir().unwrap();
        let root = t.path();
        let input = root.join("表 1.csv");
        fs::write(&input, "x,y").unwrap();
        let db = cruciblebox_repository::Db::open(Path::new(":memory:")).unwrap();
        let run = |action, paths| project(root, action, "实验 一", "", &db, paths);
        let id = run("create", vec![]).unwrap()["project"]["id"].clone();
        run("copy", vec![input.clone()]).unwrap();
        assert!(run("copy", vec![input]).is_err());
        let nested = root.join("Projects/实验 一/Outputs/报告/插图");
        fs::create_dir_all(&nested).unwrap();
        fs::write(nested.join("图.svg"), "<svg/>").unwrap();
        let new = root.join("new");
        fs::create_dir(&new).unwrap();
        fs::rename(root.join("Projects"), new.join("Projects")).unwrap();
        let result = project(&new, "export", "实验 一", "", &db, vec![]).unwrap();
        assert_eq!(result["project"]["id"], id);
        let relocated = new.join("Projects/实验 一");
        let opened = project(root, "open", relocated.to_str().unwrap(), "", &db, vec![]).unwrap();
        assert_eq!(opened["project"]["id"], id);
        assert_eq!(opened["folder"], json!(relocated));
        let mut z =
            zip::ZipArchive::new(File::open(result["output"].as_str().unwrap()).unwrap()).unwrap();
        assert_eq!(z.by_name("Inputs/表 1.csv").unwrap().size(), 3);
        assert_eq!(z.by_name("Outputs/报告/插图/图.svg").unwrap().size(), 6);
        assert!(project(root, "open", "..", "", &db, vec![]).is_err());
    }
}
