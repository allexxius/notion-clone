<script setup>
import { ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({
  open: Boolean,
  profile: Object,
  theme: String
})

const emit = defineEmits(['close', 'save'])
const name = ref('')
const email = ref('')
const theme = ref('system')
const error = ref('')

watch(() => props.open, open => {
  if (!open) return
  name.value = props.profile?.name || ''
  email.value = props.profile?.email || ''
  theme.value = props.theme || 'system'
  error.value = ''
})

function save() {
  if (!name.value.trim()) {
    error.value = 'Enter a name to continue.'
    return
  }
  emit('save', { name: name.value, email: email.value, theme: theme.value })
}
</script>

<template>
  <div v-if="open" class="share-backdrop" @click.self="emit('close')">
    <section class="share-dialog settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-heading">
      <header class="share-dialog-header">
        <h2 id="settings-heading">Profile settings</h2>
        <button type="button" aria-label="Close settings" @click="emit('close')"><X :size="17" /></button>
      </header>
      <p class="share-notice">Update the name and email shown in your local workspace.</p>
      <form class="settings-form" @submit.prevent="save">
        <label for="settings-name">Name</label>
        <input id="settings-name" v-model="name" required autocomplete="name" />
        <label for="settings-email">Email <span class="optional">Optional</span></label>
        <input id="settings-email" v-model="email" type="email" autocomplete="email" />
        <label for="settings-theme">Appearance</label>
        <select id="settings-theme" v-model="theme">
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="system">System</option>
        </select>
        <p v-if="error" class="error-message" role="alert">{{ error }}</p>
        <div class="settings-actions">
          <button type="button" class="settings-cancel" @click="emit('close')">Cancel</button>
          <button type="submit" class="settings-save">Save changes</button>
        </div>
      </form>
    </section>
  </div>
</template>
