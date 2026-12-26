<script setup>
import { Button } from 'frappe-ui'
import { ref } from 'vue'

const emit = defineEmits(['files'])
const input = ref(null)
const isOver = ref(false)

function add(files) {
  isOver.value = false
  emit('files', [...files])
  input.value.value = ''
}
</script>

<template>
  <div
    class="flex flex-col items-center gap-3 rounded-6 border border-dashed p-8 text-center"
    :class="isOver ? 'border-outline-gray-4 bg-surface-gray-2' : 'border-outline-gray-2'"
    @dragover.prevent="isOver = true"
    @dragleave="isOver = false"
    @drop.prevent="add($event.dataTransfer.files)"
  >
    <p class="text-base text-ink-gray-6">Drop MTS or ZIP files. Nothing is uploaded.</p>
    <Button label="Choose files" icon-left="lucide-upload" @click="input.click()" />
    <input
      ref="input"
      type="file"
      class="hidden"
      multiple
      accept=".mts,.m2ts,.zip"
      @change="add($event.target.files)"
    />
  </div>
</template>
