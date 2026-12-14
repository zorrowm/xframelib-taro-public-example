# 本地图标

`app-icons.json` 仅包含本项目实际使用的 19 个 SVG 定义，通过 Iconify API 获取。运行时直接使用本地 SVG 定义生成原生图片，无在线图标请求。

来源与许可证：

| 前缀 | 原图标库 | 许可证 |
| --- | --- | --- |
| `ep` | [Element Plus / Element Plus](https://github.com/element-plus/element-plus-icons) | [MIT](https://github.com/element-plus/element-plus-icons/blob/main/LICENSE) |
| `ant-design` | [Ant Design / Ant Group](https://github.com/ant-design/ant-design-icons) | [MIT](https://github.com/ant-design/ant-design-icons/blob/master/LICENSE) |
| `ic` | [Material Design Icons / Google](https://github.com/google/material-design-icons) | [Apache 2.0](https://github.com/google/material-design-icons/blob/master/LICENSE) |
| `fxemoji` | [Firefox OS Emoji / Mozilla](https://github.com/mozilla/fxemoji) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

图标名与原库保持一致，渲染时将 `currentColor` 替换为组件的 `color` 属性；具有固定填色的彩色图标保留原色。
