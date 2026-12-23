# PianoMate

[在线弹奏](https://lyy10086.github.io/PianoMate/) · [新 AI 从这里开始](docs/DEVELOPMENT_CONTEXT.md) · [反馈记录](docs/FEEDBACK.md)

已发布浏览器试玩版，正在等待市场反馈，后续开发未决定。支持 13–88 键、钢琴采样、触控、延音、简谱和 16 段示范。

归档时完整源码位于 [d005477](https://github.com/lyy10086/PianoMate/tree/d005477e97ff1992ef3e76846dfa0252145f1162)。main 和 v0.1.0 标签仍指向初始文档，原本地工作区有未完成的合并。恢复前先看交接首页。

## 本地运行

使用 Node.js 24，在完整源码根目录执行：

~~~powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
~~~

[开发规范](AGENTS.md) · [版本记录](CHANGELOG.md) · [产品需求](docs/PRD.md) · [路线图](docs/ROADMAP.md) · [采样署名](frontend/public/piano/CREDITS.txt)

## 试玩后更新 · 双排指法和自动部署

桌面默认 37 音，Z–M、A–J、Q–U 分别从 C3、C4、C5 开始，I 为 C6。左 Shift 降半音，右 Shift 升半音。两种布局均用 L 和分号移调，空格延音。

首次启用时，在仓库 Settings → Pages → Source 选择 GitHub Actions。推送 main 后，.github/workflows/pages.yml 在 frontend 运行 npm ci、lint、build，发布 dist。可从 Actions → Deploy PianoMate 手动重跑 main。切换后停用旧 publish.ps1 流程。归档时的 Git 状态见交接文档，操作前重新检查。
