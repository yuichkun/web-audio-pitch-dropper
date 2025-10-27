<script setup lang="ts">
import processorUrl from './PitchDropperProcessor?worker&url';
import sampleMusicSrc from './music.wav?url';
import SpeedSlider from './SpeedSlider.vue';
import { Button } from '@/components/ui/button';
import { ref, watch } from 'vue';

async function loadAudio(ctx: AudioContext, path: string) {
  try {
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


let pitchDropperNode: AudioWorkletNode | null = null;
let ctx: AudioContext | null = null;
const isPlaying = ref(false);

async function togglePlayback() {
  if (isPlaying.value) {
    // Stop playback
    if (pitchDropperNode) {
      pitchDropperNode.disconnect();
    }
    if (ctx) {
      await ctx.close();
      ctx = null;
    }
    pitchDropperNode = null;
    isPlaying.value = false;
  } else {
    // Start playback
    ctx = new AudioContext();
    await ctx.audioWorklet.addModule(processorUrl);
    pitchDropperNode = new AudioWorkletNode(ctx, 'pitch-dropper-processor', {
      parameterData: { speed: speed.value },
    });

    const buffer = await loadAudio(ctx, sampleMusicSrc);
    if (!buffer) throw new Error("buffer could not be loaded");

    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    pitchDropperNode.port.postMessage({
      leftBuffer: left.buffer,
      rightBuffer: right.buffer,
    });
    pitchDropperNode.connect(ctx.destination);
    isPlaying.value = true;
  }
}

const speed = ref(1);
let rafId: number | null = null;

function dropPitch() {
  const start = performance.now();
  const duration = 3000;
  const startSpeed = speed.value;
  const endSpeed = 0;

  const tick = (now: number) => {
    const t = Math.min((now - start) / duration, 1);
    speed.value = startSpeed + (endSpeed - startSpeed) * t;
    if (t < 1) rafId = requestAnimationFrame(tick);
  };

  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(tick);
}

watch(speed, (newSpeed) => {
  if (!pitchDropperNode || !ctx) return;
  const param = pitchDropperNode.parameters.get('speed');
  if (!param) return;
  const now = ctx.currentTime;
  param.cancelScheduledValues(now);
  param.linearRampToValueAtTime(newSpeed, now + 0.05);
});

</script>
<template>
  <Button @click="togglePlayback">{{ isPlaying ? 'Stop' : 'Start' }}</Button>
  <SpeedSlider v-model="speed" />
  <div>speed: {{ speed }}</div>
  <Button @click="dropPitch">drop pitch</Button>
</template>

<style scoped></style>
