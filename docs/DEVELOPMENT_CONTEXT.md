# PianoMate 开发交接上下文

## 1. 项目当前定位

PianoMate 是一个 Local-first、AI 可插拔的钢琴学习游戏。用户希望自己参与开发，由 AI 作为技术顾问和编程导师，按小步迭代推进，而不是一次性生成完整代码库。

## 2. 已明确的产品能力

- 虚拟钢琴键盘；
- 电脑键盘模拟输入；
- 外接 MIDI 电子琴输入；
- 麦克风识别真实钢琴演奏（后续阶段）；
- 导入 MIDI 曲谱；
- 将曲谱转换为瀑布流方块；
- 方块与歌曲时间轴同步；
- 实时判断正确、错误、漏弹、提前和滞后；
- 分数、连击、正确率、小节表现；
- 本地保存练习历史；
- 练习后 AI 错误模式分析和教学对话；
- 后续可生成个性化练习计划、简化曲谱或专项练习。

## 3. 当前技术基线

| 领域 | 当前建议 |
|---|---|
| 前端 | React + TypeScript + Vite |
| 瀑布流 | Canvas 2D |
| 音频 | Web Audio API / Tone.js |
| MIDI 解析 | `@tonejs/midi` 候选 |
| MIDI 输入 | Web MIDI API |
| 本地持久化 | IndexedDB |
| AI 抽象 | AIProvider / AIGateway |
| 本地模型 | Ollama 或 llama.cpp，后续阶段 |
| 后端 | 暂不引入；未来按需求比较 Spring Boot / FastAPI |
| 云数据库 | 未来可评估 PostgreSQL |
| 桌面端 | 未来评估 Tauri |

## 4. 已确定的关键架构约束

1. LLM 不参与实时按键判定。
2. 本地 Game Engine 负责实时判定。
3. 练习报告异步分析；AI 对话可流式输出。
4. AI 不可用时基础游戏必须可用。
5. 不因联网而自动上传练习记录或音频。
6. 键盘、MIDI、麦克风通过 Input Adapter 统一事件模型。
7. 第一阶段不需要后端、数据库服务器、Redis 或任务队列。
8. 单人开发优先模块化单体，避免过度工程化。
9. 浏览器本地模型连接可能遇到 CORS、HTTPS 和浏览器安全限制；桌面版可评估 Tauri bridge/sidecar。
10. 麦克风识别先单音，后续再评估多音和弦识别。

## 5. 版本计划

详见 `ROADMAP.md`。规划顺序：
- V0.1 电子钢琴基础版；
- V0.2 MIDI 输入；
- V0.3 MIDI 曲谱与瀑布流；
- V0.4 完整游戏和本地练习历史；
- V0.5 麦克风输入；
- V0.6 本地 AI 教师；
- V0.7 GitHub 发布；
- V0.8 在线 Web；
- V0.9 商业化探索；
- V1.0 桌面应用。

## 6. 已讨论过的工程初始化方式

如果尚未创建工程，可在 PowerShell 中运行：

```powershell
mkdir PianoMate
cd PianoMate
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm run dev
```

推荐项目根目录包含 `AGENTS.md`、`docs/`、`frontend/`、`data/`、`README.md` 和 `CHANGELOG.md`。

## 7. 当前进度（V0.1.1 进行中）

开发分支为 `feature/v0.1.1-init`，跟踪 `origin/feature/v0.1.1-init`。
`frontend/` 已生成 React + TypeScript 模板，用户确认 Vite 8.4.5 已在本地 5173 端口启动。
下一步由用户修改 `frontend/src/App.tsx`，验证页面热更新、lint 和构建，再提交前端工程。

新账号 Codex 的第一项工作应是检查实际仓库：
- 是否存在 `frontend/`；
- 是否有有效 `package.json`；
- `npm run dev` 是否能启动；
- 是否有 Git 仓库和未提交改动；
- 是否已有代码或文档需要保留。

之后根据实际情况继续，不要覆盖用户已有文件。

## 8. 推荐下一步

若工程尚未初始化，先完成 V0.1 脚手架和首次 Git 提交。

若工程已初始化，先检查当前页面和代码，再设计 Piano Engine 的最小边界：
- `PianoEvent`
- `InputAdapter`
- `KeyboardAdapter`
- `AudioEngine`
- 按键状态管理
- 多音、重复 keydown、keyup、窗口失焦和页面隐藏测试

不要一开始就把 MIDI、麦克风、AI 和持久化全部实现。

## 9. 尚未最终确定的事项

- 电脑键盘映射与移调方式（虚拟钢琴已确定为 A0–C8 全 88 键）；
- 已确定长期支持多音色切换，具体音色清单和合成或采样方案待定；
- MIDI 文件的曲目/轨道选择 UI；
- 判定窗口、提前/滞后容忍度和和弦判定策略；
- 麦克风单音识别算法与设备校准方式；
- 本地模型的默认选型、模型大小和运行环境要求；
- Web 版后端语言、部署平台、账号和数据策略；
- 广告/付费模式是否值得实施；
- Tauri 与 Steam/移动端的最终产品策略。

这些事项应在对应版本开始前再决策，不应在 V0.1 阶段过早展开。

用户已修改 frontend/src/App.tsx，浏览器已显示 PianoMate 页面并验证热更新。项目笔记见 docs/PROJECT_NOTES.md。下一步进入 V0.1.1 的视觉样式整理，再执行 lint、build 和提交前端工程。
