<script setup lang="ts">
import { ref } from 'vue'
import { Upload } from 'lucide-vue-next'

const uploadedFile = defineModel<File | null>()
const isDragging = ref(false)

function handleDragOver(e: DragEvent) {
  e.preventDefault()
  isDragging.value = true
}

function handleDragLeave() {
  isDragging.value = false
}

function handleDrop(e: DragEvent) {
  e.preventDefault()
  isDragging.value = false

  const files = e.dataTransfer?.files
  if (files && files.length > 0 && files[0].type.startsWith('audio/')) {
    uploadedFile.value = files[0]
  }
}

function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const files = input.files
  if (files && files.length > 0) {
    uploadedFile.value = files[0]
  }
}
</script>

<template>
  <div
    @dragover="handleDragOver"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
    :class="[
      'relative flex flex-col items-center justify-center w-full h-full px-4 py-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors',
      isDragging
        ? 'border-primary bg-primary/5'
        : 'border-muted-foreground/25 hover:bg-muted/50'
    ]"
  >
    <input
      type="file"
      accept="audio/*"
      @change="handleFileSelect"
      class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
    />

    <Upload :class="['w-8 h-8 mb-2', isDragging ? 'text-primary' : 'text-muted-foreground']" />

    <p v-if="uploadedFile" class="text-sm font-medium">
      {{ uploadedFile.name }}
    </p>
    <template v-else>
      <p class="text-sm text-muted-foreground">
        Drop audio file here or click to browse
      </p>
      <p class="text-xs text-muted-foreground mt-1">
        Supports MP3, WAV, OGG, etc.
      </p>
    </template>
  </div>
</template>