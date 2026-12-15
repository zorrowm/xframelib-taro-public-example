import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { createMemoryHistory, createRouter } from 'vue-router';

function loadModule(filename, mocks = {}) {
  const source = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const exports = {};
  runInNewContext(source, { exports, require: (name) => mocks[name] });
  return exports;
}

test('主菜单显示底栏，详情和预约子页面隐藏，返回时按目标视图恢复', async () => {
  const state = {
    layoutBottomHeight: 80,
    setNavigationTitle() {},
    showLayoutBottom(visible) { this.layoutBottomHeight = visible ? 80 : 0; },
  };
  const { default: router, initRouter } = loadModule('src/boot/initRouter.ts', {
    'src/stores': { appStore: () => state },
    'vue-router': { createRouter, createMemoryHistory },
    'xframelib-taro': { Global: { Message: { warn() {} } }, PathTourist: { routeHistoryStack: [] } },
  });
  initRouter({ use() {} });
  for (const name of ['home', 'exhibit', 'relics', 'user', 'book-visit', 'visit-list', 'detailShow']) {
    router.addRoute({ path: '/' + name, name, component: {} });
  }
  for (const name of ['home', 'exhibit', 'relics', 'user']) {
    await router.push({ name });
    assert.equal(state.layoutBottomHeight, 80);
  }
  await router.push({ name: 'home' });
  await router.push({ name: 'book-visit' });
  assert.equal(state.layoutBottomHeight, 0);
  await router.push({ name: 'visit-list' });
  assert.equal(state.layoutBottomHeight, 0);
  const back = () => new Promise((resolve) => {
    const off = router.afterEach(() => { off(); resolve(); });
    router.back();
  });
  await back();
  assert.equal(router.currentRoute.value.name, 'book-visit');
  assert.equal(state.layoutBottomHeight, 0);
  await back();
  assert.equal(router.currentRoute.value.name, 'home');
  assert.equal(state.layoutBottomHeight, 80);
  await router.push({ name: 'detailShow' });
  assert.equal(state.layoutBottomHeight, 0);
});

test('配置收集可重复执行，按顺序排列且不清空原始模块', () => {
  const { globFilterObjects, recursiveRoutes, getRouteURL } = loadModule('src/utils/configModules.ts');
  const items = [{ index: 2 }, { index: 1 }];
  const context = Object.assign(() => ({ default: items }), { keys: () => ['./items.ts'] });
  assert.deepEqual(globFilterObjects(context, true).map((item) => item.index), [1, 2]);
  assert.equal(globFilterObjects(context).length, 2);
  assert.equal(items[0].index, 2);
  const routes = [{ path: 'other', meta: { index: 2 } }, { path: 'home', meta: { index: 1 } }];
  const routeContext = Object.assign(() => ({ default: routes }), { keys: () => ['./routes.ts'] });
  assert.equal(recursiveRoutes(routeContext)[0].path, 'home');
  assert.equal(routes.length, 2);
  assert.equal(getRouteURL('home', '/default'), '/default/home');
  assert.equal(getRouteURL('/default/home', '/default'), '/default/home');
});

test('直接使用本地库的 PathTourist 初始化路由并恢复离开前的视图', async () => {
  const router = createRouter({ history: createMemoryHistory(), routes: [] });
  const Global = { Router: router, Message: { info() {}, warn() {} } };
  const redirects = [];
  const { default: PathTourist } = loadModule('node_modules/xframelib-taro/dist/core/PathTourist.js', {
    './Global.js': { Global },
    '../utils/IsTool.js': {
      isArray: Array.isArray,
      isFunction: (value) => typeof value === 'function',
      isString: (value) => typeof value === 'string',
    },
    '@tarojs/taro': { redirectTo: (options) => { redirects.push(options.url); } },
  });
  router.afterEach((to, _from, failure) => {
    if (!failure && typeof to.name === 'string' && PathTourist.routeHistoryStack.at(-1) !== to.name) {
      PathTourist.routeHistoryStack.push(to.name);
    }
  });
  const routes = [{ path: '/home', name: 'home', component: {} }, { path: '/detail', name: 'detail', component: {} }];
  PathTourist.initRoutes(routes, '/home');
  await router.isReady();
  await PathTourist.toView('detail');
  assert.equal(router.currentRoute.value.path, '/detail');
  PathTourist.toLogin();
  assert.equal(redirects.at(-1), PathTourist.PageLoginURL);
  assert.equal(PathTourist.LastViewPath, 'detail');
  await new Promise((resolve) => {
    const off = router.afterEach((to) => {
      if (to.name === 'detail') { off(); resolve(); }
    });
    PathTourist.CurrentPageURL = '/wxpack/pages/index';
    PathTourist.initRoutes(routes, '/home');
  });
  assert.equal(router.currentRoute.value.path, '/detail');
  assert.equal(PathTourist.LastViewPath, '');
  PathTourist.toHome();
  assert.equal(redirects.at(-1), PathTourist.PageHomeURL);
  assert.equal(PathTourist.routeHistoryStack.length, 0);
});
