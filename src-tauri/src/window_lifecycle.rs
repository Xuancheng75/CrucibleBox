use std::sync::{
    atomic::{AtomicBool, Ordering},
    Arc, Mutex,
};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, Window, WindowEvent,
};
use tauri_plugin_dialog::{DialogExt, MessageDialogKind};

pub const CLOSE_TO_TRAY: &str = "closeToTray";
const TRAY_ID: &str = "cruciblebox-background";
static SHUTDOWN_STARTED: AtomicBool = AtomicBool::new(false);

pub fn handle_event(window: &Window, event: &WindowEvent) {
    let WindowEvent::CloseRequested { api, .. } = event else {
        return;
    };
    if window.label() != "main" {
        return;
    }
    api.prevent_close();
    if SHUTDOWN_STARTED.load(Ordering::SeqCst) {
        return;
    }
    let app = window.app_handle();
    let close_to_tray = app
        .state::<Arc<Mutex<crate::db::Db>>>()
        .lock()
        .unwrap()
        .setting_get(CLOSE_TO_TRAY);
    match close_to_tray {
        Ok(value) if value.as_deref() == Some("true") => {
            if let Err(error) = hide_to_tray(window) {
                show_error(app, "无法最小化到托盘", &error.to_string());
            }
        }
        Ok(_) => shutdown(app),
        Err(error) => show_error(app, "无法读取窗口关闭设置", &error.to_string()),
    }
}

fn hide_to_tray(window: &Window) -> tauri::Result<()> {
    let app = window.app_handle();
    let tray = if let Some(tray) = app.tray_by_id(TRAY_ID) {
        tray.set_visible(true)?;
        tray
    } else {
        let open = MenuItem::with_id(app, "tray-open", "打开工作台", true, None::<&str>)?;
        let exit = MenuItem::with_id(app, "tray-exit", "完全退出", true, None::<&str>)?;
        let menu = Menu::with_items(app, &[&open, &exit])?;
        let mut builder = TrayIconBuilder::with_id(TRAY_ID)
            .menu(&menu)
            .tooltip("CrucibleBox")
            .show_menu_on_left_click(false)
            .on_menu_event(|app, event| match event.id().as_ref() {
                "tray-open" => show_main_window(app),
                "tray-exit" => shutdown(app),
                _ => {}
            })
            .on_tray_icon_event(|tray, event| {
                if matches!(
                    event,
                    TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    }
                ) {
                    show_main_window(tray.app_handle());
                }
            });
        if let Some(icon) = app.default_window_icon() {
            builder = builder.icon(icon.clone());
        }
        builder.build(app)?
    };
    if let Err(error) = window.hide() {
        let _ = tray.set_visible(false);
        return Err(error);
    }
    Ok(())
}

fn show_main_window(app: &AppHandle) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    match window
        .show()
        .and_then(|_| window.unminimize())
        .and_then(|_| window.set_focus())
    {
        Ok(()) => {
            if let Some(tray) = app.tray_by_id(TRAY_ID) {
                let _ = tray.set_visible(false);
            }
        }
        Err(error) => show_error(app, "无法恢复主窗口", &error.to_string()),
    }
}

fn shutdown(app: &AppHandle) {
    if SHUTDOWN_STARTED.swap(true, Ordering::SeqCst) {
        return;
    }
    crate::diagnostics::record("shutdown-requested", None);
    let app = app.clone();
    std::thread::spawn(move || {
        let result = app.state::<Arc<crate::next_backend::Manager>>().shutdown();
        match result {
            Ok(()) => app.exit(0),
            Err(error) => {
                crate::diagnostics::record("shutdown-failed", None);
                eprintln!("[next2] shutdown failed: {error}");
                SHUTDOWN_STARTED.store(false, Ordering::SeqCst);
                show_main_window(&app);
                show_error(
                    &app,
                    "无法完成退出",
                    &format!("插件进程尚未确认停止。\n{error}"),
                );
            }
        }
    });
}

fn show_error(app: &AppHandle, title: &str, message: &str) {
    app.dialog()
        .message(message)
        .title(title)
        .kind(MessageDialogKind::Error)
        .show(|_| {});
}
