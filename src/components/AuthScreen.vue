<script setup>
import { ref } from 'vue'

const props = defineProps({
  error: String
})

const emit = defineEmits(['login', 'create'])
const authMode = ref('login')
const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')

function submit() {
  if (authMode.value === 'login') {
    emit('login', { name: name.value, password: password.value })
  } else {
    emit('create', {
      name: name.value,
      email: email.value,
      password: password.value,
      confirmPassword: confirmPassword.value
    })
  }
}

function changeMode(mode) {
  authMode.value = mode
}
</script>

<template>
  <main class="login-screen">
    <a class="brand" href="#" aria-label="Notion home">
      <span class="brand-mark" aria-hidden="true">N</span>
      <span>Notion</span>
    </a>

    <section class="login-panel" aria-labelledby="login-title">
      <h1 id="login-title">{{ authMode === 'login' ? 'Log in to your workspace' : 'Create a local account' }}</h1>
      <p class="subtitle">Your space for notes, plans, and everything in-between.</p>

      <div class="auth-tabs" role="tablist" aria-label="Account mode">
        <button type="button" role="tab" :aria-selected="authMode === 'login'" :class="{ active: authMode === 'login' }" @click="changeMode('login')">Log in</button>
        <button type="button" role="tab" :aria-selected="authMode === 'create'" :class="{ active: authMode === 'create' }" @click="changeMode('create')">Create account</button>
      </div>

      <form @submit.prevent="submit">
        <label for="display-name">Account name</label>
        <input id="display-name" v-model="name" type="text" name="name" autocomplete="username" placeholder="Aleks" required autofocus />

        <template v-if="authMode === 'create'">
          <label for="email">Email <span class="optional">Optional</span></label>
          <input id="email" v-model="email" type="email" name="email" autocomplete="email" placeholder="you@example.com" />
        </template>

        <label for="password">Password</label>
        <input id="password" v-model="password" type="password" name="password" :autocomplete="authMode === 'login' ? 'current-password' : 'new-password'" :placeholder="authMode === 'login' ? 'Enter your password' : 'At least 8 characters'" required />

        <template v-if="authMode === 'create'">
          <label for="confirm-password">Confirm password</label>
          <input id="confirm-password" v-model="confirmPassword" type="password" name="confirmPassword" autocomplete="new-password" placeholder="Repeat your password" required />
        </template>

        <p v-if="props.error" class="error-message" role="alert">{{ props.error }}</p>
        <button class="continue-button" type="submit">{{ authMode === 'login' ? 'Log in' : 'Create account' }}</button>
      </form>

      <p class="privacy-note">Accounts and passwords are stored only in this browser. Browser-only passwords are not secure against local device access.</p>
    </section>
  </main>
</template>
