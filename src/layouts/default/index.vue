<script setup lang="ts">
import { computed } from 'vue';
import { Global, LayoutContainer } from 'xframelib-taro';
import TopNaviBar from '@/components/TopNaviBar.vue';
import { appStore } from '@/stores';

const appState = appStore();
const layoutStyle = computed(() => ({ '--layout-bottom-height': appState.layoutBottomHeight + 'px' }));

function loadedHandler(evt: { layoutManager: typeof Global.LayoutManager }) {
  Global.LayoutManager = evt.layoutManager;
}
</script>

<template>
  <LayoutContainer layoutID="defaultLayout" :layoutStyle="layoutStyle" @containerLoaded="loadedHandler">
    <template #main>
      <view class="layout-route-content widget-interactive">
        <router-view />
      </view>
    </template>
    <template #top>
      <TopNaviBar />
    </template>
  </LayoutContainer>
</template>

<style lang="scss">
#defaultLayout > .bottomContainer {
  overflow: hidden;
}
</style>
