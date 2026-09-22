# XMinder

[![Release](https://img.shields.io/github/v/release/shouyu2008/obsidian-xminder?sort=semver&label=release&color=7c3aed)](https://github.com/shouyu2008/obsidian-xminder/releases)
[![License](https://img.shields.io/github/license/shouyu2008/obsidian-xminder)](LICENSE)
[![Obsidian](https://img.shields.io/badge/Obsidian-1.13.0%2B-7c3aed)](https://obsidian.md)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)](https://github.com/shouyu2008/obsidian-xminder/pulls)

**在 Obsidian 里直接编辑 `.xmind` 思维导图，并把导图嵌入你的笔记。**

**[English](README.md) · [中文](README.zh.md)**

![XMinder 演示：打开 .xmind 文件、编辑节点、再把导图嵌入笔记](assets/demo.gif)

<!-- TODO(assets): 用真实录屏替换 assets/demo.gif（960x540，3-5 秒，<2MB），详见 assets/README.md -->

---

## 为什么选择 XMinder

- **真正的 `.xmind` 往返** —— 读写标准 `.xmind` 格式，同一份文件在 XMind 桌面应用里仍可正常打开，不产生附属文件，也不锁定格式。
- **导图就在你的笔记库里** —— 它就是普通文件：用 `[[导图.xmind]]` 链接、用 `![[导图.xmind]]` 嵌入，同步与备份沿用你现有的方案。
- **阅读模式与实时预览都能嵌入** —— 内嵌预览可交互，高度可配置。
- **数据不出本机** —— 无需账号、无云端、无遥测。
- **桌面端 + 移动端，亮色 + 暗色，中文 + English** —— 自动跟随 Obsidian 的主题与语言。

---

## 安装

### 从社区插件市场安装

1. 打开 **设置 → 第三方插件 → 浏览**。
2. 搜索 **XMinder**。
3. 点击 **安装**，再点击 **启用**。

### 通过 BRAT 安装（跟踪最新构建）

1. 安装 [BRAT](https://github.com/TfTHacker/obsidian42-brat) 插件。
2. *BRAT → Add beta plugin* → 填入 `shouyu2008/obsidian-xminder`。

### 手动安装

从 [最新 Release](https://github.com/shouyu2008/obsidian-xminder/releases) 下载
`main.js`、`manifest.json`、`styles.css` 放到
`<你的库>/.obsidian/plugins/xminder/`，然后在 *设置 → 第三方插件* 中启用 **XMinder**。

> **需要 Obsidian 1.13.0 或更高版本。**

---

## 快速开始

### 1. 新建或打开导图

| 方式 | 效果 |
|------|------|
| 在文件管理器中点击 `.xmind` 文件 | 在 XMinder 编辑器中打开 |
| 右键文件夹 → **Create new XMind mindmap** | 在该文件夹下新建空白导图 |
| 命令面板 → **XMinder: Create new XMind file** | 在库根目录新建空白导图 |
| 右键 `.xmind` 文件 → **Open with XMind App** | 交给 XMind 桌面应用打开 |

编辑内容会在短暂防抖后（默认 500ms）自动写回 `.xmind` 文件；`Ctrl/Cmd + S` 可立即保存。

![XMinder 编辑器](assets/screenshot-editor.png)

<!-- TODO(assets): 用真实截图替换 assets/screenshot-editor.png（960x540），详见 assets/README.md -->

### 2. 在笔记中嵌入导图

```markdown
![[导图.xmind]]   # 内嵌可交互预览（阅读模式 + 实时预览）
[[导图.xmind]]    # 点击打开完整编辑器的链接
```

预览高度可在 *设置 → XMinder* 中调整。

![在笔记中嵌入的导图预览](assets/screenshot-embed.png)

<!-- TODO(assets): 用真实截图替换 assets/screenshot-embed.png（960x540），详见 assets/README.md -->

### 3. 导出

- **Mermaid** —— 复制一段 `mindmap` 代码到剪贴板，粘贴进笔记即可由 Mermaid 渲染。
- **Obsidian Canvas** —— 在源文件旁生成 `.canvas` 文件。

![导出为 Mermaid 与 Canvas](assets/screenshot-export.png)

<!-- TODO(assets): 用真实截图替换 assets/screenshot-export.png（960x540），详见 assets/README.md -->

---

## 功能特性

| 特性 | 说明 |
|------|------|
| **文件管理器集成** | `.xmind` 文件显示在文件树中，点击即可打开 |
| **就地重命名** | 点击视图头部的文件名即可重命名（编辑时隐藏所在路径） |
| **交互式编辑器** | 添加、编辑、删除、拖拽节点，支持撤销/重做 |
| **多画布支持** | 在单个 `.xmind` 文件的多个画布之间切换 |
| **画布拖拽** | 左侧工具栏切换拖拽模式，用左键平移画布 |
| **自动保存** | 编辑后按可配置的防抖时间（默认 500ms）写回 `.xmind` 文件 |
| **手动保存** | `Ctrl/Cmd + S` |
| **Markdown 嵌入** | `![[导图.xmind]]` 渲染只读的可交互预览（阅读模式与实时预览） |
| **Markdown 链接** | `[[导图.xmind]]` 生成点击即打开编辑器的链接 |
| **导出为 Mermaid** | 将导图复制为 Mermaid `mindmap` 代码块 |
| **导出为 Canvas** | 将导图转换为 Obsidian `.canvas` 文件 |
| **外部应用打开** | 可选的右键菜单项，交给 XMind 桌面应用打开 |
| **主题跟随** | 随 Obsidian 在亮色/暗色之间切换 |
| **响应式布局** | 分屏或调整面板大小时自动重新适配 |
| **国际化** | 中文与英文，按 Obsidian 语言设置自动检测 |
| **格式兼容** | 支持 `content.json`（XMind 8+ / ZEN）与旧版 `content.xml` |
| **跨平台** | macOS、Windows、Linux 以及 Obsidian 移动端 |

### 快捷键

| 快捷键 | 操作 |
|--------|------|
| `Tab` | 添加子节点 |
| `Enter` | 添加同级节点 |
| `Ctrl/Cmd + C` / `Ctrl/Cmd + V` | 复制 / 粘贴 |
| `Ctrl/Cmd + Z` | 撤销 |
| `Ctrl/Cmd + S` | 立即保存 |

### 工具栏

| 位置 | 按钮 | 功能 |
|------|------|------|
| 左上 | 手掌 / 指针 | 切换画布拖拽模式 |
| 左上 | 十字准星 | 聚焦根节点并居中 |
| 左上 | 问号 | 快捷键说明 |
| 右下 | 缩小 / 放大 | 调整缩放比例 |
| 右下 | 重置 | 适配视图并居中 |
| 右下 | 全屏 | 切换全屏模式 |

### 命令面板

| 命令 | 说明 |
|------|------|
| `XMinder: Create New XMind File` | 新建空白 `.xmind` 文件并打开 |
| `XMinder: Export XMind as Mermaid Mindmap` | 将导图复制为 Mermaid 文本 |
| `XMinder: Fit XMind View` | 重置缩放并居中 |
| `XMinder: Save XMind File` | 立即保存 |

### 设置

*设置 → 第三方插件 → XMinder*

| 设置项 | 默认值 | 说明 |
|--------|--------|------|
| 自动保存延迟 | `500` ms | 最后一次编辑后等待多久保存。设为 `0` 可关闭自动保存。 |
| 嵌入预览高度 | `320` px | `![[file.xmind]]` 预览的高度。 |
| 显示"用 XMind App 打开"菜单 | 开启 | 是否在文件右键菜单中显示该菜单项。 |
| 启用剪贴板导出 | 开启 | 是否允许将导图复制为 Mermaid。关闭后不再访问剪贴板。 |

---

## 兼容性

XMinder 读写 `.xmind` 压缩包（ZIP + `content.json`），也能读取旧版 `content.xml` —— 后者会在首次保存时升级为 `content.json`。

在 XMinder 里编辑**不会清掉文件里的其它内容**。每个主题都保留着它被读进来时的原始数据，只有编辑器真正能改的字段会被重写——主题文字、子节点的顺序与层级、折叠状态。XMind 存了但 XMinder 不展示的内容都会原样留在文件里：

| 原样保留 | 仅在你编辑时才重写 |
|---|---|
| 备注（纯文本**与**富文本）、标签、标记（marker）、超链接 | 主题文字 |
| 关系线、边界、概要及概要主题 | 父子结构（新增、删除、拖拽） |
| 附件与图片（`resources/…`） | 折叠 / 展开状态 |
| 浮动主题（detached topics） | |
| 画布主题、结构类型（structure class）、扩展（extensions） | |
| 压缩包内的其它一切：缩略图、历史版本、XMind 自己的 `manifest.json`、其它元数据 | |

保存时只重新生成 `content.json`，`metadata.json` 是**合并**而非替换，压缩包内其它条目全部原样带过。这条往返链路有测试覆盖：构造一份包含上述全部内容的导图，编辑后保存、再解析校验 —— 见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md#xmind-file-format)。

### 平台支持

| 平台 | 状态 |
|------|------|
| macOS / Windows / Linux | ✅ 完全支持 |
| Obsidian 移动端（iOS / Android） | ✅ 支持 |

---

## 常见问题

**需要安装 XMind 桌面应用吗？**
不需要。XMinder 自带渲染与编辑能力；*用 XMind App 打开* 只是可选入口，仅在你本机装了 XMind 时才有意义。

**我的文件还能用 XMind 打开吗？**
可以，XMinder 写的是标准 `.xmind` 格式。XMind 存了但 XMinder 不展示的内容（备注、标签、标记、关系线、边界、概要、附件、浮动主题、主题样式等）都会原样保留，只有你实际编辑过的主题才会变化。

**导图存在哪里？**
就在你放置的位置，位于笔记库内。它们是普通文件，沿用你现有的同步与备份方案即可。

**会上传数据吗？**
不会。没有账号、没有网络请求、没有遥测。

**移动端能用吗？**
可以，iOS 与 Android 均支持。

**能和其它思维导图插件共存吗？**
可以。XMinder 只占用 `.xmind` 扩展名和自己的视图类型。

---

## 故障排查

- **嵌入一直停留在 "Loading XMind…"** —— 文件可能已损坏，或使用了 XMinder 无法读取的格式。用 XMinder 编辑器打开一次即可看到错误提示。
- **点击 `.xmind` 没有反应** —— 确认该库已在 *设置 → 第三方插件* 中启用 XMinder。
- **显示效果与 XMind 不一致** —— XMinder 使用自己的渲染器，主题、标记图标与自定义结构可能呈现不同。
- **编辑没有写回文件** —— 检查"自动保存延迟"（设为 `0` 会关闭自动保存），或按 `Ctrl/Cmd + S`。

仍未解决？请带上 Obsidian 版本，并尽量附上一个示例 `.xmind` 文件，在
[Issues](https://github.com/shouyu2008/obsidian-xminder/issues) 反馈。

---

## 开发

构建方式、架构说明、XMind 格式细节与发布流程见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)；本 README 用到的素材说明见 [assets/README.md](assets/README.md)。

## 许可证

MIT
