import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';

const outputRoot = path.resolve('dist');
const config = JSON.parse(readFileSync(path.join(outputRoot, 'app.json'), 'utf8'));
const pages = [
  ...config.pages,
  ...(config.subPackages ?? []).flatMap((pack) => pack.pages.map((page) => `${pack.root}/${page}`)),
];

// 加载真实产物，仅模拟模块初始化需要的微信 API，不访问网络或本机缓存。
function createMiniProgram() {
  const loaded = new Map();
  const registrations = { app: undefined, pages: [] };
  const wx = {
    webpackJsonp: [],
    getSystemInfoSync: () => ({ platform: 'devtools', system: 'Windows', SDKVersion: '3.17.6' }),
    getWindowInfo: () => ({ pixelRatio: 1, windowWidth: 390, windowHeight: 844, statusBarHeight: 44 }),
    getDeviceInfo: () => ({ platform: 'devtools' }),
    getAppBaseInfo: () => ({ SDKVersion: '3.17.6', version: '8.0' }),
    getLaunchOptionsSync: () => ({ path: pages[0], query: {}, scene: 1001 }),
    getEnterOptionsSync: () => ({ path: pages[0], query: {}, scene: 1001 }),
    getStorageSync: () => '',
    setStorageSync() {},
    removeStorageSync() {},
    canIUse: () => true,
  };
  const context = createContext({
    wx: new Proxy(wx, { get: (target, name) => name in target ? target[name] : () => undefined }),
    console,
    App(app) { registrations.app = app; },
    Page(page) { registrations.pages.push(page); },
    Component() {},
    Behavior: (behavior) => behavior,
    getApp: () => registrations.app,
    getCurrentPages: () => [],
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    URL,
    URLSearchParams,
    TextEncoder,
    TextDecoder,
    performance: { now: () => 0 },
  });

  function load(file) {
    const filename = path.resolve(file);
    assert.ok(filename.startsWith(`${outputRoot}${path.sep}`), '只能加载当前小程序产物');
    if (loaded.has(filename)) return loaded.get(filename).exports;
    const module = { exports: {} };
    loaded.set(filename, module);
    const source = readFileSync(filename, 'utf8');
    const evaluate = runInContext(`(function(require, module, exports) {\n${source}\n})`, context, { filename });
    evaluate((request) => {
      assert.ok(request.startsWith('.'), `产物中不应出现外部 require: ${request}`);
      const resolved = path.resolve(path.dirname(filename), request);
      return load(path.extname(resolved) ? resolved : `${resolved}.js`);
    }, module, module.exports);
    return module.exports;
  }

  function observeRuntime() {
    wx.webpackJsonp.push([['startup-test-observer'], {}, (runtime) => {
      runtime.m = new Proxy(runtime.m, {
        get(target, id) {
          assert.ok(Object.hasOwn(target, id), `Webpack 模块 ${String(id)} 未加载，请检查公共分包与缓存`);
          return target[id];
        },
      });
    }]);
  }

  return { load, observeRuntime, registrations };
}

for (const page of pages) {
  test(`微信产物可独立加载并注册页面：${page}`, () => {
    const { load, observeRuntime, registrations } = createMiniProgram();
    load(path.join(outputRoot, 'app.js'));
    assert.ok(registrations.app, '应用入口应注册 App');
    observeRuntime();
    load(path.join(outputRoot, `${page}.js`));
    assert.equal(registrations.pages.length, 1);
    assert.equal(typeof registrations.pages[0].onLoad, 'function');
  });
}
