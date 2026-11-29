<script setup>
import { X } from 'lucide-vue-next'

defineProps({ open: Boolean })
const emit = defineEmits(['close', 'reset'])
</script>

<template>
  <div v-if="open" class="share-backdrop" @click.self="emit('close')">
    <section class="share-dialog help-dialog" role="dialog" aria-modal="true" aria-labelledby="help-heading">
      <header class="share-dialog-header">
        <h2 id="help-heading">Help & support</h2>
        <button type="button" aria-label="Close help" @click="emit('close')"><X :size="17" /></button>
      </header>
      <div class="help-section">
        <h3>Keyboard shortcuts</h3>
        <div class="shortcut-row"><span>Search workspace</span><kbd>Ctrl K</kbd></div>
        <div class="shortcut-row"><span>Move page up or down</span><kbd>Alt ↑ / ↓</kbd></div>
        <div class="shortcut-row"><span>Close a dialog</span><kbd>Esc</kbd></div>
      </div>
      <div class="help-section">
        <h3>Writing tips</h3>
        <p>Type <kbd>/</kbd> in a paragraph to insert a heading, list, quote, or code block.</p>
        <p>Use the formatting toolbar for bold, italic, lists, undo, and redo.</p>
      </div>
      <div class="help-reset">
        <button type="button" class="trash-delete" @click="emit('reset')">Reset local workspace</button>
      </div>
    </section>
  </div>
</template>
