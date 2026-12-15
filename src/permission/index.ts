import widgetConfigMap from "src/settings/widgetSetting/index";

import type { IWidgetConfig } from "xframelib-taro";
import { Global } from "xframelib-taro";

let functionList;

/**
 * 获取用户最大角色等级
 * @returns
 */
export function getDefaultMaxRoleLevel(): number {
  return 2;
}
/**
 * 清除权限
 */
export function clearRight() {
  functionList = undefined;
}
/**
 * 判断是否有权限
 * @param funcID 功能标识
 * @returns
 */
export function hasFunction(funcID: string): boolean {
  if (isNoRightVerify()) return true;
  // if (!functionList) functionList = getFunctions(functionSettings, getDefaultMaxRoleLevel());
  if (!functionList || functionList.length === 0) return false;
  return functionList.findIndex((item) => item.id === funcID) >= 0;
}

/**
 * 不对权限验证，只验证用户
 */
export function isNoRightVerify() {
  const ui = Global.Config.UI as { IsNoLogin?: boolean; OnlyUserVerify?: boolean } | undefined;
  return Boolean(ui?.IsNoLogin || ui?.OnlyUserVerify);
}

/**
 * 获取授权的Widget组件列表
 * @returns
 */
export function getRightWidgetConfig():
  | Map<string, IWidgetConfig[]>
  | undefined {
  const result = widgetConfigMap;
  Global.RightWidgetConfigMap = result;
  return result;
}
