# DeepSeek Chat for Android

一个基于 OpenAI 兼容 API 的 Android 聊天客户端。配置自己的服务地址、API Key 和模型，即可在手机上进行流式对话。项目独立维护，不是 DeepSeek 官方 Android 应用，也不代表官方背书。

<p>
  <a href="https://github.com/vvvvfwww/deepseek-chat-android/raw/refs/heads/main/release/DeepSeek-Chat-3.0.2.apk"><strong>下载 3.0.2 APK</strong></a>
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

1. 下载仓库内已签名的 [`release/DeepSeek-Chat-3.0.2.apk`](release/DeepSeek-Chat-3.0.2.apk)，或从 [Releases](https://github.com/vvvvfwww/deepseek-chat-android/releases/latest) 下载。当前版本为 **3.0.2**（`versionCode 302`），包名 `com.dsh.deepseekchat`，最低支持 Android 7.0（API 24），使用原发布签名，支持覆盖安装 `2.7.4` / `3.0.1`。
2. 首次打开后，在应用设置中填写你自己的 OpenAI 兼容服务地址、API Key 和模型名称。
3. 发起对话。请求会发送到你配置的模型服务；请先确认该服务可信，并遵守其服务条款。

**安全提示：** 本仓库不提供 API Key 或模型服务。不要把密钥提交到代码、截图或公开 issue；此客户端将用户主动提交的对话及附件发往所配置的服务。

## 当前版本

| 项目 | 值 |
| --- | --- |
| 发布版本 | `3.0.2`（`versionCode 302`） |
| Android 包名 | `com.dsh.deepseekchat` |
| 最低 Android 版本 | Android 7.0（API 24） |
| 当前分支 | `main` |
| 历史发布标签 | [`v2.7.4`](https://github.com/vvvvfwww/deepseek-chat-android/releases/tag/v2.7.4) |

`3.0.2` 签名 APK 的证书 SHA-256（与 `2.7.4` 一致，支持覆盖升级）：

```text
a741942382aebdde34da119fc2504619e541619aff2b529eb5d60789ffd2fb11
```

## 构建 APK

当前 `3.0.2` 发布包使用标准 **Gradle Android 工程**构建，发布版前端资源以 `2.7.4` 实际发布资源为基线，并叠加 `3.0.2` 动效衔接优化。

### 前端参考工程

```bash
# 从仓库根目录执行
cd reference/react-source
npm ci
npm run build
cd ../..
```

`npm run build` 只生成参考前端的 `dist/`，不会自动覆盖发布资源。若明确要用参考工程替换 APK 内的前端，需要自行同步：

```bash
# PowerShell
Copy-Item -Recurse -Force reference/react-source/dist/* gradle-app/app/src/main/assets/public/

# Linux/macOS
cp -R reference/react-source/dist/. gradle-app/app/src/main/assets/public/
```

### Gradle 构建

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
bash scripts/build-apk.sh
```

## 源码结构与版本说明

| 目录 / 文件 | 说明 |
| --- | --- |
| `gradle-app/` | **3.0.2 标准 Gradle Android 工程**（`com.dsh.deepseekchat`，`versionCode 302`，`allowBackup=false`） |
| `release/DeepSeek-Chat-3.0.2.apk` | 3.0.2 已签名发布包，保留 2.7.4 发布资源并加入动效衔接优化 |
| `reference/react-source/` | React 18 + TypeScript + Vite 参考工程；包含协议层修复和可独立构建的前端源码 |
| `reference/android-java/` | Java WebView 壳参考源码 |
| `android/assets/public/` | 2.7.4 实际发布版前端资源快照，作为 3.0.2 发布前端的基线 |
| `android/smali/` | 2.7.4 发布 APK 反编译得到的 Smali 快照 |
| `android/res/`、`android/AndroidManifest.xml`、`android/apktool.yml` | 2.7.4 历史 Apktool 构建配置 |
| `scripts/` | APK 构建及发布快照校验脚本 |
| `third_party/` | 依赖清单、上游许可及第三方许可证/NOTICE |

## 3.0.x 工程更新

- `3.0.0`：建立标准 Gradle Android 工程，并在参考 React 源码中统一 SSE 解析器、修复原生桥接路径的协议处理与监听器清理问题。
- `3.0.1`：将 `2.7.4` 实际发布的 HTML、KaTeX、Markdown、PDF/XLSX 等前端资源恢复到 Gradle 工程，避免发布包丢失既有优化。
- `3.0.2`：在完整 `2.7.4` 发布资源基线上加入启动幕、画布、消息项和分支面板的衔接动效优化；统一缓动曲线，并尊重 `prefers-reduced-motion`。

**发布资产边界：** `3.0.2` APK 的前端资源以 `android/assets/public/` 的 `2.7.4` 发布快照为基线；`reference/react-source/` 是可维护的参考源码，不代表每次 `npm run build` 都能直接生成与发布 APK 字节等价的前端包。修改参考源码后必须显式同步 `dist/`，再重新构建 APK 并做真机回归。

## 网页预览与参考前端

预览实际发布版前端资源：

```bash
python3 -m http.server 8080 --directory android/assets/public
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

`3.0.2` 保留 `2.7.4` 的启动回调兜底、启动动画防重复揭幕、数学渲染、文件卡识别、角色空帧和分支工具栏修复，并新增启动幕到首页、消息项和分支面板的动效衔接调整。已验证 `3.0.2` 的包名、`versionCode 302`、原签名、APK 完整性和前端资源存在性；`npm run build` 与 Gradle Release 构建均已通过。

这些结果不代表所有设备和全部功能均经过完整自动化测试。更多版本记录见 [CHANGELOG.md](CHANGELOG.md)。

## 许可证与致谢

本仓库自有改动采用 [MIT License](LICENSE)。项目基于 [deepseek-ai/chat-demo](https://github.com/deepseek-ai/chat-demo) 改造；上游和依赖组件保留各自许可证。详见 [第三方声明](THIRD_PARTY_NOTICES.md)、[`third_party/dependencies.json`](third_party/dependencies.json) 和 `third_party/licenses/`。

商标、项目名称和图标仅用于说明来源，不代表 DeepSeek 官方维护或认可本项目。
