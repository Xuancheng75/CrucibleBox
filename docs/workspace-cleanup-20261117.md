# 2026-11-17 工作区清理

用户要求 Source 只保留必要源码和文档，并确认正式程序继续使用 **E:\CrucibleBox_Portable**。

清理前 Source 为 46,133,415,036 字节（42.97 GiB）；清理后约 122.4 MiB，包含 Git 历史。这个差值同时包括删除缓存和迁出归档，不全部等于磁盘释放量。

- 保留全部 Git 管理的源码、测试、契约、公开 SDK、图标、许可、锁文件、构建配置和文档；两个既有平台验收 JSON 内容不变，迁至 docs/base-platform-validation，空 artifacts 目录已移除。
- 删除已确认可重建的 Rust target、npm cache、node_modules、前端 dist、暂存 sidecar 和生成 SBOM。没有重新构建、安装依赖或执行一小时测试。
- 正式分发的 21 个附件逐项匹配已验证公开下载摘要后，迁入 E:\CrucibleBox_Portable\distribution\2.2.0。正式目录根部的宿主、runner 和用户数据未改写。
- 原始历史验收资料完整迁至 E:\CrucibleBox_Plugins\.local-evidence\host-workspace-cleanup-20261117，包含非 JSON 截图、文档、测试数据库及失败现场；其中 preupdate-pair 经原有配对工具验证，24 个程序侧文件、2053 个数据文件通过。该目录被 Git 忽略，不公开。
- 既有第三方运行资源输入迁至 E:\CrucibleBox_Plugins\.local-resources\document-engine\legacy-host-runtimes-20261117；三个临时任务 C 源码随原任务归档，未丢弃。
- Source 中已无 .workbench、node_modules、EXE、MSI、ZIP、7z 分发副本或重解析点。没有写入 E:\OCR，也没有修改用户正常数据目录。

自动审批曾拒绝整棵 .workbench 的递归删除，原因是不能证明全部非 JSON 验收材料已被保留。该删除未执行。随后只删除已检查的可重建缓存，把剩余验收内容完整同盘迁入私有归档；没有继续删除不确定材料。

必要的交付摘要与实际云端更新报告见 [验收证据索引](2.2.0-test-notes.md#v2-2-0-evidence)，清理操作和文件边界检查见 [清理核验](2.2.0-evidence/cleanup-verification.json)。

以后开发时按 [开发指南](development.md) 恢复锁定依赖并创建 .workbench 下的临时目录，构建产物不作为源码长期保留。

同日后续用户要求清理插件工作区，并指定 `E:\CrucibleBox_Archives` 为独立归档目录。上述第一轮落在插件工作区内的验收材料和恢复包现位于 `E:\CrucibleBox_Archives\plugin-workspace\evidence\host-workspace-cleanup-20261117`，第三方资源位于其 `resources` 目录；历史操作 JSON 保留当时位置。插件活动源码的当前目录为 `E:\CrucibleBox_Plugins\plugin-sources`，退役源码为 `retired-plugin-sources`。

## 2026-11-21 目录调整

按本轮规范取消独立归档职责。真实更新前恢复包同盘迁至 `E:\OCR\CrucibleBox-preupdate-pair-20261117`（2,078 个文件，1,991,782,212 字节），独有迁移原件迁至 `E:\OCR\CrucibleBox-migration-originals`（5,559 个文件，490,214,377 字节）。文件数和总长度在移动前后相符。这两项迁移使用了用户指定的单次保存位置。

2.2.0 的交付和验收索引见 [测试说明](2.2.0-test-notes.md#v2-2-0-evidence)。原文及 JSON 中的旧路径记录当时的操作位置。
