# DeepSeek Chat for Android

一个基于 OpenAI 兼容 API 的 Android 聊天客户端。配置自己的服务地址、API Key 和模型，即可在手机上进行流式对话。项目独立维护，不是 DeepSeek 官方 Android 应用，也不代表官方背书。

<p>
  <a href="https://github.com/vvvvfwww/deepseek-chat-android/releases/latest"><strong>下载最新版 APK</strong></a>
  ·
  <a href="https://github.com/vvvvfwww/deepseek-chat-android/releases/tag/v2.7.4">v2.7.4 发布说明</a>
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

1. 下载仓库内已签名的 `release/DeepSeek-Chat-3.0.2.apk`（或从 [Releases](https://github.com/vvvvfwww/deepseek-chat-android/releases/latest) 下载）并安装。当前版本为 **3.0.2**（`versionCode 302`），包名 `com.dsh.deepseekchat`，最低支持 Android 7.0（API 24），使用原发布签名，支持覆盖安装 `2.7.4` / `3.0.1`。
2. 首次打开后，在应用设置中填写你自己的 OpenAI 兼容服务地址、API Key 和模型名称。
3. 发起对话。请求会发送到你配置的模型服务；请先确认该服务可信，并遵守其服务条款。

**安全提示：** 本仓库不提供 API Key 或模型服务。不要把密钥提交到代码、截图或公开 issue；此客户端将用户主动提交的对话及附件发往所配置的服务。

## 当前版本

| 项目 | 值 |
| --- | --- |
| 发布版本 | `3.0.2`（`versionCode 302`） |
| Android 包名 | `com.dsh.deepseekchat` |
| 最低 Android 版本 | Android 7.0（API 24） |
| 历史发布标签 | [`v2.7.4`](https://github.com/vvvvfwww/deepseek-chat-android/releases/tag/v2.7.4) |

`3.0.2` 签名 APK 的证书 SHA-256（与 `2.7.4` 一致，支持覆盖升级）：

```text
a741942382aebdde34da119fc2504619e541619aff2b529eb5d60789ffd2fb11
```

## 构建 APK

从 **3.0.0** 起，项目切换为标准 **Gradle + Vite** 源码工程：

```bash
# 1. 构建前端
cd reference/react-source
npm ci
npm run build

# 2. 同步 dist 到 gradle-app/app/src/main/assets/public/
# 3. 使用 Gradle 构建 Release APK
cd ../../gradle-app
gradle assembleRelease --no-daemon
```

如需兼容旧版 `2.7.4` 快照，仍可使用原有的 Apktool 流程：

```bash
sudo apt update
sudo apt install default-jre apktool aapt2 zipalign apksigner python3
bash scripts/build-apk.sh
```

## 源码结构与版本说明

| 目录 / 文件 | 说明 |
| --- | --- |
| `gradle-app/` | **3.0.0 标准 Gradle Android 工程**（`com.dsh.deepseekchat`，`versionCode 300`，已关闭 `allowBackup`） |
| `release/DeepSeek-Chat-3.0.2.apk` | 3.0.2 已签名发布包（完整保留 2.7.4 前端优化 + 3.0.2 动效衔接，支持覆盖升级 `2.7.4`） |
| `reference/react-source/` | React 18 + TypeScript + Vite 前端源码（已统一 SSE 解析器并修复原生桥 Bug） |
| `reference/android-java/` | Java 壳参考源码 |
| `android/assets/public/` | 2.7.4 历史发布版前端资源 |
| `android/smali/` | 2.7.4 历史反编译 Smali 源码 |
| `android/res/`、`android/AndroidManifest.xml`、`android/apktool.yml` | 2.7.4 历史 Apktool 构建配置 |
| `scripts/` | APK 构建及发布快照校验脚本 |
| `third_party/` | 依赖清单、上游许可及第三方许可证/NOTICE |

## 3.0.0 主要更新

- 新增标准 Gradle Android 工程（`gradle-app/`），脱离 Apktool 反编译维护模式，前端由 `reference/react-source/` 编译生成
- 抽离统一 SSE 解析器（`src/services/sse.ts`），供浏览器 `fetch` 与 Android 原生桥接共用
- 修复原生 APK 路径下 Responses 协议无法流式输出正文、思考摘要、错误事件与截断提示的问题
- 修复 `nativeChatStream` 中 `abort` 事件监听器未清理的泄漏问题
- 修复 `api.ts` 中 `done` 变量遮蔽导致的 TypeScript 编译错误
- 简化 `settings.ts` 的 `updateProfile` 冗余逻辑，移除 `package.json` 中误放的运行期依赖 `playwright-core`
- 在 `gradle-app/app/src/main/AndroidManifest.xml` 中将 `android:allowBackup` 设为 `false`，防止敏感配置随系统备份导出
- 构建并使用原发布签名生成 `release/DeepSeek-Chat-3.0.0.apk`（`versionCode 300`，支持无缝覆盖 `2.7.4`）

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

`npm run build` 仅构建参考工程，不是 2.7.4 的完整替代版本。

## 修复与测试

2.7.4 包含启动回调兜底、启动动画防重复揭幕等修复；“回到底部”按钮位于输入卡片上方偏右。已验证发布 APK 的版本信息、原签名、文件完整性和前端资源一致性，并完成用户手动安装确认。浏览器回归覆盖启动动画幂等、Canvas 不可用、文件卡识别和角色空帧处理。

这些结果不代表所有设备和全部功能均经过完整自动化测试。更多版本记录见 [CHANGELOG.md](CHANGELOG.md)。

## 许可证与致谢

本仓库自有改动采用 [MIT License](LICENSE)。项目基于 [deepseek-ai/chat-demo](https://github.com/deepseek-ai/chat-demo) 改造；上游和依赖组件保留各自许可证。详见 [第三方声明](THIRD_PARTY_NOTICES.md)、[`third_party/dependencies.json`](third_party/dependencies.json) 和 `third_party/licenses/`。

商标、项目名称和图标仅用于说明来源，不代表 DeepSeek 官方维护或认可本项目。
