# CrucibleBox 版本索引

[当前正式版](https://github.com/Xuancheng75/CrucibleBox/releases/latest) · [官方插件](https://github.com/Xuancheng75/CrucibleBox/releases/tag/official-plugins) · [2.3.3 测试记录](2.3.3-test-notes.md)

日期采用北京时间，点击日期可查看对应 GitHub Release。版本号链接到工作区内的详细说明。旧版功能和插件数量仅代表当时的交付范围。

按 GitHub 发布页、对应标签的提交记录和[早期更新日志](https://github.com/Xuancheng75/CrucibleBox/blob/tauri-v2.0.1/docs/changelog.md)整理。未单独发布的 2.3.0、2.3.2 另行标明。历史版本未在本轮重新测试。

## 2.x · 插件与宿主独立交付

| 版本 | 发布日期或状态 | 主要变化 |
| --- | --- | --- |
| [2.3.3](2.3.3-update-notes.md) | [2027-01-01](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.3.3) | 精简工作台，提供可选托盘，移除宿主 AI 和项目入口。官方市场保留三款插件。 |
| [2.3.2](2.3.2-update-notes.md) | 仅本地 | 本地便携版，修复市场公钥并调整工作台。部分文件传递功能在 2.3.3 中移除。 |
| [2.3.1](2.3.1-update-notes.md) | [2026-12-20](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.3.1) | 随包交付 2.3.0 改动，支持轻量便携、插件修复、项目与可选本地 AI。 |
| [2.3.0](2.3.0-update-notes.md) | 仅本地 | 验证版，修复插件目录缺失和任务显示问题，改动随 2.3.1 发布。 |
| [2.2.0](2.2.0-update-notes.md) | [2026-11-17](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.2.0) | Next 3.0 切换到 Manifest/API 7、wire 5。后续 hotfix.1 调整工作台报错框间距。 |
| [2.1.1](2.1.1-update-notes.md) | [2026-11-05](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.1.1) | 宿主和插件独立更新，继续使用 API 6；修复导航、任务与主题问题。 |
| 2.1.0 | [2026-10-27](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.1.0) | Next 2.0 将业务迁到独立插件，采用 Manifest/API 6、wire 4。 |
| 2.1.0-beta.4 | [2026-10-10](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.1.0-beta.4) | 验证 Next 架构、插件升级流程和回滚路径。 |
| 2.1.0-beta.1 | [2026-09-18](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.1.0-beta.1) | 准备新架构发布，核对解压插件摘要与 7-Zip 运行文件。 |
| 2.0.1 | [2026-09-05](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.0.1) | 市场改读对应宿主版本的固定目录，保留断点续传和校验。 |
| 2.0.0 | [2026-09-05](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.0.0) | 分离稳定和测试更新渠道。启动时提示更新，插件下载可在后台继续。 |
| 2.0.0-beta.8 | [2026-09-04](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.0.0-beta.8) | 下载任务跨页面保留，统一失败原因、重试和进度显示。 |
| 2.0.0-beta.7 | [2026-09-03](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.0.0-beta.7) | 调整 OCR 模型来源与下载域名校验。 |
| 2.0.0-beta.6 | [2026-09-02](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.0.0-beta.6) | 改进代理识别、下载续传与完整性检查。 |
| 2.0.0-beta.5 | [2026-09-02](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.0.0-beta.5) | 市场支持全选、批量下载和全部更新。 |
| 2.0.0-beta.4 | [2026-09-01](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.0.0-beta.4) | 识别清单中的最低宿主版本并显示兼容性错误。 |
| 2.0.0-beta.3 | [2026-08-31](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.0.0-beta.3) | PDF 页面树异常时优先提取文字，完善 OCR 缓存标识。 |
| 2.0.0-beta.2 | [2026-08-31](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.0.0-beta.2) | 精简工作台和市场页头，修复标题裁切。 |
| 2.0.0-beta.1 | [2026-08-30](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v2.0.0-beta.1) | 建立 2.0 测试版基础。 |

## 1.9 · Tauri 正式版

| 版本 | 发布日期或状态 | 主要变化 |
| --- | --- | --- |
| 1.9.26 | [2026-08-30](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.26) | 改善更新中断处理与插件启停恢复，复用文档页面缓存。 |
| 1.9.25 | [2026-08-30](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.25) | 支持真实 PDF 拆分及解析结果导出，修复扫描件分块遗漏。 |
| 1.9.24 | [2026-08-30](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.24) | 修复小窗口中侧边栏随页面滚动的问题。 |
| 1.9.23 | [2026-08-30](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.23) | 源码导入排除依赖、版本库和编译目录，保留载荷路径检查。 |
| 1.9.22 | [2026-08-30](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.22) | 缩短数据库锁占用，减少插件超时对工作台和设置的影响。 |
| 1.9.21 | [2026-08-29](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.21) | 处理多次升级中断后的恢复，支持批量拖动插件分组。 |
| 1.9.20 | [2026-08-29](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.20) | 继续修复插件运行和文档处理问题。 |
| 1.9.19 | [2026-08-29](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.19) | 修复插件生命周期与主题管理问题。 |
| 1.9.18 | [2026-08-28](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.18) | 改进插件网络调用与文档导入，拆分 Windows 验证任务。 |
| 1.9.17 | [2026-08-27](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.17) | 修复剪贴板监听与汇率获取。 |
| 1.9.16 | [2026-08-27](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.16) | 新增 JSON 工具、剪贴板管理、系统信息和汇率工具。 |
| 1.9.15 | [2026-08-27](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.15) | 扩展网络、剪贴板、文件、系统信息和通知接口。 |
| 1.9.14 | [2026-08-27](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.14) | 统一插件根目录，迁移旧目录并隔离孤立文件。 |
| 1.9.13 | [2026-08-26](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.13) | 修复导入提交参数，开发环境在线检查改为非阻塞。 |
| 1.9.12 | [2026-08-26](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.12) | 支持全局拖放和批量导入、删除，工作台改为固定四列。 |
| 1.9.11 | [2026-08-26](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.11) | 修复打包后辅助进程定位与数据库路径。 |
| 1.9.10 | [2026-08-16](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.10) | 统一 NSIS 安装与卸载图标。 |
| 1.9.9 | [2026-08-16](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.9) | 修复弹窗标题、插件页面闪烁和图标缓存。 |
| 1.9.8 | [2026-08-16](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.8) | 恢复 1.9.5 的赛博主题样式。 |
| 1.9.7 | [2026-08-16](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.7) | 引入滚动更新清单，更换应用图标。 |
| 1.9.6 | [2026-08-16](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.6) | 修复插件内嵌页面加载、日志和导入对话框。 |
| 1.9.5 | [2026-08-16](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.5) | 整理内存探测说明并同步版本。 |
| 1.9.4 | [2026-08-16](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.4) | 自动更新支持显示下载进度、安装和重启。 |
| 1.9.3 | [2026-08-16](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.3) | 插件安装迁移到 Tauri 原生流程。 |
| 1.9.2 | [2026-08-15](https://github.com/Xuancheng75/CrucibleBox/releases/tag/tauri-v1.9.2) | 首个 Tauri 正式版，建立 Windows 稳定发布链。 |

## 1.5 至 1.7 · Electron

| 版本 | 发布日期或状态 | 主要变化 |
| --- | --- | --- |
| 1.7.3 | [2026-08-14](https://github.com/Xuancheng75/CrucibleBox/releases/tag/v1.7.3) | 同步维护基线。Electron 生产线随后冻结。 |
| 1.7.2 | [2026-08-14](https://github.com/Xuancheng75/CrucibleBox/releases/tag/v1.7.2) | 冻结 SDK v2，补充主题管理测试并按主题拆分样式。 |
| 1.7.0 | [2026-08-14](https://github.com/Xuancheng75/CrucibleBox/releases/tag/v1.7.0) | 移除生产环境的 sql.js 和旧回退路径。 |
| 1.6.2 | [2026-08-14](https://github.com/Xuancheng75/CrucibleBox/releases/tag/v1.6.2) | 提取共享 RPC 核心，将 UniEnv 可信服务隔离到宿主。 |
| 1.6.0 | [2026-08-14](https://github.com/Xuancheng75/CrucibleBox/releases/tag/v1.6.0) | 生产数据库统一使用 better-sqlite3。 |
| 1.5.26 | [2026-08-14](https://github.com/Xuancheng75/CrucibleBox/releases/tag/v1.5.26) | 插件安装事务改用显式状态机。 |
| 1.5.25 | [2026-08-13](https://github.com/Xuancheng75/CrucibleBox/releases/tag/v1.5.25) | 统一发布入口，拆出插件 API 类型，整合插件运行状态。 |
| 1.5.23 | [2026-08-12](https://github.com/Xuancheng75/CrucibleBox/releases/tag/v1.5.23) | Electron 工具箱，支持插件、主题和全局快捷键。完善干净检出后的发布检查。 |
