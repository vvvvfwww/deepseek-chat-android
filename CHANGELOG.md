# Changelog

## 3.0.2 — 2026-12-20

- 延续 3.0.1 已恢复的前端资源，在 `gradle-app/app/src/main/assets/public/` 中优化动效。
- 在启动幕、Canvas、消息项和分支面板之间统一动效曲线与时序，改善进入首页、打开/关闭面板时的衔接。
- 增加 `prefers-reduced-motion` 适配，减少对用户系统动效偏好的干扰。
- Gradle 工程版本升级为 `3.0.2`（`versionCode 302`），生成 `release/DeepSeek-Chat-3.0.2.apk`。
- 使用原发布证书签名并通过 v2/v3 校验，支持覆盖安装 `2.7.4` 和 `3.0.1`。
- 清理仓库中的 Gradle 缓存跟踪，并更新 README 的当前版本、构建边界和发布资产说明。

## 3.0.1 — 2026-12-20

- 将 `2.7.4` 实际发布的 HTML、KaTeX、Markdown、PDF/XLSX 等资源恢复到标准 Gradle 工程。
- 版本升级为 `3.0.1`（`versionCode 301`），生成原签名 APK。
- 修正首版 Gradle 包缺少发布版内联优化和静态资源的问题。

## 3.0.0 — 2026-12-20

- 新增标准 Gradle Android 工程 `gradle-app/`，包名保持为 `com.dsh.deepseekchat`。
- 在 `reference/react-source/` 中新增统一 SSE 解析器，供浏览器 `fetch` 与 Android 原生桥接路径复用。
- 修复 Responses 协议流式事件、截断提示和原生桥 `abort` 监听器清理等参考源码问题。
- 首版 Gradle 发布包仅作为工程化过渡版本，后续由 `3.0.1` 恢复完整 `2.7.4` 发布资源。

## 2.7.4 — 2026-12-15

- 修复未加数学定界符的独立裸 TeX 等式，以及 Markdown 吞掉 `\left\{` / `\right\}` 花括号转义后导致的 KaTeX 解析失败。
- 增加概率分布等式与普通英文句子回归测试，确保裸等式可渲染、混排正文不误吞。
- 启动揭幕改为一次性事务，避免延时回调或 watchdog 导致欢迎内容重复播放。
- 启动回调未到达时，8 秒 watchdog 会撤除启动幕，不再被 `reactReady` 条件拦住。
- Canvas 2D 上下文不可用时也注册 watchdog，避免永久停留在启动幕。
- 进入揭幕阶段后清理重复计时器。
- 保留输入卡片上方偏右的回到底部按钮布局。
- 验证 APK 包名、versionCode 274、原发布证书签名；用户手动安装确认正常。

## 首次公开整理

- 保存 2.7.4 实际前端资源、Smali、Android 资源和已签名 APK。
- 附带找回的 React/TypeScript 及 Java 参考源码，并明确其与发布版的差异。
- 提供无本机绝对路径、无内置签名口令的构建入口。
- 排除签名私钥、凭据、会话数据、旧基包和构建缓存。

## 数学公式渲染修复 — 2026-12-15

- 修复嵌套括号 LaTeX 被过早截断、同段公式因代码节点而漏渲染的问题。
- 增加公式浏览器回归测试，覆盖嵌套根式、分数、行内/围栏代码与普通括号文本。

## 全面审计修复 — 2026-12-15

- 修复 Excel 预览工作表名 HTML 注入（存储型 XSS）。
- 原生流解析兼容 Responses API（response.output_text.delta、completed/incomplete），支持无 [DONE] 正常结束与 finish_reason=length 截断提示。
- 原生请求统一走自动补 `/v1` 的地址；停止连接阶段生效、停止后不再自动重试；流空闲 45 秒超时；stream id 改为随机起点避免重载冲突。
- 分支树：内存为权威、按会话独立防抖、删除当前分支不再被旧快照写回；共享节点删除优先当前分支；生成中拒绝切换/新建分支；会话删除清理分支数据；补齐 toast。
- 备份导出/导入包含分支数据。
- 数学增强收紧裸括号判定，正文 (A/B)/(and/or) 不再被误渲染成公式。
- 新增 scripts/test-audit-fixes.mjs 覆盖上述回归。
