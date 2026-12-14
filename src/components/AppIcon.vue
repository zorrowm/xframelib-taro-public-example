<script setup lang="ts">
import { computed } from 'vue';
import { getIconSource } from '@/utils/iconSource';

const props = withDefaults(defineProps<{
  icon: string;
  size?: number | string;
  color?: string;
  className?: string;
  width?: number | string;
  height?: number | string;
}>(), {
  size: 16,
  color: '#111',
  className: '',
});
const emit = defineEmits<{ click: [event: unknown] }>();

function handleTap(event: unknown) {
  emit('click', event);
}

const source = computed(() => getIconSource(props.icon, props.color));
const dimension = (value: number | string) => /^\d+(\.\d+)?$/.test(String(value)) ? `${value}px` : String(value);
const iconStyle = computed(() => ({
  width: dimension(props.width ?? props.size),
  height: dimension(props.height ?? props.size),
}));
</script>

<template>
  <view v-if="source" :style="iconStyle" :class="['app-icon', className]" @tap="handleTap">
    <image class="app-icon__image" :src="source" mode="aspectFit" />
  </view>
</template>

<style lang="scss">
.app-icon {
  display: inline-block;
  flex-shrink: 0;
  vertical-align: middle;

  &__image {
    width: 100%;
    height: 100%;
  }
}
</style>
