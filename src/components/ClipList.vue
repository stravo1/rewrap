<script setup>
import { Badge, Button, ErrorMessage, Progress } from 'frappe-ui'
import { List, ListCell, ListRow, ListRows } from 'frappe-ui/list'

defineProps({ clips: { type: Array, required: true } })

const badges = {
  queued: { theme: 'gray', label: 'Queued' },
  converting: { theme: 'blue', label: 'Converting' },
  done: { theme: 'green', label: 'Done' },
  failed: { theme: 'red', label: 'Failed' },
}
const columns = {
  base: ['minmax(0,1fr)', '7rem', '2rem'],
  sm: ['minmax(0,1fr)', '6rem', '8rem', '2rem'],
}
const getSize = (clip) => `${(clip.size / 1024 ** 2).toFixed(1)} MB`

// Button opens `href` in a new tab, so start the download here.
function download({ output }) {
  Object.assign(document.createElement('a'), { href: output.url, download: output.name }).click()
}
</script>

<template>
  <List :columns="columns">
    <ListRows :items="clips" row-key="key" v-slot="{ item: clip, value }">
      <ListRow :value="value" class="py-2.5">
        <ListCell class="flex-col !items-start gap-1">
          <span class="w-full truncate text-base text-ink-gray-8">{{ clip.path }}</span>
          <span v-if="clip.output" class="text-sm text-ink-gray-5">
            {{ clip.output.name }}
          </span>
          <ErrorMessage :message="clip.error" />
        </ListCell>
        <ListCell class="hidden text-base text-ink-gray-6 sm:flex">{{ getSize(clip) }}</ListCell>
        <ListCell>
          <Progress v-if="clip.status === 'converting'" class="w-full" :value="clip.progress * 100" />
          <Badge v-else v-bind="badges[clip.status]" />
        </ListCell>
        <ListCell>
          <Button
            v-if="clip.output?.url"
            variant="ghost"
            icon="lucide-download"
            label="Download"
            tooltip="Download"
            @click="download(clip)"
          />
        </ListCell>
      </ListRow>
    </ListRows>
  </List>
</template>
