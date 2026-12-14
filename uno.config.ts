import type { UserConfig } from "@unocss/core";
import { presetApplet } from "@unocss-applet/preset-applet";
import { presetRemRpx } from "@unocss-applet/preset-rem-rpx";


/**
 * Create UnoCSS config
 */
export function createConfig() {
  return {
    content: {
      pipeline: {
        // Vue 原文件已包含完整模板；子模块 ID 带查询参数，不是真实磁盘路径。
        exclude: [/node_modules/, /\.vue\?/],
      },
    },
    presets: [
      presetApplet(),
      presetRemRpx({
        baseFontSize: 4, //默认为16
        screenWidth: 375,
        mode: "rem2rpx",
      }),
    ],
    shortcuts: {}, //分组样式
    rules: [
      //自定义样式
      [
        "inline-icon",
        {
          "vertical-align": "-0.125em",
        },
      ],
      [
        "icon16",
        {
          "font-size": "16px",
          "line-height": "1em",
        },
      ],
      [
        "icon24",
        {
          "font-size": "24px",
          "line-height": "1em",
        },
      ],
      [
        "icon56",
        {
          "font-size": "56px",
          "line-height": "1em",
        },
      ],
    ],
  } satisfies UserConfig;
}

export default createConfig();
