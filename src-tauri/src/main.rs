// CrucibleBox Tauri 主进程（1.8.4）
// 启动序（对等 electron/main.ts mainLoop 的 DB 相关步骤）：
//   1) L3 数据路径迁移（%APPDATA%\openbox → %APPDATA%\cruciblebox）
//   2) 打开 DB（WAL + v3 迁移 + 日志清理）；失败则安全退出
//   3) manage 状态 + 注册命令

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod app;
mod archive;
#[path = "retired_backend.rs"]
mod backend_process;
mod commands;
mod data_dir;
mod db;
mod diagnostics;
mod host_services;
mod host_task;
mod install;
mod install_cleanup;
#[cfg(windows)]
mod instance_lock;
mod journal;
mod local_ai;
mod manifest;
mod marketplace_download;
mod marketplace_transport;
mod network_policy;
mod next2_files;
mod next2_host;
mod next2_install;
mod next2_resources;
mod next_backend;
mod next_renderer;
mod platform_storage;
mod portable;
mod projects;

mod output_transaction;
mod plugin_protocol;
mod plugin_session;
mod rand_token;
mod task_runtime;
mod theme_assets;
mod transaction;

use std::path::PathBuf;
use std::sync::{Arc, Mutex};
static SHUTDOWN_STARTED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
use tauri::{Emitter, Manager};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut};

type AppEmitter = Arc<dyn Fn(&str, serde_json::Value) + Send + Sync>;

fn db_path_in(data_dir: &std::path::Path) -> PathBuf {
    data_dir.join("data").join("openbox.db")
}

fn reset_default_theme(app: &tauri::AppHandle) {
    let result = app
        .state::<Arc<Mutex<db::Db>>>()
        .lock()
        .map_err(|_| "主题设置暂时无法访问".to_string())
        .and_then(|db| {
            db.setting_set("theme", "null")
                .map_err(|error| error.to_string())
        });
    match result {
        Ok(()) => {
            let _ = app.emit("theme:reset", ());
        }
        Err(error) => {
            use tauri_plugin_dialog::DialogExt;
            app.dialog()
                .message(format!("恢复默认主题失败：{error}"))
                .title("恢复默认主题")
                .show(|_| {});
        }
    }
}

/// Windows 错误对话框（对等 electron 的 dialog.showErrorBox）；
/// 非 Windows 平台降级为 stderr。
#[cfg(windows)]
fn show_fatal_error(message: &str) -> ! {
    use std::ffi::OsStr;
    use std::os::windows::ffi::OsStrExt;
    use windows_sys::Win32::UI::WindowsAndMessaging::{MessageBoxW, MB_ICONERROR, MB_OK};

    let wide: Vec<u16> = OsStr::new(message)
        .encode_wide()
        .chain(std::iter::once(0))
        .collect();
    unsafe {
        MessageBoxW(
            std::ptr::null_mut(),
            wide.as_ptr(),
            wide.as_ptr(),
            MB_OK | MB_ICONERROR,
        );
    }
    std::process::exit(1)
}

#[cfg(not(windows))]
fn show_fatal_error(message: &str) -> ! {
    eprintln!("[FATAL] {message}");
    std::process::exit(1)
}

fn main() {
    if let Err(error) = portable::initialize() {
        show_fatal_error(&error);
    }
    #[cfg(windows)]
    let _profile_owner = {
        let (_, target) = data_dir::resolve_paths(None);
        match instance_lock::acquire(target.parent().expect("profile parent")) {
            Ok(owner) => owner,
            Err(error) if error.raw_os_error() == Some(32) => {
                eprintln!(
                    "PROFILE_ALREADY_IN_USE: another CrucibleBox host owns this data profile"
                );
                std::process::exit(2);
            }
            Err(error) => show_fatal_error(&format!("无法锁定工具箱数据目录：{error}")),
        }
    };
    tauri::Builder::default()
        // tauri-plugin-updater（1.8.4：JSON 清单 + 强制签名；密钥走 CI secret）
        .plugin(tauri_plugin_updater::Builder::new().build())
        // tauri-plugin-dialog（1.9.6：插件导入 zip/目录选择）
        .plugin(tauri_plugin_dialog::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    if event.state() == tauri_plugin_global_shortcut::ShortcutState::Pressed {
                        if shortcut.matches(
                            Modifiers::CONTROL | Modifiers::ALT | Modifiers::SHIFT,
                            Code::KeyR,
                        ) {
                            if app
                                .get_webview_window("main")
                                .is_some_and(|window| window.is_focused().unwrap_or(false))
                            {
                                reset_default_theme(app);
                            }
                            return;
                        }
                        let keys = shortcut.to_string();
                        let _ = app.emit(
                            "plugin:shortcut",
                            serde_json::json!({ "keys": keys.clone() }),
                        );
                        if let Some(manager) =
                            app.try_state::<Arc<backend_process::BackendProcessManager>>()
                        {
                            manager.broadcast_host_event(
                                &format!("cruciblebox:shortcut:{keys}"),
                                serde_json::Value::Null,
                            );
                        }
                    }
                })
                .build(),
        )
        // 插件 renderer 自定义协议（1.8.3）：http://cruciblebox-plugin.localhost/<token>/<res>
        // handler 经 app_handle.state 取 registry（setup 中 manage）
        .register_uri_scheme_protocol(plugin_session::PLUGIN_RENDERER_SCHEME, |ctx, request| {
            let protocol = ctx
                .app_handle()
                .state::<Arc<plugin_protocol::ProtocolContext>>();
            plugin_protocol::handle_protocol(&protocol, request.uri().to_string())
        })
        .register_uri_scheme_protocol(theme_assets::SCHEME, |ctx, request| {
            theme_assets::from_app(ctx.app_handle()).handle(&request.uri().to_string())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                if window.label() != "main" {
                    return;
                }
                api.prevent_close();
                if SHUTDOWN_STARTED.swap(true, std::sync::atomic::Ordering::SeqCst) {
                    return;
                }
                diagnostics::record("shutdown-requested", None);
                let app = window.app_handle().clone();
                std::thread::spawn(move || {
                    let result = app.state::<Arc<next_backend::Manager>>().shutdown();
                    match result {
                        Ok(()) => app.exit(0),
                        Err(error) => {
                            diagnostics::record("shutdown-failed", None);
                            eprintln!("[next2] shutdown failed: {error}");
                            SHUTDOWN_STARTED.store(false, std::sync::atomic::Ordering::SeqCst);
                            use tauri_plugin_dialog::DialogExt;
                            app.dialog()
                                .message(format!("插件进程尚未确认停止，窗口保持打开。\n{error}"))
                                .title("无法完成退出")
                                .kind(tauri_plugin_dialog::MessageDialogKind::Error)
                                .show(|_| {});
                        }
                    }
                });
            }
        })
        .setup(|app| {
            // 1) L3 数据路径迁移。
            //    策略：迁移失败是数据完整性风险（checkpoint 失败/IO 错误），中止启动并给
            //    用户可见错误框（源数据未动，可关闭旧实例重试）；无旧数据/已迁移则跳过。
            let migration = match data_dir::migrate(None) {
                Ok(m) => m,
                Err(err) => show_fatal_error(&format!(
                    "数据库迁移失败：{}\n\n请保留现有数据目录，并按上述错误核查后再试。",
                    err
                )),
            };
            let data_dir = migration.target.clone();
            app.manage(theme_assets::ThemeAssets::new(
                data_dir.join("theme-assets"),
            ));
            diagnostics::initialize(&data_dir);
            if migration.migrated {
                eprintln!(
                    "[DB] L3 data migration: {} -> {} ({} entries copied, checkpoint={})",
                    migration
                        .source
                        .as_ref()
                        .map(|p| p.display().to_string())
                        .unwrap_or_default(),
                    migration.target.display(),
                    migration.copied_entries.len(),
                    migration.checkpointed
                );
            }

            // 2) 确保数据目录存在（C1：全新安装无 %APPDATA%\openbox 也必须有 data/ 目录）
            if let Err(err) = std::fs::create_dir_all(data_dir.join("data")) {
                show_fatal_error(&format!("无法创建数据目录：{}", err));
            }

            // 3) 打开 DB；失败则安全退出（对等 electron main.ts 行为，含用户提示）
            let db_path = db_path_in(&data_dir);
            let mut db = match db::Db::open(&db_path) {
                Ok(db) => db,
                Err(err) => show_fatal_error(&format!(
                    "数据库打开失败：{}\n\n数据库未被修改，应用将安全退出。",
                    err
                )),
            };
            if portable::portable_mode() {
                db.set_portable_root(&portable::root().unwrap_or_else(|e| show_fatal_error(&e)));
            }
            if let Err(error) = portable::relocate_plugins(&db, &data_dir) {
                show_fatal_error(&error);
            }
            if let Err(error) = host_task::recover(&db) {
                show_fatal_error(&format!("恢复任务记录失败：{error}"));
            }
            eprintln!(
                "[DB] engine: rusqlite bundled (WAL) @ {}",
                db_path.display()
            );

            // 4) manage 状态（commands 以 State<Arc<Mutex<Db>>> 访问）+ 数据目录 + backend 管理器
            let db = Arc::new(Mutex::new(db));
            diagnostics::record("database-ready", None);
            network_policy::reload(&db);
            let task_runtime = task_runtime::TaskRuntime::open(&data_dir.join("next-tasks.sqlite"))
                .unwrap_or_else(|error| show_fatal_error(&format!("任务日志无法初始化：{error}")));
            let services = Arc::new(host_services::Services::with_platform(
                task_runtime.clone(),
                Some(app.handle().clone()),
            ));
            let backend =
                backend_process::BackendProcessManager::with_services(db.clone(), services.clone());
            app.manage(db.clone());
            if let Err(error) = app.global_shortcut().register(Shortcut::new(
                Some(Modifiers::CONTROL | Modifiers::ALT | Modifiers::SHIFT),
                Code::KeyR,
            )) {
                eprintln!("[theme] recovery shortcut unavailable: {error}");
            }
            let next_backend = Arc::new(next_backend::Manager::with_services(
                db.clone(),
                services.clone(),
            ));
            app.manage(next_backend.clone());
            app.manage(data_dir.clone());
            app.manage(backend.clone());

            // 4.1) 插件安装链：plugins_dir 统一为迁移根（%APPDATA%\cruciblebox\plugins，
            //      与 L3 迁移及存量 installed_path 一致；1.9.12 及之前误用 identifier 根
            //      导致双根错乱）+ InstallManager + 启动恢复（含双根整理）
            let plugins_dir = data_dir.join("plugins");
            if let Err(err) = std::fs::create_dir_all(&plugins_dir) {
                show_fatal_error(&format!("无法创建插件目录：{}", err));
            }
            let install_mgr = install::InstallManager::new(
                plugins_dir,
                db.clone(),
                backend.clone(),
                next_backend.clone(),
            );
            // 1.9.14：把 Tauri identifier 根（com.cruciblebox.app\plugins，1.9.12 及之前误用）
            // 下的插件目录迁移到统一根。
            let legacy_roots: Vec<PathBuf> = std::env::var("APPDATA")
                .ok()
                .map(|a| PathBuf::from(a).join("com.cruciblebox.app").join("plugins"))
                .into_iter()
                .collect();
            install_mgr.run_startup_recovery(&legacy_roots);
            app.manage(install_mgr.clone());

            // 4.2) 事件桥：backend 事件 → Tauri 全局事件（plugin:log/message/status-change）
            let app_handle = app.handle().clone();
            let emitter: AppEmitter = Arc::new(move |event, payload| {
                let _ = app_handle.emit(event, payload);
            });
            app.manage(task_runtime.clone());
            backend.set_emitter(emitter.clone());
            task_runtime.set_observer(
                "marketplace",
                host_task::executor_observer(db.clone(), emitter.clone(), "marketplace"),
            );
            for owner in ["plugin-process", "plugin-install"] {
                task_runtime.set_observer(
                    owner,
                    host_task::executor_observer(db.clone(), emitter.clone(), owner),
                );
            }
            backend.retain_unsupported_disabled();
            let background = next_backend.next2.clone();
            tauri::async_runtime::spawn_blocking(move || {
                if let Err(error) = background.restore_background() {
                    eprintln!("[next2] background recovery failed: {error}");
                }
            });
            diagnostics::record("plugins-ready", None);

            // 5) 插件 renderer 会话 registry（协议 handler 经 state 访问）
            let registry = Arc::new(Mutex::new(plugin_session::RendererSessionRegistry::new(
                plugin_session::DEFAULT_TTL,
            )));
            app.manage(registry.clone());
            app.manage(Arc::new(plugin_protocol::ProtocolContext {
                registry,
                owner_label: "main".into(),
            }));

            // 6) 退出清理：kill 全部存活 backend 进程（对等 PluginManager deactivateAll）
            //    经 AppHandle.state 访问（run 回调在主线程、事件驱动触发）
            let _ = app.handle();
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            theme_assets::theme_assets_describe,
            commands::settings_get,
            commands::settings_set,
            commands::settings_get_all,
            commands::network_diagnose,
            commands::network_settings_set,
            commands::app_get_version,
            portable::portable_mode,
            portable::picker_directory,
            portable::storage_overview,
            projects::project_action,
            local_ai::local_ai,
            next2_host::assistant::assistant_tools,
            next2_host::assistant::assistant_review,
            next2_host::assistant::assistant_start,
            commands::app_get_platform,
            commands::app_fault_history,
            commands::app_check_update,
            commands::window_apply_theme,
            commands::plugin_list,
            commands::plugin_command_contributions_list,
            commands::plugin_file_handlers_list,
            commands::plugin_get,
            commands::plugin_tags_list,
            commands::plugin_tags_create,
            commands::plugin_tags_rename,
            commands::plugin_tags_delete,
            commands::plugin_tags_assign,
            commands::plugin_enable,
            commands::plugin_disable,
            commands::plugin_reorder,
            commands::plugin_update_config,
            commands::plugin_get_logs,
            commands::plugin_clear_logs,
            commands::plugin_uninstall,
            commands::plugin_install_preview,
            commands::marketplace_download_plugin,
            commands::plugin_collection::collection_import,
            commands::marketplace_cancel_task,
            commands::marketplace_catalog,
            commands::marketplace_catalog_import,
            commands::marketplace_sources_list,
            commands::marketplace_sources_add,
            commands::marketplace_sources_set_enabled,
            commands::marketplace_sources_delete,
            commands::marketplace_origins_list,
            commands::plugin_install_commit,
            commands::plugin_install_discard,
            commands::plugin_register_import_path,
            commands::plugin_resources_list,
            commands::plugin_resource_preview,
            commands::plugin_resource_commit,
            commands::plugin_resource_discard,
            commands::plugin_resource_remove,
            commands::plugin_resource_download,
            commands::db_status,
            host_task::host_tasks_list,
            host_task::host_task_upsert,
            host_task::host_task_cancel,
            host_task::host_task_reveal_result,
            host_task::host_tasks_remove_terminal,
            next_renderer::create_next_renderer_session,
            next_renderer::renew_next_renderer_session,
            next_renderer::next_renderer_request,
            next_renderer::grant_drop,
            commands::dispose_renderer_session,
            commands::plugin_execute_command,
        ])
        .build(tauri::generate_context!())
        .expect("error while building CrucibleBox")
        .run(|app_handle, event| {
            // RunEvent::Exit：清理全部存活 backend 进程 + 剪贴板监控线程
            if let tauri::RunEvent::Exit = event {
                diagnostics::record("exit", None);
                if let Some(backend) =
                    app_handle.try_state::<Arc<backend_process::BackendProcessManager>>()
                {
                    backend.kill_all();
                }
                if let Some(next) = app_handle.try_state::<Arc<next_backend::Manager>>() {
                    if let Err(error) = next.shutdown() {
                        eprintln!("[next2] shutdown failed: {error}");
                    }
                }
            }
        });
}
