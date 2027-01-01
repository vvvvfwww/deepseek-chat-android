# DeepSeek Chat for Android

一个基于 OpenAI 兼容 API 的 Android 聊天客户端。配置自己的服务地址、API Key 和模型，即可在手机上进行流式对话。项目独立维护，不是 DeepSeek 官方 Android 应用，也不代表官方背书。

<p>
  <a href="https://github.com/vvvvfwww/deepseek-chat-android/raw/refs/heads/main/release/DeepSeek-Chat-4.0.9.apk"><strong>下载 4.0.9 APK</strong></a>
  ·
  <a href="https://github.com/vvvvfwww/deepseek-chat-android/releases">查看 Releases</a>
</p>

## 功能

- 流式对话与多会话
- 深度思考模式
- Markdown、代码高亮与数学公式
- 文档和图片附件解析
- 导出对话与文件
- 深色与浅色主题
- 支持轻触、长按、拖动和输入联动的可定制会话角色
- 面向手机 WebView 的原生桥接与输入交互

## 快速开始

1. 下载仓库内已签名的 [`release/DeepSeek-Chat-4.0.9.apk`](release/DeepSeek-Chat-4.0.9.apk)。当前版本为 **4.0.9**（`versionCode 409`），包名 `com.dsh.deepseekchat`，最低支持 Android 7.0（API 24），使用原发布签名，支持覆盖安装 `2.7.4` 及其后续发布版本。
2. 首次打开后，在应用设置中填写你自己的 OpenAI 兼容服务地址、API Key 和模型名称。
3. 发起对话。请求会发送到你配置的模型服务；请先确认该服务可信，并遵守其服务条款。

**安全提示：** 本仓库不提供 API Key 或模型服务。不要把密钥提交到代码、截图或公开 issue；此客户端将用户主动提交的对话及附件发往所配置的服务。

## 当前版本

| 项目 | 值 |
| --- | --- |
| 发布版本 | `4.0.9`（`versionCode 409`） |
| Android 包名 | `com.dsh.deepseekchat` |
| 最低 Android 版本 | Android 7.0（API 24） |
| 当前分支 | `main` |
| 历史发布标签 | [`v2.7.4`](https://github.com/vvvvfwww/deepseek-chat-android/releases/tag/v2.7.4) |

签名 APK 的证书 SHA-256（与 `2.7.4` 一致，支持覆盖升级）：

```text
a741942382aebdde34da119fc2504619e541619aff2b529eb5d60789ffd2fb11
```

## 4.0.9 更新

- 提前显示原生启动图标，减少 WebView 交接时的等待帧。完整开屏动画为 800 毫秒，轻量为 300 毫秒，导航与输入框更早淡入。动画时长不含系统加载时间。

### 4.0.8 界面优化

- 简化侧栏遮罩，减少滑动期间的重复绘制。设置进入途中可直接从当前位置返回。标题菜单弹出前按系统返回键可取消操作。
- 扩大附件、发送、思考、搜索和消息操作的触控范围，保持图标大小。调整输入提示文字的明暗对比。
- [真机帧耗时与回归记录](docs/4.0.8.md)

### 4.0.7 过渡优化

- 侧栏、正文与遮罩同步移动。修复快速开关菜单和连续返回时的动画中断，调整深色输入框和按压反馈。
- Bot 飞行中返回时沿当前位置转向。移出可视区域或进入后台时，暂停角色的逐帧刷新。

### 4.0.6 消息过渡

- 新会话第一条和后续每条提问在发送时短距上浮。完整动效持续 390 毫秒，轻量模式 120 毫秒。关闭动效或开启系统减少动态效果时直接显示。

### 4.0.5 连点修复

- 快速连点 Bot 时，保留正在播放的跳跃和表情，后续点击轻微回弹，停手后恢复待机。

### 4.0.4 角色尺寸

- 在「设置 → 外观与动效 → 角色外观」分别调整新会话角色（60% 至 150%）和回复头像（80% 至 160%）。滑动时实时预览，默认均为 100%。小屏或键盘展开时会限制角色高度。

### 4.0.3 纯色开屏

- 开屏采用纯色背景，移除矩形展开。Bot 放大上移时，导航栏和输入框同步淡入。

### 4.0.2 图标交接

- 统一系统与网页启动图标的白底圆角，去掉短暂出现的应用名称。眨眼闭合时切换到会话角色，避免两组眼睛重叠。

### 4.0.1 首帧交接

- 启动窗口与开屏使用同一套底色和图标。Android 12 及以上在网页首帧准备好后交接系统启动画面，并从头播放 Bot 动画。

### 4.0.0 界面更新

- 采用眨眼 Bot 图标，开屏时白底展开，角色移动到问候语上方。保留已设置的颜色、形状和渐隐。
- 侧栏按日期、置顶和文件夹分组，默认只显示单行标题。搜索仍可匹配正文。
- 会话标题居中，消息下方减少常驻操作。侧栏、设置、弹层和输入区采用分层过渡，保留轻量和关闭动效选项。
- [操作与验证范围](docs/4.0.0.md) · [历史更新](CHANGELOG.md)

### 3.9.3 头像待机

- 回复完成后，最新一条回复的 Bot 继续眨眼、轻微偏头和切换表情。头像离开可视区域或应用进入后台时暂停，重新可见时恢复。历史回复保留静态头像。

### 3.9.2 拖动修复

- 新会话的问候语保持水平居中。向下拖动 Bot 时，文字向下让位并逐渐变淡，松手后恢复。横拖和上拖时文字保持原位。

### 3.9.0 角色与开屏

- 桌面图标和开屏共用白底 Bot 图案。进入空会话时，图标展开，角色移动到问候语上方。恢复历史会话时直接淡出启动画面。
- 空会话改用纯色背景。移除背景粒子及浓度、速度选项，保留回复文字逐字成形的动效。
- 角色支持轻触眨眼、双击跳跃、长按眯眼和拖动回弹。输入时视线随文字移动，停顿时抬头。
- [3.9.0 升级说明与验证范围](docs/3.9.0.md) · [历史更新](CHANGELOG.md)

## 界面与操作

新会话里，Bot 与「今天聊点什么？」一起居中显示。发送后，角色移动到助手回复左侧，随思考、书写和完成切换动作。旧回复保留静态头像。

- 点击左上角菜单，在侧栏底部打开设置。在「模型接入」切换模型配置。
- 在「外观与动效 → 角色外观」选择颜色、形状和内外渐隐，也可关闭会话角色。
- 点击会话标题打开搜索、重命名和可用的分支入口。对话达到 3 条消息且含提问后，菜单还会显示提问目录。
- 点按或长按提问可编辑、引用、复制、多选或删除。点击回复下方的更多按钮，可使用引用、继续生成等可用操作。
- 在「设置 → 外观与动效 → 阅读与个性化」调整配色、阅读间距和动效强度。偏好保存在本机，默认使用水墨、标准间距和完整动效。

### 前端参考工程

```bash
# 从仓库根目录执行
cd reference/react-source
npm ci
npm run build
cd ../..
```

参考构建仅用于验证。请在 `gradle-app/app/src/main/assets/public/` 中集成并测试改动，整目录覆盖会丢失发布版的启动动画、公式渲染和分支工具栏等优化。

## Gradle 构建

```bash
cd gradle-app
gradle assembleRelease --no-daemon
```

未签名产物位于 `gradle-app/app/build/outputs/apk/release/app-release-unsigned.apk`。签名构建请使用自己的 keystore，并通过环境变量或本地安全配置传入密码；不要把 keystore、密码或 Token 提交到仓库。

### 历史 2.7.4 快照

如需重建历史 `2.7.4` 反编译快照，仍可使用 Apktool 流程：

```bash
sudo apt update
sudo apt install default-jre apktool aapt2 zipalign apksigner python3
bash scripts/build-apk.sh --legacy
```

## 源码结构与版本说明

| 目录 / 文件 | 说明 |
| --- | --- |
| `gradle-app/` | **4.0.9 标准 Gradle Android 工程**（`com.dsh.deepseekchat`，`versionCode 409`，`allowBackup=false`） |
| `gradle-app/app/src/main/assets/public/bot/` | 角色引擎、会话动效和外观设置 |
| `release/DeepSeek-Chat-4.0.9.apk` | 4.0.9 已签名发布包 |
| `reference/react-source/` | React 18 + TypeScript + Vite 参考工程；包含协议层修复和可独立构建的前端源码 |
| `reference/android-java/` | Java WebView 壳参考源码 |
| `android/assets/public/` | 2.7.4 实际发布版前端资源快照，作为后续发布前端的历史基线 |
| `android/smali/` | 2.7.4 发布 APK 反编译得到的 Smali 快照 |
| `android/res/`、`android/AndroidManifest.xml`、`android/apktool.yml` | 2.7.4 历史 Apktool 构建配置 |
| `scripts/` | APK 构建及发布快照校验脚本 |
| `third_party/` | 依赖清单、上游许可及第三方许可证/NOTICE |

## 3.x 工程更新

- `3.0.0`：建立标准 Gradle Android 工程，并在参考 React 源码中统一 SSE 解析器、修复原生桥接路径的协议处理与监听器清理问题。
- `3.0.1`：将 `2.7.4` 实际发布的 HTML、KaTeX、Markdown、PDF/XLSX 等前端资源恢复到 Gradle 工程，避免发布包丢失既有优化。
- `3.0.2`：在完整 `2.7.4` 发布资源基线上加入启动幕、画布、消息项和分支面板的衔接动效优化；统一缓动曲线，并尊重 `prefers-reduced-motion`。
- `3.1.0`：将分支入口移入输入工具栏，空白新对话隐藏入口。扩大附件和发送按钮，优化消息、启动及分支切换过渡。

当前 APK 直接打包 `gradle-app/app/src/main/assets/public/`。修改参考源码后，需将对应变更移植到该目录，再构建 APK 并进行真机回归。

## 网页预览与参考前端

预览实际发布版前端资源：

```bash
python -m http.server 8080 --bind 127.0.0.1 --directory gradle-app/app/src/main/assets/public
```

然后打开 <http://127.0.0.1:8080/>。纯浏览器环境没有 Android 原生桥，文件保存、系统文件选择、原生请求及输入法相关行为需在 APK 中验证；直接从浏览器调用模型服务还要求服务端允许 CORS。

单独运行参考 React 工程（不会覆盖发布版资源）：

```bash
cd reference/react-source
npm ci
npm run dev
```

`npm run build` 只验证并构建参考前端；发布 APK 的 WebView 资源以 `gradle-app/app/src/main/assets/public/` 为准。

## 修复与测试

4.0.9 通过 10 组回归测试，已核对原签名、APK 对齐及 57 个前端资源。在 22041211AC 上从 4.0.8 覆盖安装，录制并对比冷启动。

在参考工程安装依赖后，从仓库根目录运行 `node scripts/test-release.cjs`。默认使用 Playwright Chromium，已安装 Edge 时可设置 `BROWSER_CHANNEL=msedge` 并将 `CHROMIUM_EXECUTABLE` 指向 msedge.exe。测试直接加载发布资源，模拟消息与流式状态，不调用模型服务。

4.0.9 APK 文件 SHA-256：`b51881c8811042b4211ec36a26fe71ebbaca8e789cdfb486c79779650b98e1e4`。

这些结果不代表所有设备和全部功能均经过完整自动化测试。更多版本记录见 [CHANGELOG.md](CHANGELOG.md)。

## 许可证与致谢

本仓库自有改动采用 [MIT License](LICENSE)。项目基于 [deepseek-ai/chat-demo](https://github.com/deepseek-ai/chat-demo) 改造；上游和依赖组件保留各自许可证。详见 [第三方声明](THIRD_PARTY_NOTICES.md)、[`third_party/dependencies.json`](third_party/dependencies.json) 和 `third_party/licenses/`。

商标、项目名称和图标仅用于说明来源，不代表 DeepSeek 官方维护或认可本项目。
