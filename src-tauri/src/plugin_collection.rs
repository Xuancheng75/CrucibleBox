use super::{
    marketplace_artifact_matches, validate_catalog, Db, MarketplaceCatalog,
    MarketplaceCatalogPlugin, MARKETPLACE_MAX_CATALOG_BYTES,
};
use base64::{engine::general_purpose::STANDARD, Engine};
use minisign_verify::{PublicKey, Signature};
use semver::Version;
use serde_json::{json, Value};
use std::{
    fs::File,
    io::Read,
    path::Path,
    sync::{Arc, Mutex},
};
use tauri::{State, WebviewWindow};

pub(super) fn check_version(plugin: &MarketplaceCatalogPlugin) -> Result<(), String> {
    if let Some(min) = &plugin.min_host_version {
        if Version::parse(min).map_err(|e| e.to_string())?
            > Version::parse(env!("CARGO_PKG_VERSION")).unwrap()
        {
            return Err(format!("{} 需要宿主 {min} 或更高版本", plugin.id));
        }
    }
    Ok(())
}

fn entry(archive: &mut zip::ZipArchive<File>, name: &str, limit: u64) -> Result<Vec<u8>, String> {
    let input = archive.by_name(name).map_err(|e| format!("{name}: {e}"))?;
    if input.size() > limit {
        return Err(format!("{name} 超出大小限制"));
    }
    let mut bytes = vec![];
    input
        .take(limit + 1)
        .read_to_end(&mut bytes)
        .map_err(|e| e.to_string())?;
    if bytes.len() as u64 > limit {
        return Err("合集清单过大".into());
    }
    Ok(bytes)
}

fn decode(bytes: &[u8]) -> Result<String, String> {
    String::from_utf8(
        STANDARD
            .decode(bytes.trim_ascii())
            .map_err(|e| e.to_string())?,
    )
    .map_err(|e| e.to_string())
}
fn release_key() -> Result<String, String> {
    let config: Value =
        serde_json::from_str(include_str!("../tauri.conf.json")).map_err(|e| e.to_string())?;
    let key = config["plugins"]["updater"]["pubkey"]
        .as_str()
        .ok_or("缺少发布公钥")?;
    Ok(key.to_owned())
}
fn catalog(archive: &mut zip::ZipArchive<File>, key: &str) -> Result<MarketplaceCatalog, String> {
    let raw = entry(archive, "plugins.json", MARKETPLACE_MAX_CATALOG_BYTES)?;
    let key = PublicKey::decode(&decode(key.as_bytes())?).map_err(|e| e.to_string())?;
    let signature = Signature::decode(&decode(&entry(archive, "plugins.json.sig", 8192)?)?)
        .map_err(|e| e.to_string())?;
    key.verify(&raw, &signature, true)
        .map_err(|e| format!("合集签名无效：{e}"))?;
    let catalog: MarketplaceCatalog = serde_json::from_slice(&raw).map_err(|e| e.to_string())?;
    if catalog.schema_version != 3 || catalog.plugins.is_empty() {
        return Err("需要非空的官方 v3 合集".into());
    }
    validate_catalog(&catalog)?;
    Ok(catalog)
}
fn unpack(
    archive: &mut zip::ZipArchive<File>,
    plugin: &MarketplaceCatalogPlugin,
) -> Result<std::path::PathBuf, String> {
    let dir = crate::marketplace_download::cache_root()
        .join("collections")
        .join(plugin.sha256.as_deref().ok_or("缺少摘要")?);
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let path = dir.join(&plugin.artifact);
    if marketplace_artifact_matches(&path, plugin.size, plugin.sha256.as_deref())? {
        return Ok(path);
    }
    let mut tmp = tempfile::NamedTempFile::new_in(dir).map_err(|e| e.to_string())?;
    let file = archive
        .by_name(&plugin.artifact)
        .map_err(|e| e.to_string())?;
    if file.size() != plugin.size {
        return Err("插件大小不匹配".into());
    }
    std::io::copy(&mut file.take(plugin.size + 1), &mut tmp).map_err(|e| e.to_string())?;
    if !marketplace_artifact_matches(tmp.path(), plugin.size, plugin.sha256.as_deref())? {
        return Err("插件摘要不匹配".into());
    }
    tmp.persist(&path).map_err(|e| e.to_string())?;
    Ok(path)
}

// Only route the selection. The existing preview still verifies the complete package.
#[tauri::command(async)]
pub fn plugin_import_kind(
    window: WebviewWindow,
    path: String,
) -> Result<Option<&'static str>, String> {
    if !super::is_main_window(&window) {
        return Err("unauthorized".into());
    }
    let path = Path::new(&path);
    if path.is_dir() {
        return Ok(path.join("plugin.json").is_file().then_some("directory"));
    }
    if !path
        .extension()
        .is_some_and(|ext| ext.eq_ignore_ascii_case("zip"))
    {
        return Ok(None);
    }
    let file = File::open(path).map_err(|error| error.to_string())?;
    if file.metadata().map_err(|e| e.to_string())?.len() > crate::archive::MAX_ZIP_BYTES {
        return Ok(None);
    }
    let Ok(archive) = zip::ZipArchive::new(file) else {
        return Ok(None);
    };
    if archive.file_names().any(|name| name == "plugins.json") {
        return Ok(Some("collection"));
    }
    let plugin = archive
        .file_names()
        .any(|name| name == "plugin.json" || name.ends_with("/plugin.json"));
    Ok(plugin.then_some("zip"))
}

#[tauri::command(async)]
pub fn collection_import(
    window: WebviewWindow,
    db: State<'_, Arc<Mutex<Db>>>,
    path: String,
    selected: Option<Vec<String>>,
) -> Result<Vec<Value>, String> {
    if window.label() != "main" {
        return Err("unauthorized".into());
    }
    import(&db, Path::new(&path), selected, &release_key()?)
}

pub(crate) fn import(
    db: &Arc<Mutex<Db>>,
    path: &Path,
    selected: Option<Vec<String>>,
    key: &str,
) -> Result<Vec<Value>, String> {
    let mut archive = zip::ZipArchive::new(File::open(path).map_err(|e| e.to_string())?)
        .map_err(|e| e.to_string())?;
    let list = catalog(&mut archive, key)?;
    let origins = super::lock(db).marketplace_origins()?;
    let mut rows = vec![];
    for item in list.plugins {
        let version = Version::parse(&item.version).map_err(|e| e.to_string())?;
        let installed = super::lock(db).plugin_find_by_name(&item.id)?;
        let other_source = installed.as_ref().is_some_and(|plugin| {
            origins
                .iter()
                .any(|o| o.plugin_id == plugin.id && o.source_id != 0)
        });
        let skip = if let Some(row) = installed {
            let current = Version::parse(&row.version).map_err(|e| e.to_string())?;
            current > version
                || (current == version
                    && crate::next2_install::inspect(
                        &super::lock(db),
                        Path::new(&row.installed_path),
                    )
                    .is_ok())
        } else {
            false
        };
        let mut row = json!({"id":item.id,"name":item.display_name.as_ref().unwrap_or(&item.id),"version":item.version,"skip":skip});
        if other_source {
            row["error"] = json!("请在插件市场确认更换来源");
        } else if let Err(e) = check_version(&item) {
            row["error"] = json!(e)
        }
        if let Some(ids) = &selected {
            if skip || !ids.contains(&item.id) {
                continue;
            }
            if row["error"].is_null() {
                match unpack(&mut archive, &item) {
                    Ok(file) => row["path"] = json!(file),
                    Err(e) => row["error"] = json!(e),
                }
            }
        }
        rows.push(row);
    }
    Ok(rows)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    #[test]
    fn reject_forged_catalog() {
        let mut z = zip::ZipWriter::new(tempfile::tempfile().unwrap());
        for name in ["plugins.json", "plugins.json.sig"] {
            z.start_file(name, zip::write::SimpleFileOptions::default())
                .unwrap();
            z.write_all(b"e30=").unwrap();
        }
        let mut z = zip::ZipArchive::new(z.finish().unwrap()).unwrap();
        assert!(catalog(&mut z, &release_key().unwrap()).is_err())
    }
}
