<template>
  <i :class="['iconfont', iconName]" :style="{ fontSize: size + 'px', color: color }"></i>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  name: string
  size?: number
  color?: string
}>()

const iconName = computed(() => `icon-${props.name}`)
</script>

<style scoped>
.iconfont {
  display: inline-block;
  vertical-align: middle;
}
</style>
