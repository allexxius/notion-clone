<script setup>
defineProps({
  pages: Array
})

const emit = defineEmits(['createPage', 'selectPage'])
</script>

<template>
  <div class="home-container">
    <section class="home-view">
      <p class="home-eyebrow">Workspace</p>
      <h1>Home</h1>
      <button type="button" class="home-new-page" @click="emit('createPage')"><span>+</span> New page</button>

      <section class="home-section">
        <h2>Favorites</h2>
        <div class="home-grid">
          <button v-for="page in pages.filter(item => item.favorite)" :key="page.id" type="button" class="home-page-card" @click="emit('selectPage', page.id)">
            <span class="home-card-icon">{{ page.icon || '📄' }}</span>
            <strong>{{ page.title || 'Untitled' }}</strong>
          </button>
          <p v-if="!pages.some(item => item.favorite)" class="home-empty">No favorite pages yet.</p>
        </div>
      </section>

      <section class="home-section">
        <h2>Recent pages</h2>
        <div class="home-grid">
          <button v-for="page in pages" :key="page.id" type="button" class="home-page-card" @click="emit('selectPage', page.id)">
            <span class="home-card-icon">{{ page.icon || '📄' }}</span>
            <strong>{{ page.title || 'Untitled' }}</strong>
          </button>
        </div>
      </section>
    </section>
  </div>
</template>
