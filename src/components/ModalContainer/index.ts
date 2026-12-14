import modalsConfigArray from 'src/settings/modalSetting';
import type { Component } from 'vue';
import { Global } from 'xframelib-taro';
//容器
const modalMap: Map<string, Component> = new Map();
/**
 * 加载对话框模块
 * @param modalID Modal模块ID
 * @returns
 */
async function loadModal(modalID: string) {
  if (modalMap.has(modalID)) {
    return modalMap.get(modalID);
  }
  const modalTarget = modalsConfigArray.find((p) => p.id === modalID);
  if (modalTarget) {
    const modalObj = await modalTarget.component().catch(() => {
      Global.Message.warn('加载Modal模块失败：' + modalTarget.id);
    });
    if (modalObj) {
      const component = ('default' in modalObj ? modalObj.default : modalObj) as Component;
      modalMap.set(modalID, component);
      return component;
    } else return undefined;
  } else {
    Global.Message.warn(`Modal模块不存在：${modalID}`);
    return undefined;
  }
}
/**
 * 释放路由
 * @param modalVuePath
 */
async function disposeModal(modalID: string) {
  if (modalMap.has(modalID)) {
    modalMap.delete(modalID);
    // 缓存保存的是组件定义，实例的卸载由 Vue 的组件生命周期负责。
  }
}

export { disposeModal, loadModal };
