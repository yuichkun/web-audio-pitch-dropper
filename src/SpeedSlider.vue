<script setup lang="ts">
const model = defineModel<number>()

function handleInput(event: Event) {
  const input = event.target as HTMLInputElement
  model.value = Number(input.value)
}

</script>
<template>
  <input min="-2" max="2" step="0.001" type="range" @input="handleInput">
</template>