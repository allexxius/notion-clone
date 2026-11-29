<script setup>
import { X } from 'lucide-vue-next'

defineProps({
  open: Boolean,
  pages: Array
})

const emit = defineEmits(['close', 'restore', 'deleteForever'])
</script>

<template>
  <div v-if="open" class="share-backdrop" @click.self="emit('close')">
    <section class="share-dialog trash-dialog" role="dialog" aria-modal="true" aria-labelledby="trash-heading">
      <header class="share-dialog-header">
        <h2 id="trash-heading">Trash</h2>
        <button type="button" aria-label="Close trash" @click="emit('close')"><X :size="17" /></button>
      </header>
      <p v-if="!pages.length" class="trash-empty">Trash is empty.</p>
      <div v-else class="trash-list">
        <article v-for="page in pages" :key="page.id" class="trash-row">
          <span class="trash-page-icon">{{ page.icon || '📄' }}</span>
          <div class="trash-page-name">
            <strong>{{ page.title || 'Untitled' }}</strong>
            <small>Deleted {{ new Date(page.deletedAt).toLocaleDateString() }}</small>
          </div>
          <button type="button" class="trash-restore" @click="emit('restore', page.id)">Restore</button>
          <button type="button" class="trash-delete" aria-label="Permanently delete page" @click="emit('deleteForever', page.id)">Delete</button>
        </article>
      </div>
    </section>
  </div>
</template>
