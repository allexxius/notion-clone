<script setup>
import { ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({
  open: Boolean,
  snapshots: Array
})

const emit = defineEmits(['close', 'restore'])
const preview = ref(null)

watch(() => props.open, open => {
  if (open) preview.value = null
})
</script>

<template>
  <div v-if="open" class="share-backdrop" @click.self="emit('close')">
    <section class="share-dialog history-dialog" role="dialog" aria-modal="true" aria-labelledby="history-heading">
      <header class="share-dialog-header">
        <h2 id="history-heading">Page history</h2>
        <button type="button" aria-label="Close history" @click="emit('close')"><X :size="17" /></button>
      </header>
      <p v-if="!snapshots.length" class="history-empty">No saved versions yet. Edit the page and wait briefly for a snapshot.</p>
      <div v-else class="history-layout">
        <div class="history-list">
          <button v-for="snapshot in snapshots" :key="snapshot.id" type="button" :class="{ active: preview?.id === snapshot.id }" @click="preview = snapshot">
            <strong>{{ snapshot.title || 'Untitled' }}</strong>
            <small>{{ new Date(snapshot.savedAt).toLocaleString() }}</small>
          </button>
        </div>
        <div class="history-preview">
          <template v-if="preview">
            <h3>{{ preview.title || 'Untitled' }}</h3>
            <div v-html="preview.content"></div>
            <button type="button" class="history-restore" @click="emit('restore', preview)">Restore this version</button>
          </template>
          <p v-else>Select a version to preview it.</p>
        </div>
      </div>
    </section>
  </div>
</template>
