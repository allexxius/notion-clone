<script setup>
import { ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({
  open: Boolean,
  profile: Object,
  theme: String
})

const emit = defineEmits(['close', 'save', 'deleteAccount'])
const name = ref('')
const email = ref('')
const theme = ref('system')
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const error = ref('')

watch(() => props.open, open => {
  if (!open) return
  name.value = props.profile?.name || ''
  email.value = props.profile?.email || ''
  theme.value = props.theme || 'system'
  currentPassword.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
  error.value = ''
})

function save() {
  if (!name.value.trim()) {
    error.value = 'Enter a name to continue.'
    return
  }
  emit('save', {
    name: name.value,
    email: email.value,
    theme: theme.value,
    currentPassword: currentPassword.value,
    newPassword: newPassword.value,
    confirmPassword: confirmPassword.value
  })
}

function deleteAccount() {
  if (!currentPassword.value) {
    error.value = 'Enter your current password before deleting the account.'
    return
  }
  if (!window.confirm('Delete this account and all of its local pages? This cannot be undone.')) return
  emit('deleteAccount', { currentPassword: currentPassword.value })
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
        <div class="settings-password-section">
          <h3>Change password</h3>
          <label for="settings-current-password">Current password</label>
          <input id="settings-current-password" v-model="currentPassword" type="password" autocomplete="current-password" />
          <label for="settings-new-password">New password</label>
          <input id="settings-new-password" v-model="newPassword" type="password" autocomplete="new-password" />
          <label for="settings-confirm-password">Confirm new password</label>
          <input id="settings-confirm-password" v-model="confirmPassword" type="password" autocomplete="new-password" />
        </div>
        <div class="settings-actions">
          <button type="button" class="settings-cancel" @click="emit('close')">Cancel</button>
          <button type="button" class="settings-delete-account" @click="deleteAccount">Delete account</button>
          <button type="submit" class="settings-save">Save changes</button>
        </div>
      </form>
    </section>
  </div>
</template>
