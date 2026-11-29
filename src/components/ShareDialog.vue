<script setup>
import { computed, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({
  open: Boolean,
  page: Object
})

const emit = defineEmits(['close'])
const copied = ref(false)
const message = ref('')
const linkInput = ref(null)

const pageLink = computed(() => {
  if (!props.page) return ''
  const url = new URL(window.location.href)
  url.hash = `page=${props.page.id}`
  return url.toString()
})

watch(() => props.open, open => {
  if (open) {
    copied.value = false
    message.value = ''
  }
})

async function copyLink() {
  try {
    await navigator.clipboard.writeText(pageLink.value)
    copied.value = true
    message.value = 'Link copied. It opens this page in this browser only.'
  } catch {
    linkInput.value?.select()
    message.value = 'Copy the selected link. Page data is stored only in this browser.'
  }
}
</script>

<template>
  <div v-if="open" class="share-backdrop" @click.self="emit('close')">
    <section class="share-dialog" role="dialog" aria-modal="true" aria-labelledby="share-heading">
      <header class="share-dialog-header">
        <h2 id="share-heading">Share “{{ page?.title || 'Untitled' }}”</h2>
        <button type="button" aria-label="Close share dialog" @click="emit('close')"><X :size="17" /></button>
      </header>
      <p class="share-notice">This workspace is saved in this browser. The link opens this page here, but it does not share or sync your content to other devices.</p>
      <label class="share-link-label" for="page-link">Page link</label>
      <div class="share-link-row">
        <input id="page-link" ref="linkInput" :value="pageLink" readonly />
        <button type="button" @click="copyLink">{{ copied ? 'Copied' : 'Copy link' }}</button>
      </div>
      <p v-if="message" class="share-message" aria-live="polite">{{ message }}</p>
    </section>
  </div>
</template>
