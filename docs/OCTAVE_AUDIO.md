# 八度、键位提示与真实钢琴采样

> 归档提示：已上线，暂停开发等待反馈。当前实现、Git 状态和已知限制以[交接首页](DEVELOPMENT_CONTEXT.md)为准。历史 Z/X 键位已改为 L 和分号。

按本关源码行号阅读。空行与单独的闭合符号省略。

## [input/KeyboardAdapter.ts](../frontend/src/input/KeyboardAdapter.ts)

- 8   `private octaveOffset = 0` — 偏移从零开始，A 对应 C4。
- 9   `private onOctaveChange: (offset: number) => void` — 通过回调通知界面，输入层无须依赖 React。
- 11   `constructor(onPianoEvent: PianoEventHandler, onOctaveChange: (offset: number) => void) {` — 构造时接收演奏和八度两个回调。
- 12   `this.onOctaveChange = onOctaveChange` — 保存显示更新函数。
- 13   `this.onPianoEvent = onPianoEvent` — 保留原来的音符事件出口。
- 17   `if (event.ctrlKey || event.altKey || event.metaKey) return` — 让出系统快捷键。
- 19   `if (event.repeat || this.pressedKeys.has(event.code)) return` — 长按只触发一次。
- 21   `if (event.isComposing || event.shiftKey) return` — 避开输入法组合和 Shift 快捷键。
- 22   `if (event.target instanceof HTMLElement &&` — 确认目标支持 DOM 查询。
- 23   `event.target.closest('input, textarea, select, [contenteditable="true"]')) return` — 让滑块、选择框和编辑区自行处理按键。
- 25   `if (event.code === 'KeyZ' || event.code === 'KeyX') {` — 只拦截两个移调键。
- 26   `event.preventDefault()` — 阻止浏览器默认操作。
- 27   `const delta = event.code === 'KeyZ' ? -1 : 1` — Z 降一级，X 升一级。
- 28   `const next = Math.max(-4, Math.min(3, this.octaveOffset + delta))` — 最低窗口 C0–C1，最高 C7–C8。
- 29   `if (next === this.octaveOffset) return` — 触及边界时保留仍在响的音。
- 30   `this.releaseAll()` — 释放旧映射下的电脑按键，鼠标来源仍由输入状态管理器保留。
- 31   `this.octaveOffset = next` — 先写入新偏移，下一次按键立即生效。
- 32   `this.onOctaveChange(next)` — 再通知 React 移动提示。
- 33   `return` — 快捷键本身不发声。
- 36   `const base = keyboardMapping[event.code]` — 物理位置查基础 MIDI 编号。
- 37   `if (base === undefined) return` — 跳过未映射的字母。
- 38   `const note = base + 12 * this.octaveOffset` — 一个八度有 12 个半音。
- 39   `if (note < 21 || note > 108) return` — 最低窗口只允许 H、U、J、K 对应的 A0 到 C1。
- 40   `event.preventDefault()` — 演奏键不再执行浏览器默认行为。
- 42   `this.pressedKeys.set(event.code, note)` — 记录真实音高，松键时无需重算。

## [input/keyboardMapping.ts](../frontend/src/input/keyboardMapping.ts)

- 16   `export function shortcutFor(midi: number, offset: number) {` — 输入是当前网页琴键的 MIDI 编号。
- 17   `const base = midi - offset * 12` — 逆向撤销偏移。例如 C5 在 +1 时还原为 60。
- 18   `return Object.entries(keyboardMapping).find(([, note]) => note === base)?.[0].slice(3)` — 反查 KeyA 并去掉 Key 前缀。没有匹配则不显示提示。

## [audio/pianoSamples.ts](../frontend/src/audio/pianoSamples.ts)

- 1   `const roots = ['A', 'C', 'Ds', 'Fs']` — 从 A0 开始每隔三个半音取一个录音。Ds 和 Fs 对应升 D、升 F。
- 2   `const buffers = new Map<number, Promise<AudioBuffer | null>>()` — 缓存异步解码任务，避免重复请求。
- 4   `export function pianoSample(note: number) {` — 按 MIDI 查找最接近的录音。
- 5   `const root = Math.round(note / 3) * 3` — 四舍五入到 3 的倍数，最大偏差为一个半音。
- 6   `const rate = 2 ** ((note - root) / 12)` — 每升 12 个半音播放速率翻倍。C#4 用 C4 录音加速约 5.95%。
- 7   `return { buffer: buffers.get(root), rate }` — 返回录音任务和速率，相同录音可以独立变调。
- 10   `export function preloadPiano() {` — 在页面挂载时预加载。
- 11   `if (buffers.size) return` — 防止重复挂载导致二次加载。
- 12   `const decoder = new OfflineAudioContext(2, 1, 44100)` — 离线上下文负责解码，不需要启动扬声器。
- 13   `for (let root = 21; root <= 108; root += 3) {` — 21 到 108 共 30 份录音。
- 14   `const name = roots[((root - 21) / 3) % 4] + (Math.floor(root / 12) - 1)` — 用循环音名和 MIDI 八度拼出文件名。
- 15   `const url = import.meta.env.BASE_URL + 'piano/' + name + '.mp3'` — 使用部署目录内的资源。
- 16   `const buffer = fetch(url)` — 开始读取本地项目资源。
- 17   `.then(response => {` — 检查返回结果。
- 18   `if (!response.ok) throw new Error(url)` — 将缺失文件交给错误分支处理。
- 19   `return response.arrayBuffer()` — 取出压缩音频字节。
- 21   `.then(bytes => decoder.decodeAudioData(bytes))` — 转成可播放的音频缓冲区。
- 22   `.catch(error => {` — 单个录音失败时不阻断其他音符。
- 23   `console.warn('钢琴采样加载失败', name, error)` — 记录具体失败的采样。
- 24   `return null` — 返回空值以触发合成音兜底。
- 26   `buffers.set(root, buffer)` — 立刻缓存任务，按键可等待同一份结果。

## [audio/AudioEngine.ts](../frontend/src/audio/AudioEngine.ts)

- 60   `this.preload()` — 确保已启动预加载。
- 61   `const voice: ActiveVoice = { gain: context.createGain() }` — 每次按下都创建独立音量节点。
- 62   `this.activeVoices.set(note, voice)` — 登记此次发声，即使采样还在加载也可取消。
- 63   `const { buffer, rate } = pianoSample(note)` — 取最近采样及音高倍率。
- 65   `void Promise.resolve(buffer).then(sample => {` — 等待解码或进入兜底。
- 66   `if (this.activeVoices.get(note) !== voice) return` — 已松开或被重新按下的旧请求不能补响。
- 67   `const now = context.currentTime` — 使用音频时钟调度。
- 68   `const level = Math.min(1, Math.max(0, velocity))` — 将力度约束到 0–1。
- 69   `let source: AudioScheduledSourceNode` — 统一持有录音或振荡器。
- 70   `if (sample) {` — 优先选用真实录音。
- 71   `const player = context.createBufferSource()` — 播放器每次只能启动一次，因此每次新建。
- 72   `player.buffer = sample` — 复用已解码的录音。
- 73   `player.playbackRate.value = rate` — 变速得到目标音高。
- 74   `source = player` — 交给共同输出链。
- 75   `voice.gain.gain.value = level` — 力度控制本次音量。
- 77   `const fallback = context.createOscillator()` — 录音失败时生成备用声音。
- 78   `fallback.frequency.value = 440 * 2 ** ((note - 69) / 12)` — 按十二平均律计算频率。
- 79   `source = fallback` — 复用相同的音量和释放流程。
- 80   `voice.gain.gain.value = level * 0.25` — 降低持续波的增益。
- 83   `voice.source = source` — 保存节点供松键时停止。
- 84   `source.connect(voice.gain)` — 先过单音音量。
- 85   `if (this.masterGain) voice.gain.connect(this.masterGain)` — 再送到总音量和压缩器。
- 86   `source.onended = () => {` — 自然结束或主动停止都要清理。
- 87   `source.disconnect()` — 断开声源。
- 88   `voice.gain.disconnect()` — 释放单音音量节点的连接。
- 89   `if (this.activeVoices.get(note) === voice) this.activeVoices.delete(note)` — 只有仍是同一次按压时才清除记录，避免误删重弹的音。
- 91   `source.start(now)` — 开始播放。
- 95   `noteOff(note: number): void {` — 处理释放事件。
- 96   `const voice = this.activeVoices.get(note)` — 查找当前发声。
- 97   `if (!voice || !this.context) return` — 忽略重复释放。
- 98   `this.activeVoices.delete(note)` — 先注销，防止延迟解码后补响。
- 99   `if (!voice.source) return` — 还未开始播放则无需停止。
- 101   `const now = this.context.currentTime` — 取得释放时刻。
- 102   `voice.gain.gain.setTargetAtTime(0, now, 0.065)` — 用 65 毫秒时间常数平滑衰减，避免爆音。
- 103   `voice.source.stop(now + 0.4)` — 400 毫秒后停止，释放资源。

## [App.tsx](../frontend/src/App.tsx)

- 15 `const [octaveOffset, setOctaveOffset] = useState(0)` — 保存界面显示的偏移。
- 34 `const keyboardAdapter = new KeyboardAdapter(handlePianoEvent, offset => {` — 创建适配器并订阅变化。
- 35 `setOctaveOffset(offset)` — 更新提示和键盘属性，不重建监听器。
- 36 `if (offset < -2 || offset > 2) setKeyboardSize(88)` — 61 键只覆盖 C2–C7，超出时自动展开。
- 49 `audioEngine.preload()` — 在首次弹奏前准备录音。
- 85 `<div className="octave-status">` — 把提示放在音量和音域控件之间。
- 86 `<kbd>Z</kbd> 降八度 · <kbd>X</kbd> 升八度` — 说明快捷键方向。
- 87 `<output> {octaveOffset > 0 ? '+' : ''}{octaveOffset}</output>` — 正数补加号，负数保留原来的符号。
- 110 `octaveOffset={octaveOffset}` — 将偏移传给琴键布局。
- 116 `<footer><a href={import.meta.env.BASE_URL + 'piano/CREDITS.txt'} target="_blank" rel="noreferrer">Salamander Grand Piano · Alexander Holm · CC BY 3.0</a></footer>` — 提供本地采样署名、来源和许可。

## [components/PianoKeyboard.tsx](../frontend/src/components/PianoKeyboard.tsx)

- 1 `import { shortcutFor } from '../input/keyboardMapping'` — 引入反查函数。
- 9 `octaveOffset: number` — 声明偏移属性。
- 17 `octaveOffset,` — 读取当前偏移。
- 32 `note={white} shortcut={shortcutFor(noteNumbers[white], octaveOffset)}` — 为白键计算提示。
- 38 `note={black} shortcut={shortcutFor(noteNumbers[black], octaveOffset)}` — 为黑键计算提示。

## [components/PianoKey.tsx](../frontend/src/components/PianoKey.tsx)

- 5 `shortcut?: string | undefined` — 未覆盖的音符允许没有提示。
- 11 `function PianoKey({note, shortcut, isPressed, onPianoEvent}: PianoKeyProps){` — 从父组件取得按键字母。
- 44 `{shortcut && <kbd className="key-shortcut">{shortcut}</kbd>}` — 只在有映射时绘制 kbd 标签。

## [components/BlackKey.tsx](../frontend/src/components/BlackKey.tsx)

- 5 `shortcut?: string | undefined` — 未覆盖的音符允许没有提示。
- 11 `function BlackKey({ note, shortcut, isPressed, onPianoEvent }: BlackKeyProps) {` — 从父组件取得按键字母。
- 45 `{shortcut && <kbd className="key-shortcut">{shortcut}</kbd>}` — 只在有映射时绘制 kbd 标签。
