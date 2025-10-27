<script setup lang="ts">
import { Slider } from '@/components/ui/slider'
import { computed } from 'vue'

const model = defineModel<number>()

const sliderValue = computed({
  get: () => model.value !== undefined ? [model.value] : [1],
  set: (value: number[]) => {
    model.value = value[0]
  }
})
</script>

<template>
  <Slider
    v-model="sliderValue"
    :min="-2"
    :max="2"
    :step="0.001"
    class="w-full"
  />
</template>