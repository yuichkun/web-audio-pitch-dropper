<script setup lang="ts">
import processorUrl from './PitchDropperProcessor?worker&url';

async function onStart() {
  const ctx = new AudioContext();
  await ctx.audioWorklet.addModule(processorUrl)
  const pitchDropperNode = new AudioWorkletNode(ctx, 'pitch-dropper-processor');
  pitchDropperNode.connect(ctx.destination);

}
</script>
<template>
  <button @click="onStart">start</button>
</template>

<style scoped></style>
