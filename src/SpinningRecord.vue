<script setup lang="ts">
import { computed } from 'vue'
import recordImage from './record.png'

const props = defineProps<{
  speed: number
}>()

// Calculate rotation duration based on speed
// At speed 1, it rotates at normal speed (e.g., 2 seconds per rotation)
// Speed 2 = twice as fast, Speed 0.5 = half speed, etc.
const rotationDuration = computed(() => {
  const baseSpeed = 2 // seconds for one rotation at speed 1
  if (props.speed === 0) return 'infinite'
  return `${baseSpeed / Math.abs(props.speed)}s`
})

const animationDirection = computed(() => {
  return props.speed < 0 ? 'reverse' : 'normal'
})
</script>

<template>
  <div class="flex items-center justify-center w-full">
    <img
      :src="recordImage"
      alt="Spinning record"
      class="w-48 h-48 animate-spin-smooth"
      :style="{
        animationDuration: rotationDuration,
        animationDirection: animationDirection,
        animationPlayState: speed === 0 ? 'paused' : 'running'
      }"
    />
  </div>
</template>

<style>
@keyframes spin-smooth {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-spin-smooth {
  animation: spin-smooth linear infinite;
}
</style>