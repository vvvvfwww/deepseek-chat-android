# DeepSeek Chat · Android

一个使用 OpenAI 兼容接口的 Android 聊天客户端。支持流式回复、多会话、深度思考、Markdown/公式、附件解析、文件导出和深浅主题。需要用户自行配置 API 地址、API Key 和模型；本仓库不包含可用的 API Key。

当前发布版本：**2.7.4 / versionCode 274**，包名 `com.dsh.deepseekchat`，Android 7.0（API 24）及以上。

本项目基于 [deepseek-ai/chat-demo](https://github.com/deepseek-ai/chat-demo) 改造，属于独立衍生项目，不代表官方 Android 客户端。

## 下载与安装

已签名安装包：[`release/DeepSeek-Chat-2.7.4.apk`](release/DeepSeek-Chat-2.7.4.apk)。该包与此前自用版本签名一致，已由维护者在手机上安装并确认正常。可以将其上传到 GitHub Releases，标签建议为 `v2.7.4`。

APK SHA-256：

```text
18a23f78f5b6913822827f05900a233d587bbb2852385de971a3e2c442cc6887
```

## 仓库内容与源码状态

| 路径 | 用途 |
| --- | --- |
| `android/assets/public/` | **2.7.4 实际发布的前端文件**；`index.html` 包含可直接维护的界面增强脚本，`assets/` 包含编译后的应用与第三方资源 |
| `android/smali/` | 从 2.7.4 APK 还原的 Android 字节码源码，包含本版本原生桥的实际实现 |
| `android/res/`、`android/AndroidManifest.xml`、`android/apktool.yml` | 2.7.4 的资源、清单及 Apktool 构建配置 |
| `reference/react-source/` | 找回的 React / TypeScript / Vite **参考工程**（不是 2.7.4 的精确可重现源），供阅读和后续迁移使用 |
| `reference/android-java/MainActivity.java` | 找回的 Java 壳参考源码，供阅读使用 |
| `scripts/build-apk.sh` | 从本仓库重新构建 APK，可选择使用自己的签名 |
| `scripts/verify-release.py` | 校验发布 APK、资源一致性及禁止公开的文件类型 |
| `third_party/` | 已收集的依赖许可证、上游声明和依赖清单 |

**重要的版本说明：** 2.7.4 后期部分改动直接维护在 HTML、编译后 JS 和 Smali 中，尚未全部回写到 React/TypeScript 和 Java 原始工程。`reference/` 的源码不是严格对应 2.7.4 的可重现源码；运行 Vite 构建会得到参考工程自己的版本。当前可验证重建 2.7.4 功能的入口是 `android/` + Apktool。本次整理没有把压缩后的 JS 伪称为原始 TypeScript，也没有把旧 Java 壳标成最新版。

## 构建当前 Android 版本

Linux 需要 Java、Python 3、Apktool、aapt2、zipalign；签名还需要 apksigner。已在 ARM64 Ubuntu 上用 Apktool 2.7.0 和系统 aapt2 验证重建。

```bash
apt install default-jre apktool aapt2 zipalign apksigner python3
bash scripts/build-apk.sh
```

产物为 `build/DeepSeek-Chat-2.7.4-aligned.apk`（未签名）。如有自己的 keystore：

```bash
export APK_KEYSTORE=/absolute/path/to/your.keystore
export APK_KEY_ALIAS=your_alias
read -r -s -p 'Keystore password: ' APK_STORE_PASSWORD; echo
export APK_STORE_PASSWORD
bash scripts/build-apk.sh
```

可选 `APK_KEY_PASSWORD` 指定单独的密钥密码，默认使用仓库密码。签名产物为 `build/DeepSeek-Chat-2.7.4.apk`。原发布者的签名私钥没有公开，使用自己的签名无法直接覆盖原发布 APK；可在独立设备/环境安装测试。重建 APK 不保证二进制哈希与已发布 APK 相同。

## 网页预览与参考源码

精确预览发布版前端：

```bash
python3 -m http.server 8080 --directory android/assets/public
```

打开 `http://127.0.0.1:8080/`。网页中没有 Android 原生桥；原生请求、文件保存、系统文件选择与输入法适配需要在 APK 内验证。浏览器直接调用 API 时，服务端须允许 CORS。

运行参考 React 工程（不会覆盖当前发布资源）：

```bash
cd reference/react-source
npm ci
npm run dev
# npm run build 输出此参考工程的 dist/，不是 2.7.4 的完整替代品
```

## 发布验证

```bash
python3 scripts/verify-release.py
apksigner verify --verbose release/DeepSeek-Chat-2.7.4.apk
```

2.7.4 修复启动回调未到达时启动幕不消失的兜底路径，并防止重复揭幕。回到底部按钮保留在输入卡片上方偏右。浏览器回归覆盖启动动画幂等、Canvas 不可用、文件卡识别与角色空帧处理；已完成用户手动安装确认。本次整理另行验证了 Apktool 重建。详见 [CHANGELOG.md](CHANGELOG.md)。这些检查不等同于全部功能或全部机型的完整测试。

## 隐私与贡献

设置和会话保存在本机。用户配置的模型服务会收到用户主动提交的消息和附件内容。请勿将聊天备份、API Key、服务凭据、签名私钥、个人诊断日志或设备截图提交到仓库；排除规则见 `.gitignore`。

后续贡献建议优先把 HTML/Smali 中的功能逐步迁回可维护的 React/Java 工程，并补齐原生桥与前端的版本一致性。

## 许可证

本仓库自有改动采用 [MIT License](LICENSE)。上游与第三方组件保留各自的许可证，见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 `third_party/licenses/`。名称和图标不构成官方背书。
