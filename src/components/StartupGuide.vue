<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

defineProps<{ src: string }>();
const emit = defineEmits<{ complete: [] }>();
const loading = ref(true);
let waitTimer: ReturnType<typeof setTimeout> | undefined;
let completed = false;

function clearWaitTimer() {
  if (waitTimer !== undefined) {
    clearTimeout(waitTimer);
    waitTimer = undefined;
  }
}

function finish() {
  if (completed) return;
  completed = true;
  clearWaitTimer();
  emit('complete');
}

function waitForPlayback() {
  if (completed) return;
  loading.value = true;
  if (waitTimer !== undefined) return;
  // 网络失败或自动播放被阻止时，不能一直遮挡首页。
  waitTimer = setTimeout(finish, 15_000);
}

function onPlay() {
  loading.value = false;
  clearWaitTimer();
}

onMounted(waitForPlayback);
onUnmounted(clearWaitTimer);
</script>

<template>
  <view class="startup-guide" @touchmove.stop.prevent>
    <video
      class="startup-guide__video"
      :src="src"
      autoplay
      muted
      :loop="false"
      :controls="false"
      :show-center-play-btn="false"
      :show-play-btn="false"
      :enable-progress-gesture="false"
      object-fit="cover"
      @play="onPlay"
      @timeupdate="onPlay"
      @waiting="waitForPlayback"
      @ended="finish"
      @error="finish"
    />
    <cover-view v-if="loading" class="startup-guide__loading">视频加载中…</cover-view>
    <cover-view class="startup-guide__skip" @tap.stop="finish">跳过</cover-view>
  </view>
</template>

<style lang="scss">
.startup-guide {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1000;
  background: #000;
  pointer-events: auto;

  &__video {
    width: 100%;
    height: 100%;
  }

  &__loading {
    position: absolute;
    top: 50%;
    left: 0;
    width: 100%;
    color: #fff;
    font-size: 28px;
    text-align: center;
  }

  &__skip {
    position: absolute;
    top: calc(var(--status-bar-height, 0px) + 160px);
    right: 32px;
    padding: 16px 28px;
    border: 1px solid #fff;
    border-radius: 40px;
    background: rgba(0, 0, 0, 0.45);
    color: #fff;
    font-size: 28px;
  }
}
</style>
