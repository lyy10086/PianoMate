# PianoMate 交接首页

**公开试玩已上线。当前暂停开发，等待市场反馈。** 用户尚未决定是否继续，路线图仅列候选方向。新对话先阅读本文、根目录 AGENTS.md 和用户最新消息。没有新授权时只整理反馈，不自动进入 V0.2、提交、改标签或重新部署。

## 先找到正确版本

- [在线试玩](https://lyy10086.github.io/PianoMate/) · [完整源码快照 d005477](https://github.com/lyy10086/PianoMate/tree/d005477e97ff1992ef3e76846dfa0252145f1162) · [公开仓库](https://github.com/lyy10086/PianoMate)
- 归档时实查远程：feature/v0.1.1-init 在 d005477，gh-pages 在 ba0354b（仅静态产物）。线上 HTML 与本地 dist 引用相同的 index-5oY9xG-O.js 和 index-CF2doT3X.css。此次只核对入口和资源名，未重测线上所有功能。
- **不要按 v0.1.0 标签恢复试玩源码。** 本地和远程 main 及解引用后的 v0.1.0 均指向 05a26a0，只有初始文档。试玩版名称与 Git 标签暂不一致。
- 原工作区位于 D:\using_now\master\funng_projects\PianoMate。归档时 main 合并尚未提交，MERGE_HEAD 是 d005477，暂存区与该提交完全一致。此轮交接文档在工作区，未加入暂存区。交接 ZIP 为独立文件快照，不含 .git 或合并状态。
- 恢复时先看 git status、git diff --cached --stat、git diff --stat、git log --oneline --decorate --all -8 和 git rev-parse --verify MERGE_HEAD。若仍在合并，先核对内容并与用户确认收尾。后续可用新标签标记正确提交，避免擅自移动已公开标签。无需为查看试玩版打断合并。

## 用户已能做什么

1. 桌面键盘 A W S E D F T G Y H U J K 对应 C4–C5 的 13 个半音。L 降八度，分号升八度，偏移 -4 到 +3。支持鼠标、多指、滑奏，失焦清音。空格按住延音，按钮可锁定延音。
2. 选择 13、25、37、49、61 或 88 键，完整范围 A0–C8。按初始窗口宽度默认 13、25 或 61 键。手机可请求横屏，方向锁定不可用时 CSS 旋转。简谱开关使用固定 1=C，中央 C4 为中音 1。
3. 单一三角钢琴音色，三档力度和音量可调。普通键盘不能测压。30 份本地 MP3 覆盖全音域，最多移调一个半音；解码失败用振荡器兜底。保留 frontend/public/piano/CREDITS.txt 和页面署名，Salamander Grand Piano，Alexander Holm，CC BY 3.0。
4. 曲谱面板有 16 段入门旋律和短练习。单行每四拍分隔，示范时简谱与琴键高亮。采用简化节奏，每拍 480ms。尚无跟弹纠错、速度调节或完整伴奏。

## 代码导航与设计约束

- frontend/src/main.tsx → App.tsx 组装界面、监听器与清理。input/KeyboardAdapter.ts 处理物理按键；components/PianoKeyboard.tsx 按 pointerId 处理触控；components/Songbook.tsx 产生 playback 事件。
- domain/PianoEvent.ts → domain/PianoInputState.ts 按音高和来源去重。首个来源按下才起音，最后一个来源释放才松音。audio/AudioEngine.ts 单独控制延音、总增益、压缩和释放。audio/pianoSamples.ts 预解码。components/NumberLabel.tsx 绘制简谱。
- React + TypeScript + Vite，浏览器本地执行。当前没有后端、账号、统计上报、练习历史或 AI。静态网站首次加载需要网络。勿默认上传音频或练习记录，实时判定保持本地确定性。
- 未实现：外接 Web MIDI、MIDI 文件导入、Canvas 瀑布流、节奏判定和评分、IndexedDB、麦克风、多音色、AI 教师。详见 [路线图](ROADMAP.md)、[需求](PRD.md)、[决策](DECISIONS.md)。用户喜欢自己动手、分关卡解释；明确要求代改时可直接实现，完成后记录到 [项目笔记](PROJECT_NOTES.md)。

## 复现和验收

有完整源码时，从项目根目录执行以下 PowerShell 命令。建议 Node.js 24 LTS，旧环境 Node 18 曾因缺少 styleText 失败。

~~~powershell
Set-Location frontend
npm.cmd ci
npm.cmd run lint
npm.cmd run build
npm.cmd run dev
~~~

按终端 Local 地址访问。手机同一可信局域网可用 npm.cmd run dev -- --host 0.0.0.0。frontend/publish.ps1 会构建并推送专用 gh-pages 分支，只在明确要求发布时运行，不能代替源码提交。

- 既往验证：lint/build 通过，Edge 覆盖 30 份采样解码、六档键数、双指按放、踏板信号、横屏模拟、示范高亮和 16 段分组。未建立完整自动化回归测试套件。
- 待实机核实：iOS/Android 横屏、多指、首音延迟、低音可听度、窄屏密集琴键。复测时可按 A+D+G、按住空格后松键、切换窗口、演示小星星、切换 13/88 键。勿将模拟器结果记作真机验证。
- 当前无正式市场反馈数据。收到反馈后按 [反馈记录](FEEDBACK.md) 汇总，再由用户决定维护、继续暂停或进入新阶段。
归档后新增：双排 25 音默认，扩展 37 音可选，指法与发布流程看 README 末节。Pages 迁移至 Actions 的本地配置已写好，待仓库设置及首次运行。
最新修订：桌面改用 37 音双排三八度默认布局，移调用左右方向键。25 音为备选。以 README 末节为准。
当前以 README 一排一八度为准，左右箭头已取消，恢复 L 和分号。
