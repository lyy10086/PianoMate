# PianoMate 项目笔记

> 归档提示：已上线，暂停开发等待反馈。当前实现、Git 状态和已知限制以[交接首页](DEVELOPMENT_CONTEXT.md)为准。历史 Z/X 键位已改为 L 和分号。

## 历史开发记录

以下为各阶段记录，其中的分支、问题和下一步仅代表当时状态。

## 项目引用链条

```text
index.html
  -> src/main.tsx
    -> src/App.tsx
      -> PianoKeyboard -> PianoKey / BlackKey
      -> handlePianoEvent -> AudioEngine -> Web Audio
```

- `index.html` 提供浏览器页面容器和 `#root` 挂载点。
- `src/main.tsx` 创建 React 根节点并渲染 `App`。
- `src/App.tsx` 是当前根组件，负责页面级布局。

## 已执行命令

```powershell
git init -b main
git remote add origin https://github.com/<user>/PianoMate.git
git switch -c feature/v0.1.1-init
npm.cmd create vite@latest frontend -- --template react-ts
Set-Location frontend
npm.cmd install
npm.cmd run dev
```

## 问题与解决

第一次执行使用 Node.js `v18.20.5`，而 `create-vite@9.4.1` 要求 Node.js `^20.19.0` 或 `>=22.12.0`，并因缺少 `node:util` 的 `styleText` 导出而失败。切换到满足要求的较新 Node.js 环境后重新执行，Vite 成功启动。

## 后续自动记录约定

每个开发关卡完成后更新本文件的状态、命令、修改文件、问题解决和验收结果。架构变化同步更新 `docs/DECISIONS.md`。版本完成时同步更新 `docs/ROADMAP.md`、`CHANGELOG.md` 和 `README.md`。

## 输入事件进度

- 指法长期目标已写入 PRD §5.1.1 和 ROADMAP。当前可选 37 音初学者布局和 25 音双排布局。专业模式完善、自定义绑定待反馈后排期。

- 已实现默认 61 键 C2–C7 和完整 88 键切换。Grid 自动均分列宽，黑键按音域上限过滤。lint、build 通过。Edge 在 375、960、1600px 两种模式均无横向溢出。首次 A0 在 160ms 时未测到输出，600ms 复测 A0、C3、C4、F#5、C6、C8 均有信号。未验证扬声器听感。

- 88 键已生成。固定 48px 白键导致内容宽 2732px，超过 960px 容器。建议默认显示中央音区，全键作为可选视图。电脑键盘仅映射 MIDI 60–72。模拟指针事件和音频节点得到 88 次 start、88 次 stop，浏览器实际出声情况待定位。

- App 已接入 PianoInputState，黑白键共用按下状态。鼠标点击后再按电脑键出现焦点框，两个按钮已用 onMouseDown 阻止鼠标默认聚焦，保留 Tab 焦点提示。待回归测试。
- 下一关为总音量与动态压缩。辅助演奏的瀑布流见 PRD §5.4、路线图 V0.3，实时判定见 V0.4。后端触发条件见 D-008。

- 已创建 src/domain/PianoEvent.ts、src/domain/notes.ts 和 src/domain/input.ts。
- 白键通过 onPianoEvent 回调发出 pointer 来源的 note-on/note-off，用户验证单次按压得到一组事件。
- 黑键已接入同一回调。每组白键为右侧黑键提供定位基准，避免两层网格宽度不一致。

## 音频联调

- 已接入单音增益 → 总音量 → 动态压缩 → 输出。App 滑块截图显示 45%，听感及和弦失真仍需试听。下一步替换手写音名表、8 组键位和固定 8 列布局，生成 A0–C8。

- AudioEngine 按 MIDI 编号管理振荡器与增益节点。首次 noteOn 创建 AudioContext，松键淡出。
- App 渲染期间读取 audioEngineRef.current 触发 react-hooks/refs。改用 useState(() => new AudioEngine()) 的内存版本已通过单文件 ESLint。待手动应用、全量检查及试听。
- 已核实 App.tsx 使用惰性初始化。下一步移除 lastEvent 调试显示，验证声音，再接电脑键盘。完整音域目标见 D-011。
- 已移除事件显示，KeyboardAdapter 与指针共用 App 的事件处理器。用户试听反馈音量偏小。当前正弦波单音增益为 velocity × 0.15，下一关验证响度与跨来源高亮、释放。多音色切换已纳入长期目标。
本关已接入 Z/X、键位提示与本地 Salamander 录音。详见 [逐行讲解](OCTAVE_AUDIO.md)。lint、build、Edge 30 份采样解码及六音抽测通过。
简谱开关默认关闭。App 控制 showNotation，NumberLabel 按 MIDI 编号显示固定 1=C、升号及八度点。lint、build 和 Edge 开关测试通过，61/88 键标注数量正确，关闭后按 A 仍高亮 C4。
八度快捷键由 Z/X 改为物理按键 KeyL/Semicolon，界面提示同步更新。按键标点依 event.code 判定，Semicolon 在不同键盘布局均代表该物理位置。

## 试玩版
- 运行 npm.cmd run dev -- --host 0.0.0.0，手机与电脑连同一可信 Wi-Fi，打开终端 Network 地址。公网演示使用静态构建。
- AudioEngine 区分松键与释放声源。空格按住延音，按钮锁定，失焦清空。交互延迟提示、采样起点和力度曲线改善起音，普通键盘不能测压。
- PianoKeyboard 通过 pointerId 跟踪多指与滑奏，App 提供六档键数、横屏锁定与 CSS 旋转回退。Songbook 使用 16 段单声部简谱，以单调时间推进，示范独立占用音符。
- 已通过 lint/build 和 Edge 模拟 390px 手机六档键数、双指、踏板信号、曲谱高亮、横屏。未验证实体手机。发布包 frontend/PianoMate-preview.zip。frontend/publish.ps1 仅上传 dist 至专用 gh-pages 分支，后续运行会同步替换该分支的站点文件。
曲谱按当前简化节奏每四拍显示 |，延音计拍且不改变播放索引。标题恢复居中。Edge 验证 16 首分组、390px 与 1600px 标题居中，lint/build 通过，已更新本地发布包。
本地跨八度改版（未部署）：桌面默认 37 键，C3–C6 按半音排列为 Z 1 X 2 C V 3 B 4 N 5 M / A W S E D F T G Y H U J / K 6 I 7 O P 8 逗号 9 句号 0 斜杠 单引号。L 和分号仅影响后续起音，适配器按物理键保存原音，最后一个同音按键抬起才发 note-off。lint、build、Edge 模拟 37 键与三八度同时按下、同音释放通过。发布用 frontend/publish.ps1，main 尚在合并中。
双排指法改版：默认 Z 至 M、Q 至 I 两排白键，上方各五个黑键，保留扩展 37 音。Edge 模拟验证两套共 62 个映射、跨八度和弦和同音松键。lint、build 通过。已添加 Pages 工作流，仓库设置和首次远程执行待确认。
新版取代上述 37 音映射。默认 37 音，分界为 E4 / F4，四个 C 对应 Z、逗号、T、右方括号。L 和分号用于 C#4、D#4，左右方向键移调。25 音保留原移调键。Edge 逐键与四 C 同按测试、lint/build 通过，未部署。
37 音最新布局按八度分排，Z A Q I 为 C3–C6，左 Shift 降半音，右 Shift 升半音，L 和分号降升八度。Edge 页面就绪后 37 音、同按与释放测试通过。
49 键模式使用四排白键 Z–M、A–J、Q–U 和主数字行 1–8，默认 C3–C7，左右 Shift 降升半音。选择 37 键恢复三排。lint、build、Edge 49 音逐键高亮及切回 37 音通过。
