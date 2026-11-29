<script setup>
import { ref, watch } from 'vue'
import { Search, X } from 'lucide-vue-next'

const props = defineProps({
  open: Boolean,
  profile: Object,
  pages: Array
})

const emit = defineEmits(['close', 'selectPage'])
const query = ref('')

watch(() => props.open, open => {
  if (open) query.value = ''
})

const results = () => {
  const value = query.value.trim().toLocaleLowerCase()
  if (!value) return props.pages || []
  return (props.pages || []).filter(page => `${page.title} ${page.searchText || ''}`.toLocaleLowerCase().includes(value))
}
</script>

<template>
  <div v-if="open" class="search-backdrop" @click.self="emit('close')">
    <section class="search-dialog" role="dialog" aria-modal="true" aria-label="Search workspace">
      <div class="search-field">
        <Search :size="19" aria-hidden="true" />
        <input v-model="query" type="search" :placeholder="`Search ${profile?.name || ''}'s workspace`" aria-label="Search pages" autofocus />
        <button type="button" class="search-close" aria-label="Close search" @click="emit('close')"><X :size="17" /></button>
      </div>
      <div class="search-result-list">
        <p class="search-section-label">Pages</p>
        <button v-for="page in results()" :key="page.id" type="button" class="search-result" @click="emit('selectPage', page.id)">
          <span class="search-result-icon">{{ page.icon || '📄' }}</span>
          <span class="search-result-copy">
            <strong>{{ page.title || 'Untitled' }}</strong>
            <small>{{ page.searchText || 'No additional text' }}</small>
          </span>
        </button>
        <p v-if="!results().length" class="search-empty">No matching pages</p>
      </div>
    </section>
  </div>
</template>
