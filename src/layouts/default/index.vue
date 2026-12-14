<script setup lang="ts">
import { computed } from 'vue';
import { Global, LayoutContainer } from 'xframelib-taro';
import TopNaviBar from '@/components/TopNaviBar.vue';
import { appStore } from '@/stores';

const appState = appStore();
const bottomHeight = computed(() => appState.layoutBottomHeight + 'px');

function loadedHandler(evt: { layoutManager: typeof Global.LayoutManager }) {
  Global.LayoutManager = evt.layoutManager;
}
</script>

<template>
  <LayoutContainer layoutID="defaultLayout" @containerLoaded="loadedHandler">
    <template #top>
      <TopNaviBar />
    </template>
  </LayoutContainer>
</template>

<style lang="scss">
#defaultLayout {
  --layout-bottom-height: v-bind(bottomHeight);
}
</style>
