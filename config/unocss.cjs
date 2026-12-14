// .cjs 不经过 Taro 的 SWC 转译，保留原生 import() 以选择 UnoCSS 的 ESM 入口。
module.exports = async () => (await import('@unocss/webpack')).default;
