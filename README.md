# CrucibleBox

Windows 10/11 x64 可扩展工具箱，基于 Tauri 2、Rust、React 与 SQLite。当前源码为 [2.3.3](docs/2.3.3-update-notes.md)，沿用 Manifest 7、API 7、wire 5 和数据 schema 1。

[下载最新正式版](https://github.com/Xuancheng75/CrucibleBox/releases/latest) · [版本索引](docs/version-history.md) · [官方插件](https://github.com/Xuancheng75/CrucibleBox/releases/tag/official-plugins)

底座提供插件安装与管理、隔离界面、JS/原生 backend 生命周期、通用存储与配置、任务、文件引用、网络、主题和资源包。业务功能通过独立插件补充；宿主不包含业务插件源码、业务 worker、模型或按插件名称分支的执行规则。

关闭主窗口默认完全退出。可在设置的「常规」中启用关闭主窗口后留在系统托盘，并从托盘菜单恢复或完全退出。具体产品取舍见 [开发方向](docs/product-direction.md)。

- [架构](docs/architecture.md)
- [Next 3.0 版本策略与 P0–P3 复核](docs/2.2.0-test-notes.md#v2-2-0-p0-p3-recheck)
- [P4 公共能力与 P5 开发工具](docs/2.2.0-plan-and-progress.md#v2-2-0-p4-p5)
- [P5/P6 固定宿主验收](docs/2.2.0-test-notes.md#v2-2-0-p5-p6)
- [当前 P7/P8 状态](docs/2.2.0-plan-and-progress.md#v2-2-0-p7-p8)
- [支持的插件与公共能力](docs/plugin-sdk.md)
- [API 索引](docs/plugin-api-reference.md) · [Provider 指南](docs/provider-guide.md)
- [维护交接](docs/ai-maintenance.md) · [测试指南](docs/testing.md) · [数据迁移](docs/next3-migration.md)
- [开发与验证](docs/development.md)
- [安全边界](docs/security-model.md)
- [安装与恢复](docs/install-recovery.md)
- [本地交付](docs/release-runbook.md)

公共 SDK/协议及明确列出的通用组件采用 MIT，宿主采用 AGPL-3.0-only，详见 LICENSE-SCOPE.md。旧代码保留 Git 历史；归档资料由独立插件仓库管理。
