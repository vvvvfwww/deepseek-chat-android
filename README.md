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

1. 从 [Releases](https://github.com/vvvvfwww/deepseek-chat-android/releases/latest) 下载 APK 并安装。当前版本为 **2.7.4**，包名 `com.dsh.deepseekchat`，最低支持 Android 7.0（API 24）。
2. 首次打开后，在应用设置中填写你自己的 OpenAI 兼容服务地址、API Key 和模型名称。
3. 发起对话。请求会发送到你配置的模型服务；请先确认该服务可信，并遵守其服务条款。

**安全提示：** 本仓库不提供 API Key 或模型服务。不要把密钥提交到代码、截图或公开 issue；此客户端将用户主动提交的对话及附件发往所配置的服务。

## 当前版本

| 项目 | 值 |
| --- | --- |
| 发布版本 | `2.7.4`（`versionCode 274`） |
| Android 包名 | `com.dsh.deepseekchat` |
| 最低 Android 版本 | Android 7.0（API 24） |
| 发布标签 | [`v2.7.4`](https://github.com/vvvvfwww/deepseek-chat-android/releases/tag/v2.7.4) |

已发布 APK 的 SHA-256：

```text
18a23f78f5b6913822827f05900a233d587bbb2852385de971a3e2c442cc6887
```

## 构建 APK

当前发布版由 Apktool 工程重建。Linux 环境需安装 Java、Apktool、aapt2、zipalign 和 Python 3；如需签名，再安装 Android build-tools 中的 apksigner。

```bash
sudo apt update
sudo apt install default-jre apktool aapt2 zipalign apksigner python3
bash scripts/build-apk.sh
```

默认生成未签名 APK：`build/DeepSeek-Chat-2.7.4-aligned.apk`。签名构建使用自己的 keystore，脚本通过环境变量接收信息，不将密码写入仓库：

```bash
export APK_KEYSTORE=/absolute/path/to/your.keystore
export APK_KEY_ALIAS=your_alias
read -r -s -p 'Keystore password: ' APK_STORE_PASSWORD; echo
export APK_STORE_PASSWORD
# 若密钥密码与 keystore 密码不同，再单独设置 APK_KEY_PASSWORD。
bash scripts/build-apk.sh
```

签名产物为 `build/DeepSeek-Chat-2.7.4.apk`。原发布签名的私钥不在仓库内；使用自己的密钥签名后，不能作为原安装包的无缝升级覆盖安装。重建包的字节哈希也不会与发布包相同。

验证仓库内的发布快照：

```bash
python3 scripts/verify-release.py
apksigner verify --verbose release/DeepSeek-Chat-2.7.4.apk
```

## 源码结构与版本说明

| 目录 / 文件 | 说明 |
| --- | --- |
| `android/assets/public/` | 2.7.4 实际发布的前端资源；包含 HTML、编译后 JS/CSS 和静态资源 |
| `android/smali/` | 从发布 APK 还原的 Android 字节码源码，含本版本原生桥实现 |
| `android/res/`、`android/AndroidManifest.xml`、`android/apktool.yml` | Android 资源、清单与 Apktool 构建配置 |
| `reference/react-source/` | 找回的 React / TypeScript / Vite 参考工程 |
| `reference/android-java/` | 找回的 Java 壳参考源码 |
| `scripts/` | APK 构建及发布快照校验脚本 |
| `third_party/` | 依赖清单、上游许可及第三方许可证/NOTICE |

**源码边界：** `reference/` 并非 2.7.4 的精确可重现源码。该版本后期部分改动直接落在 HTML、编译后资源及 Smali 中，尚未全部回迁到 React/TypeScript 和 Java 工程。因此，运行参考工程的 Vite 构建不会生成完整等同于 2.7.4 的 APK；当前重建发布版 Android 包应使用 `android/` 与 Apktool。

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
