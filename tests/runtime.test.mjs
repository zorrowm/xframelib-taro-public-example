import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { compileScript, parse } from '@vue/compiler-sfc';
import { createPinia, setActivePinia } from 'pinia';
import ts from 'typescript';
import * as vue from 'vue';

const require = createRequire(import.meta.url);

function loadModule(source, filename, mocks, globals = {}) {
  const output = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  const exports = {};
  runInNewContext(output, {
    exports,
    require: (name) => Object.hasOwn(mocks, name) ? mocks[name] : require(name),
    console,
    ...globals,
  }, { filename });
  return exports;
}

test('原生图标生成本地 SVG 图片，支持显式颜色并保留彩色图标', () => {
  const definitions = JSON.parse(readFileSync('src/assets/icons/app-icons.json', 'utf8'));
  const filename = 'src/utils/iconSource.ts';
  const { getIconSource } = loadModule(readFileSync(filename, 'utf8'), filename, {
    '@tarojs/taro': { arrayBufferToBase64: (buffer) => Buffer.from(buffer).toString('base64') },
    '@/assets/icons/app-icons.json': definitions,
  });
  const decode = (source) => {
    assert.ok(source.startsWith('data:image/svg+xml;base64,'));
    return Buffer.from(source.split(',')[1], 'base64').toString('utf8');
  };
  const left = decode(getIconSource('ep:arrow-left-bold', '#fff'));
  const right = decode(getIconSource('ep:arrow-right-bold', '#111'));
  assert.ok(left.includes('fill="#fff"'));
  assert.ok(right.includes('fill="#111"'));
  assert.notEqual(left, right);
  assert.ok(left.includes('viewBox="0 0 1024 1024"'));
  assert.equal(left.includes('currentColor'), false);
  assert.equal(left.includes('mask-image'), false);
  assert.ok(decode(getIconSource('fxemoji:beating-heart')).includes('<path'));
  assert.equal(getIconSource('unknown:icon'), undefined);
  assert.equal(getIconSource('toString'), undefined);
  for (const name of Object.keys(definitions)) assert.ok(decode(getIconSource(name)).endsWith('</svg>'));
});

test('图标组件的颜色、名称和尺寸变化能更新图片，模板使用原生 image', () => {
  const filename = 'src/components/AppIcon.vue';
  const { descriptor } = parse(readFileSync(filename, 'utf8'), { filename });
  const script = compileScript(descriptor, { id: 'app-icon-test' }).content;
  const component = loadModule(script, filename, {
    vue,
    '@/utils/iconSource': { getIconSource: (name, color) => `${name}/${color}` },
  }).default;
  const props = vue.reactive({ icon: 'ep:arrow-left-bold', color: '#111', size: 25 });
  const events = [];
  const state = component.setup(props, { expose() {}, emit: (...args) => events.push(args) });
  assert.equal(state.source.value, 'ep:arrow-left-bold/#111');
  assert.equal(state.iconStyle.value.width, '25px');
  props.icon = 'ep:arrow-right-bold';
  props.color = '#fff';
  props.size = 30;
  assert.equal(state.source.value, 'ep:arrow-right-bold/#fff');
  assert.equal(state.iconStyle.value.height, '30px');
  const tap = { type: 'tap' };
  state.handleTap(tap);
  assert.deepEqual(events, [['click', tap]]);
  assert.ok(descriptor.template.content.includes('<image'));
  assert.equal(descriptor.styles.some((style) => style.content.includes('mask')), false);
});

test('UnoCSS 保留 Vue 原文件扫描，过滤不能从磁盘读取的虚拟子模块', () => {
  const filename = 'uno.config.ts';
  const { default: config } = loadModule(readFileSync(filename, 'utf8'), filename, {
    '@unocss-applet/preset-applet': { presetApplet: () => ({ name: 'applet' }) },
    '@unocss-applet/preset-rem-rpx': { presetRemRpx: () => ({ name: 'rem-rpx' }) },
  });
  const excluded = (id) => config.content.pipeline.exclude.some((pattern) => pattern.test(id));
  assert.equal(excluded('D:/project/src/wxpack/pages/index.vue'), false);
  assert.equal(excluded('D:/project/src/wxpack/pages/index.vue?vue&type=script&lang=ts&setup=true'), true);
  assert.equal(excluded('D:/project/src/components/StartupGuide.vue?vue&type=template'), true);
  assert.equal(excluded('D:/project/node_modules/some-component/index.vue'), true);
});

test('旧配置缓存补齐新默认值，底栏显隐跟随实际高度，Store 实例互不污染', () => {
  const filename = 'src/stores/modules/appStore.ts';
  const defaults = loadModule(readFileSync('src/settings/projectSetting.ts', 'utf8'), 'projectSetting.ts', {}).default;
  let cached = { navigationBarTitle: '缓存标题', loadingGuide: false };
  class Storage {
    get() { return cached; }
    set(_key, value) { cached = { ...value }; }
    remove() { cached = undefined; }
  }
  const { appStore } = loadModule(readFileSync(filename, 'utf8'), filename, {
    'src/settings/projectSetting': { default: defaults, __esModule: true },
    'xframelib-taro': { Storage, Global: { Config: { SiteTitle: '测试博物馆' } } },
  });
  setActivePinia(createPinia());
  const first = appStore();
  assert.equal(first.navigationBarTitle, '缓存标题');
  assert.equal(first.layoutBottomHeight, defaults.layoutBottomHeight);
  assert.equal(first.showNavigationBarHome, defaults.showNavigationBarHome);
  assert.equal(first.loadingGuide, true, '上一次跳过视频的缓存不能影响新启动');
  first.setProjectConfig({ loadingGuide: false });
  assert.equal(first.loadingGuide, false);
  assert.equal(Object.hasOwn(cached, 'loadingGuide'), false, '启动状态不写入持久缓存');
  first.showLayoutBottom(false);
  assert.equal(first.isBottomVisible, false);
  first.showLayoutBottom(true);
  assert.equal(first.isBottomVisible, true);
  first.setNavigationTitle();
  assert.equal(first.navigationBarTitle, '测试博物馆');
  first.clear();
  first.showLayoutBottom(false);
  setActivePinia(createPinia());
  const second = appStore();
  assert.equal(second.layoutBottomHeight, defaults.layoutBottomHeight);
  assert.equal(second.isBottomVisible, true);
  assert.equal(second.loadingGuide, true);
});

function createStartupGuide() {
  const filename = 'src/components/StartupGuide.vue';
  const { descriptor } = parse(readFileSync(filename, 'utf8'), { filename });
  const source = compileScript(descriptor, { id: 'startup-guide-test' }).content;
  const timers = new Map();
  const events = [];
  let mount;
  let unmount;
  let timerId = 0;
  const component = loadModule(source, filename, {
    vue: { ...vue, onMounted: (fn) => { mount = fn; }, onUnmounted: (fn) => { unmount = fn; } },
  }, {
    setTimeout(callback, delay) {
      timers.set(++timerId, { callback, delay });
      return timerId;
    },
    clearTimeout(id) { timers.delete(id); },
  }).default;
  const state = component.setup({ src: 'guide.mp4' }, { expose() {}, emit: (event) => events.push(event) });
  return { state, timers, events, mount, unmount };
}

test('启动视频开始播放后清理加载超时，缓冲卡住时退出，完成事件只发送一次', () => {
  const { state, timers, events, mount, unmount } = createStartupGuide();
  mount();
  assert.equal(state.loading.value, true);
  assert.equal(timers.size, 1);
  assert.equal([...timers.values()][0].delay, 15_000);
  state.onPlay();
  assert.equal(state.loading.value, false);
  assert.equal(timers.size, 0);
  state.waitForPlayback();
  assert.equal(state.loading.value, true);
  const timer = [...timers.values()][0];
  state.waitForPlayback();
  assert.equal([...timers.values()][0], timer, '重复 waiting 事件不能无限延长超时');
  timer.callback();
  assert.deepEqual(events, ['complete']);
  assert.equal(timers.size, 0);
  state.finish();
  state.waitForPlayback();
  assert.deepEqual(events, ['complete']);
  assert.equal(timers.size, 0);
  unmount();
});

test('启动视频跳过或加载失败时立即退出，卸载不会留下计时器', () => {
  const skipped = createStartupGuide();
  skipped.mount();
  skipped.state.finish();
  assert.deepEqual(skipped.events, ['complete']);
  assert.equal(skipped.timers.size, 0);
  skipped.unmount();

  const removed = createStartupGuide();
  removed.mount();
  removed.unmount();
  assert.equal(removed.timers.size, 0);
  assert.deepEqual(removed.events, []);
});

test('弹窗支持模块与组件两种返回值，缓存释放交由 Vue 卸载实例', async () => {
  const filename = 'src/components/ModalContainer/index.ts';
  let loadCount = 0;
  const component = { name: 'TestModal', unmounted() { assert.fail('不应手动调用组件定义上的生命周期'); } };
  const modules = [
    { id: 'module', component: async () => { loadCount++; return { default: component }; } },
    { id: 'component', component: async () => component },
  ];
  const warnings = [];
  const { loadModal, disposeModal } = loadModule(readFileSync(filename, 'utf8'), filename, {
    'src/settings/modalSetting': { default: modules, __esModule: true },
    'xframelib-taro': { Global: { Message: { warn: (message) => warnings.push(message) } } },
  });
  assert.equal(await loadModal('module'), component);
  assert.equal(await loadModal('module'), component);
  assert.equal(loadCount, 1);
  assert.equal(await loadModal('component'), component);
  await disposeModal('module');
  assert.equal(await loadModal('module'), component);
  assert.equal(loadCount, 2);
  assert.equal(await loadModal('missing'), undefined);
  assert.equal(warnings.length, 1);
});

test('切换音频源停止旧播放并重置进度，卸载后销毁上下文', async () => {
  const filename = 'src/components/AudioPlayer.vue';
  const { descriptor } = parse(readFileSync(filename, 'utf8'), { filename });
  const source = compileScript(descriptor, { id: 'audio-player-test' }).content;
  const handlers = {};
  let mount;
  let unmount;
  let stopCount = 0;
  let destroyCount = 0;
  const audio = { stop() { stopCount++; }, destroy() { destroyCount++; } };
  for (const event of ['Play', 'Pause', 'Stop', 'Ended', 'TimeUpdate', 'Error', 'Canplay']) {
    audio[`on${event}`] = (handler) => { handlers[event] = handler; };
    audio[`off${event}`] = () => {};
  }
  const component = loadModule(source, filename, {
    vue: { ...vue, onMounted: (fn) => { mount = fn; }, onUnmounted: (fn) => { unmount = fn; } },
    '@tarojs/taro': { createInnerAudioContext: () => audio },
  }).default;
  const props = vue.reactive({ src: 'first.mp3' });
  const scope = vue.effectScope();
  try {
    const state = scope.run(() => component.setup(props, { expose() {} }));
    mount();
    assert.equal(audio.src, 'first.mp3');
    handlers.Play();
    state.currentTime.value = 42;
    state.duration.value = 120;
    state.progress.value = 35;
    state.isDragging.value = true;
    props.src = 'second.mp3';
    await vue.nextTick();
    assert.equal(stopCount, 1);
    assert.equal(audio.src, 'second.mp3');
    assert.equal(state.isPlaying.value, false);
    assert.equal(state.currentTime.value, 0);
    assert.equal(state.duration.value, 0);
    assert.equal(state.progress.value, 0);
    assert.equal(state.isDragging.value, false);
    unmount();
    assert.equal(destroyCount, 1);
  } finally {
    scope.stop();
  }
});
