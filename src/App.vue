<script setup lang="ts">
import processorUrl from './PitchDropperProcessor?worker&url';
import sampleMusicSrc from './music.wav?url';
import SpeedSlider from './SpeedSlider.vue';
import AudioDropZone from './AudioDropZone.vue';
import SpinningRecord from './SpinningRecord.vue';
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
const uploadedFile = ref<File | null>(null);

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

    // Use uploaded file if available, otherwise use sample music
    const audioSource = uploadedFile.value
      ? URL.createObjectURL(uploadedFile.value)
      : sampleMusicSrc;

    const buffer = await loadAudio(ctx, audioSource);
    if (!buffer) throw new Error("buffer could not be loaded");

    // Clean up object URL if we created one
    if (uploadedFile.value) {
      URL.revokeObjectURL(audioSource);
    }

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

  const tick = (now: number) => {
    const elapsed = now - start;
    const t = Math.min(elapsed / duration, 1);

    // Use cubic ease-out for natural deceleration
    // This simulates mechanical/physical slowdown like a record player losing power
    if (t >= 1) {
      // Ensure we reach exactly 0 at the end
      speed.value = 0;
    } else {
      // Cubic ease-out: starts fast, slows down naturally
      speed.value = startSpeed * Math.pow(1 - t, 3);
    }

    if (t < 1) {
      rafId = requestAnimationFrame(tick);
    }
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
  <div class="flex flex-col gap-4 p-8 max-w-md mx-auto">
    <h1 class="text-center font-bold text-2xl mb-4">Record Simulation</h1>
    <div class="h-48 flex items-center justify-center">
      <AudioDropZone v-if="!isPlaying" v-model="uploadedFile" />
      <SpinningRecord v-else :speed="speed" />
    </div>
    <Button @click="togglePlayback" :variant="isPlaying ? 'outline' : 'default'">{{ isPlaying ? 'Stop' : 'Start'
      }}</Button>
    <template v-if="isPlaying">
      <SpeedSlider v-model="speed" />
      <div class="text-center text-sm text-muted-foreground">
        Speed: {{ speed.toFixed(2) }}
      </div>
      <Button @click="dropPitch" :disabled="!isPlaying">Drop pitch</Button>
    </template>
  </div>
</template>

<style scoped></style>
