# DeepSeek Chat for Android

一个基于 OpenAI 兼容 API 的 Android 聊天客户端。配置自己的服务地址、API Key 和模型，即可在手机上进行流式对话。项目独立维护，不是 DeepSeek 官方 Android 应用，也不代表官方背书。

<p>
  <a href="https://github.com/vvvvfwww/deepseek-chat-android/raw/refs/heads/main/release/DeepSeek-Chat-3.7.2.apk"><strong>下载 3.7.2 APK</strong></a>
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
- 面向手机 WebView 的原生桥接与输入交互

## 快速开始

1. 下载仓库内已签名的 [`release/DeepSeek-Chat-3.7.2.apk`](release/DeepSeek-Chat-3.7.2.apk)。当前版本为 **3.7.2**（`versionCode 372`），包名 `com.dsh.deepseekchat`，最低支持 Android 7.0（API 24），使用原发布签名，支持覆盖安装 `2.7.4` 及其后续发布版本。
2. 首次打开后，在应用设置中填写你自己的 OpenAI 兼容服务地址、API Key 和模型名称。
3. 发起对话。请求会发送到你配置的模型服务；请先确认该服务可信，并遵守其服务条款。

**安全提示：** 本仓库不提供 API Key 或模型服务。不要把密钥提交到代码、截图或公开 issue；此客户端将用户主动提交的对话及附件发往所配置的服务。

## 当前版本

| 项目 | 值 |
| --- | --- |
| 发布版本 | `3.7.2`（`versionCode 372`） |
| Android 包名 | `com.dsh.deepseekchat` |
| 最低 Android 版本 | Android 7.0（API 24） |
| 当前分支 | `main` |
| 历史发布标签 | [`v2.7.4`](https://github.com/vvvvfwww/deepseek-chat-android/releases/tag/v2.7.4) |

签名 APK 的证书 SHA-256（与 `2.7.4` 一致，支持覆盖升级）：

```text
a741942382aebdde34da119fc2504619e541619aff2b529eb5d60789ffd2fb11
```

## 3.7.2 更新

- 会话侧栏顶部提供新建文件夹和新建对话按钮。列表显示标题、最近消息摘要与更新时间，按置顶、文件夹和日期分组。长按会话可以管理、导出或分享。
- 支持两行长标题，浅色与深色模式共用列表布局。收起侧栏后，后台回复不再重复刷新会话列表。

### 3.7.1 界面改进

- 统一聊天气泡、操作按钮和侧栏圆角，优化深色模式下的选中态。保留银河背景、触控响应与回复粒子动效。
- 阅读和粒子偏好整合到同一套设置导航，阅读页新增即时预览。设置入口、顺序和空会话状态由 React 管理。

### 3.7.0 的数据与网络改进

- 备份覆盖文件夹、各分支图片、当前会话和阅读及粒子偏好。导入预览不写入图片，合并默认保留本机设置。
- 关闭导出密钥时同时排除模型和搜索服务的 Key。旧版已生成的备份不会自动更新，请勿公开分享。已外发的旧备份如含搜索密钥，请在对应服务更换。
- 按会话管理发送队列，修复搜索阶段停止、原生网络异常、重试失败丢失原文和空响应提示。优化静止会话耗电和消息保存开销。
- [查看 3.7.0 测试及架构说明](docs/3.7.0.md)

## 界面与操作

3.7.2 在空会话中显示由 4650 颗细小圆点组成的「银河随流」。标准速度下，星点沿错开的路径每 42 秒循环一次。轻触或滑动时，附近星点沿银河依次改变明暗，随后自然恢复。从空会话发送时，背景粒子错开淡出，靠近正文的粒子组成回复前四个字，后续文字逐字呈现。关闭粒子或减少动态效果时直接显示内容。点击左上角菜单，在侧栏底部打开设置。输入框将思考和联网搜索靠左排列，紧邻附件按钮，发送按钮保留在右下角。启动图标沿笔画从左上向右下散开，状态栏、底部手势区与会话底色一致。流光背景仅在空白会话显示。回复结束后和历史会话中均不显示左侧粒子标记，打开侧栏时隐藏所有会话粒子。在「设置 → 模型接入」切换模型配置，在「设置 → 外观与动效 → 粒子背景」调整粒子强度和速度。

- 对话达到 3 条消息且包含用户提问后，点击顶部列表图标即可搜索本次对话的提问。选择结果会按需加载早期消息并定位。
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
| `gradle-app/` | **3.7.2 标准 Gradle Android 工程**（`com.dsh.deepseekchat`，`versionCode 372`，`allowBackup=false`） |
| `release/DeepSeek-Chat-3.7.2.apk` | 3.7.2 已签名发布包，采用「流光」界面并保留既有聊天功能 |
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

3.7.2 已验证 APK 签名、对齐和包内动画资源一致性，本版未在真机上验证。会话侧栏已通过浅色和深色移动视口的搜索、文件夹、长按、切换和新建对话测试。Edge 浏览器自动化覆盖空白首页、侧栏设置入口、分层输入框、设置分组、粒子预览绘制、触控明暗变化、粒子成字、减少动态效果、深色模式和窄屏显示；另有源码检查验证启动方案、粒子数量和图标居中。浏览器测试仅模拟本地消息，不连接模型服务。

在参考工程安装依赖后，从仓库根目录运行 `node scripts/test-release.cjs`。默认使用 Playwright Chromium，已安装 Edge 时可设置 `BROWSER_CHANNEL=msedge` 并将 `CHROMIUM_EXECUTABLE` 指向 msedge.exe。测试直接加载发布资源，模拟消息与流式状态，不调用模型服务。

3.7.2 APK 文件 SHA-256：`e97869b06825330b2c21c5bca09d5930894427fe9987370d3bc98007f6c259f1`。

这些结果不代表所有设备和全部功能均经过完整自动化测试。更多版本记录见 [CHANGELOG.md](CHANGELOG.md)。

## 许可证与致谢

本仓库自有改动采用 [MIT License](LICENSE)。项目基于 [deepseek-ai/chat-demo](https://github.com/deepseek-ai/chat-demo) 改造；上游和依赖组件保留各自许可证。详见 [第三方声明](THIRD_PARTY_NOTICES.md)、[`third_party/dependencies.json`](third_party/dependencies.json) 和 `third_party/licenses/`。

商标、项目名称和图标仅用于说明来源，不代表 DeepSeek 官方维护或认可本项目。
