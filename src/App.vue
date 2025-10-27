<script setup lang="ts">
import processorUrl from './PitchDropperProcessor?worker&url';
import musicSrc from './music.wav?url';

async function loadAudio(ctx: AudioContext, path: string) {
  try {
    // Load an audio file
    const response = await fetch(path);
    const buffer = ctx.decodeAudioData(await response.arrayBuffer());
    return buffer
  } catch (err) {
    if (err instanceof Error) {
      console.error(`Unable to fetch the audio file. Error: ${err.message}`);
    }
    return null
  }
}

async function onStart() {
  const ctx = new AudioContext();
  await ctx.audioWorklet.addModule(processorUrl)
  const pitchDropperNode = new AudioWorkletNode(ctx, 'pitch-dropper-processor');

  const buffer = await loadAudio(ctx, musicSrc);
  if (!buffer) throw new Error("buffer could not be loaded");


  const leftChannelData = buffer.getChannelData(0)
  const rightChannelData = buffer.getChannelData(1)

  pitchDropperNode.port.postMessage({
    leftBuffer: leftChannelData.buffer,
    rightBuffer: rightChannelData.buffer,
  })
  pitchDropperNode.connect(ctx.destination);
}
</script>
<template>
  <button @click="onStart">start</button>
</template>

<style scoped></style>
