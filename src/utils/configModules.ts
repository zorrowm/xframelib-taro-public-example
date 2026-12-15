import type { RouteRecordRaw } from 'vue-router';

// 0.3 起，业务配置和 Vue Router 配置由宿主应用收集。
export function globFilterObjects<T>(modules: __WebpackModuleApi.RequireContext, orderIndex = false): T[] {
  const items = modules.keys().flatMap((key) => (modules(key).default ?? []) as T[]);
  if (orderIndex) {
    items.sort((a, b) => Number((a as { index?: number }).index ?? 0) - Number((b as { index?: number }).index ?? 0));
  }
  return items;
}

export function recursiveRoutes(modules: __WebpackModuleApi.RequireContext): RouteRecordRaw[] {
  return globFilterObjects<RouteRecordRaw>(modules)
    .sort((a, b) => Number(a.meta?.index ?? 100) - Number(b.meta?.index ?? 100));
}

export function getRouteURL(childPath: string | undefined, parentPath = '/'): string | undefined {
  if (!childPath) return undefined;
  if (childPath.startsWith('/')) return childPath;
  return `${parentPath.replace(/\/$/, '')}/${childPath}`;
}
