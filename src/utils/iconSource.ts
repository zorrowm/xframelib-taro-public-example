import Taro from '@tarojs/taro';
import iconDefinitions from '@/assets/icons/app-icons.json';

interface IconDefinition {
  width: number;
  height: number;
  body: string;
}

const icons: Record<string, IconDefinition> = iconDefinitions;

/** 原生 image 支持 SVG data URL，不依赖小程序不支持的 CSS mask。 */
export function getIconSource(name: string, color = '#111'): string | undefined {
  const icon = Object.prototype.hasOwnProperty.call(icons, name) ? icons[name] : undefined;
  if (!icon) return undefined;

  const safeColor = color.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
  const body = icon.body.replace(/currentColor/g, safeColor);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${icon.width} ${icon.height}">${body}</svg>`;
  const bytes = Uint8Array.from(svg, (character) => character.charCodeAt(0));
  return `data:image/svg+xml;base64,${Taro.arrayBufferToBase64(bytes.buffer)}`;
}
