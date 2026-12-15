import type { Component } from 'vue';

// 基础库 0.3 不再提供宿主菜单、权限和对话框注册类型。
export enum MenuItemEnum {
  Widget = 0,
  Route = 1,
  URL = 2,
  Action = 3,
}

export interface IWidgetMenu {
  name: string;
  index?: number;
  icon?: string;
  img?: string;
  imgActive?: string;
  path?: string;
  type?: MenuItemEnum;
  blank?: boolean;
  selected?: boolean;
  children?: IWidgetMenu[];
  hidden?: boolean;
  group?: string;
  unload?: boolean;
  tag?: object;
  [key: string]: any;
}

export interface IRoleFunction {
  id: string;
  name: string;
  children?: IRoleFunction[];
  selected?: boolean;
  isback?: boolean;
  isadmin?: boolean;
}

export interface IModalConfig {
  id: string;
  component: () => Promise<Component | { default: Component }>;
}
