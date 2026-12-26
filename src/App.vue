<script setup>
import { Button, ErrorMessage, PageHeader, PageHeaderTitle } from 'frappe-ui'
import { computed, reactive, ref, shallowRef } from 'vue'
import { collectClips } from './clips/clipCollector.js'
import ClipList from './components/ClipList.vue'
import DropArea from './components/DropArea.vue'
import { ConversionQueue } from './conversion/ConversionQueue.js'
import { convertToMp4 } from './conversion/convertToMp4.js'
import { DownloadDestination } from './output/DownloadDestination.js'
import { FolderDestination } from './output/FolderDestination.js'

const clips = ref([])
const error = ref('')
const folder = shallowRef(null)
const queue = reactive(new ConversionQueue(convertToMp4))
const downloads = new DownloadDestination()
const hasPending = computed(() => clips.value.some((clip) => clip.isPending))

async function addFiles(files) {
  error.value = ''
  try {
    const added = await collectClips(files)
    if (!added.length) error.value = 'No MTS files found.'
    const known = new Set(clips.value.map((clip) => clip.key))
    clips.value.push(...added.filter((clip) => !known.has(clip.key)))
  } catch (reason) {
    error.value = `Read failed: ${reason.message}`
  }
}

async function pickFolder() {
  try {
    folder.value = await FolderDestination.pick()
  } catch (reason) {
    if (reason.name !== 'AbortError') error.value = reason.message
  }
}
</script>

<template>
  <PageHeader>
    <div class="flex items-center gap-2">
      <img src="/logo.svg" alt="" class="size-6" />
      <PageHeaderTitle title="Rewrap" />
    </div>
    <div class="flex items-center gap-2">
      <Button
        v-if="clips.length && FolderDestination.isSupported"
        :label="folder?.label ?? 'Output folder'"
        icon-left="lucide-folder"
        :disabled="queue.isRunning"
        @click="pickFolder"
      />
      <Button
        variant="solid"
        label="Convert"
        :loading="queue.isRunning"
        :disabled="!hasPending"
        @click="queue.run(clips, folder ?? downloads)"
      />
    </div>
  </PageHeader>
  <main class="mx-auto max-w-3xl space-y-4 px-4 py-6">
    <DropArea @files="addFiles" />
    <ErrorMessage :message="error" />
    <ClipList v-if="clips.length" :clips="clips" />
  </main>
</template>
