# Third-party notices

## 动态角色

`gradle-app/app/src/main/assets/public/bot/engine.js` 改编自项目维护者提供的 [blessonism/grok-icon-study](https://github.com/blessonism/grok-icon-study) 的 `replica/` 素材。Grok 角色及相关标识权利归原权利人所有。上游说明限定学习用途，禁止未经授权的分发和商用。项目维护者表示已单独取得作者许可；本仓库的 MIT 许可不覆盖这些第三方素材，也不向下游转授相关权利。

## 其他依赖

本项目 README 记录其基于 [deepseek-ai/chat-demo](https://github.com/deepseek-ai/chat-demo) 改造。上游 MIT 文本于 2026-12-15 从 https://raw.githubusercontent.com/deepseek-ai/chat-demo/main/LICENSE 获取，保存在 `third_party/chat-demo-LICENSE`。

参考工程使用 React、React DOM、Zustand、react-markdown、remark/rehype、KaTeX、highlight.js、PDF.js、Mammoth、fflate、SheetJS/xlsx、thinking-orbs 等组件；具体本地依赖版本与声明见 `third_party/dependencies.json`，构建依赖锁定信息见 `reference/react-source/package-lock.json`。

`third_party/licenses/` 按原依赖相对路径保留从参考工程本地 node_modules 收集的 LICENSE、LICENCE、NOTICE、COPYING 文件，以及 PDF.js、Playwright 和 KaTeX 字体/附属资源的额外许可。依赖清单反映整理时的参考源码安装环境，并非对发布 bundle 的逐模块精确归属证明；发布版中保留的许可证头也属于原始声明，不能删除。

第三方库不因根目录 MIT 文件而改变许可。重新升级、裁剪或打包依赖时，应同步保留其许可和 NOTICE。引用的商标、名称、图标不表示官方授权或背书。
