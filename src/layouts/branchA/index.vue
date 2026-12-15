<template>
  <LayoutContainer :layoutID="layoutIDRef">
    <template #main>
      <view class="layout-route-content widget-interactive">
        <router-view />
      </view>
    </template>
  </LayoutContainer>
</template>

<script lang="ts" setup>
import {onMounted,ref } from 'vue';
import {LayoutContainer } from 'xframelib-taro';

const layoutIDRef = ref('branchALayout');
onMounted(() => {

});
</script>

<style lang="scss">
#branchALayout
{
  
}
</style>
