# PianoMate 系统架构（初始方案）

> 归档提示：已上线，暂停开发等待反馈。当前实现、Git 状态和已知限制以[交接首页](DEVELOPMENT_CONTEXT.md)为准。历史 Z/X 键位已改为 L 和分号。

## 1. 架构风格

采用 **模块化单体（Modular Monolith）+ 本地优先**。早期只有一个前端应用，不拆微服务，不引入后端和数据库服务器。

依赖方向应由 UI 向领域能力调用；领域逻辑不依赖 React 组件。实时游戏逻辑不依赖 AI。

## 2. 逻辑模块

```text
React UI
  ├── Piano View
  ├── Waterfall / Game HUD
  └── Practice History
        |
Application / Use Cases
  ├── StartPractice
  ├── PausePractice
  ├── ImportMidi
  └── SavePractice
        |
Domain
  ├── PianoEvent
  ├── Score / ScoreNote
  ├── GameClock
  ├── JudgementEngine
  └── PracticeSession
        |
Adapters / Infrastructure
  ├── Input: Keyboard / MIDI / Microphone
  ├── AudioEngine
  ├── MidiParser
  ├── CanvasRenderer
  ├── IndexedDBRepository
  └── AI Gateway (optional, asynchronous)
```

## 3. 关键模块职责

### Input Adapters
负责把不同输入来源转换成统一的 `PianoEvent`：
- `KeyboardAdapter`
- `MIDIAdapter`
- `MicrophoneAdapter`

适配器不负责游戏得分，也不直接修改曲谱状态。

### Piano Engine / Domain
负责统一管理音符事件、当前按键状态和演奏会话相关领域逻辑。建议拆分：
- `PianoEvent`：输入领域事件；
- `InputAdapter`：输入源契约；
- `GameClock`：练习时间轴；
- `JudgementEngine`：音符匹配、时差判定和结果；
- `PracticeSession`：汇总单次练习状态。

### Audio Engine
负责音符声音播放与停止。输入事件可触发声音输出，但音频层不决定该音符是否得分。

### Score Module
负责 MIDI 解析和统一曲谱数据。上层不应依赖某个 MIDI 库的原始对象结构。

### Renderer
使用 Canvas 2D 绘制瀑布流。渲染器根据曲谱和游戏时钟计算画面，不拥有判定规则。

### Storage
第一阶段使用 IndexedDB 保存练习记录。通过 Repository 接口隔离具体存储实现。

### AI Gateway
将练习报告和教学对话路由到可配置 Provider。AI 仅用于异步分析和对话，不进入实时输入或判定链路。

## 4. 建议接口草案

```ts
export type PianoEventType = "note-on" | "note-off";
export type InputSource = "keyboard" | "midi" | "microphone";

export interface PianoEvent {
  note: number;
  velocity: number; // 0..1
  timestamp: number; // performance-time domain, milliseconds
  eventType: PianoEventType;
  source: InputSource;
}

export interface InputAdapter {
  start(): Promise<void>;
  stop(): Promise<void>;
  onEvent(callback: (event: PianoEvent) => void): () => void;
}

export interface AudioEngine {
  noteOn(note: number, velocity: number): void;
  noteOff(note: number): void;
  allNotesOff(): void;
  dispose(): void;
}

export interface JudgementEngine {
  handleInput(event: PianoEvent): JudgementResult[];
  update(currentTimeMs: number): JudgementResult[];
  reset(): void;
}
```

这些接口是设计起点，不要求在 V0.1 一次性全部实现。应根据实际代码和测试逐步细化。

## 5. 时间与判定

- 统一使用单调时钟（浏览器中可使用 `performance.now()` 时间域）处理实时输入。
- 曲谱时间可以从 MIDI tick/tempo 转换为毫秒。
- 明确区分歌曲时间、墙上时钟和浏览器单调时钟。
- 暂停/继续必须正确处理时间偏移。
- 输入事件和曲谱事件必须转换到同一时间域后再比较。
- React state 不应作为高频游戏时钟。
- 漏弹判定需要有明确的判定窗口，不能在音符刚到判定线时立即误判。

## 6. 目录建议

```text
PianoMate/
├── AGENTS.md
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── piano/
│   │   ├── game/
│   │   ├── score/
│   │   ├── input/
│   │   ├── audio/
│   │   ├── ai/
│   │   └── storage/
│   └── package.json
├── docs/
│   ├── PRD.md
│   ├── ROADMAP.md
│   ├── ARCHITECTURE.md
│   ├── DECISIONS.md
│   └── DEVELOPMENT_CONTEXT.md
├── data/
│   └── songs/
├── README.md
└── CHANGELOG.md
```

目录可随代码演进调整；不要为了匹配目录图而创建空壳模块。

## 7. 未来云端架构（非早期范围）

当账号、云同步或云端 AI 成为真实需求时，再引入后端：
- Java Spring Boot 或 Python FastAPI 二选一，按团队能力和需求评估；
- PostgreSQL 用于账号、云端练习数据等；
- Redis/队列只在限流、缓存或异步任务规模确有需要时引入；
- 后端代理云端 LLM，保护 API Key；
- 实施用户授权、鉴权、限流、每日 Token 配额、并发上限、超时、有限重试和成本监控。

不要因为可能商业化就提前搭建完整云架构。
