# PianoMate 项目笔记

## 当前状态

- 当前分支：`feature/v0.1.1-init`
- 远程跟踪：`origin/feature/v0.1.1-init`
- 当前版本：V0.1.1 初始化进行中
- Vite：已启动，默认地址为 `http://localhost:5173/`
- 已确认：React + TypeScript + Vite 工程可运行，页面已显示 PianoMate 标题和占位提示

## 项目引用链条

```text
index.html
  -> src/main.tsx
    -> src/App.tsx
      -> 未来的 PianoMate 页面
        -> PianoKeyboard
        -> PianoKey
        -> Waterfall
        -> GameHUD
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
