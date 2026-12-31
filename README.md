# 星尘系统 · Task Shop 4.0 (SillyTavern 适配版)

将 Operit 角色扮演伴侣系统（`com.operit.task_shop` 4.0）完整适配为 **SillyTavern 原生第三方扩展**（`v4.1.1`）。

## 核心特性

- **变量管理器（MVU）同款末尾同步机制**：
  - 在对话末尾注入 `<task_shop_updates>` 同步协议与全量工具参数速查表。
  - AI 回复完成或编辑消息后，自动捕获末尾 `<task_shop_updates>...</task_shop_updates>` JSON 操作，执行系统更新并将标签从消息正文及 `swipes` 中无痕剥离（流式输出期间自动隐藏原始标签）。
  - 同时支持**双模兼容**（末尾标签 + 原生 Function Calling 自动防重）与**仅原生 Function Calling** 模式。
- **独立可拖动 Top-Layer 悬浮球**：
  - 基于浏览器原生 `popover="manual"` 顶层渲染，兼容桌面端与手机端（不被 `html` 变换或扩展图层遮挡），支持自由拖拽与位置记忆。
  - 保活秒开全屏星尘面板，保留 Tab 与滚动位置；顶栏内置「提取本轮」「撤销」「刷新」快捷按钮。
- **按聊天独立存档 + 重 Roll / 删楼防叠账回滚**：
  - 数据保存在 SillyTavern `chatMetadata.st_task_shop` 中，切换聊天自动切换存档。
  - 每次更新自动保存楼层前快照，重 Roll（Swipe）、重新生成或删除消息时自动回滚状态，防止重复发放奖励。
- **完整保留原版 4.0 功能**：
  - 系统身份 / 题材 / 货币 / 剧情时间演化、一步闭环任务结算、背包与装备穿戴联动、商城兑换与周期刷新、多维角色档案表（卡片/表格双视图）与 JSON 导入导出。

## 安装方法

在 SillyTavern 右上角 **扩展（Extensions）→ 安装扩展（Install Extension）** 中填入仓库地址即可：

```text
https://github.com/xiaogu619520/st-task-shop
```
