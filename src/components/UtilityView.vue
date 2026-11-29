<script setup>
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  mode: String,
  inboxItems: Array,
  calendarDays: Array,
  calendarLabel: String
})

const emit = defineEmits(['selectPage', 'moveCalendarMonth'])

function moveMonth(direction) {
  emit('moveCalendarMonth', direction)
}
</script>

<template>
  <div class="utility-container">
    <section v-if="props.mode === 'inbox'" class="utility-view">
      <p class="home-eyebrow">Workspace</p>
      <h1>Inbox</h1>
      <p class="utility-subtitle">Recent changes in your workspace</p>
      <div class="inbox-list">
        <button v-for="page in props.inboxItems" :key="page.id" type="button" class="inbox-row" @click="emit('selectPage', page.id)">
          <span class="inbox-icon">{{ page.icon || '📄' }}</span>
          <span class="inbox-copy">
            <strong>{{ page.title || 'Untitled' }}</strong>
            <small>Updated {{ new Date(page.updatedAt).toLocaleString() }}</small>
          </span>
          <ChevronRight :size="15" />
        </button>
        <p v-if="!props.inboxItems.length" class="home-empty">No recent activity.</p>
      </div>
    </section>

    <section v-else class="utility-view calendar-view">
      <p class="home-eyebrow">Workspace</p>
      <header class="calendar-header">
        <h1>{{ props.calendarLabel }}</h1>
        <div class="calendar-controls">
          <button type="button" aria-label="Previous month" @click="moveMonth(-1)"><ChevronLeft :size="16" /></button>
          <button type="button" aria-label="Next month" @click="moveMonth(1)"><ChevronRight :size="16" /></button>
        </div>
      </header>
      <div class="calendar-weekdays"><span v-for="day in ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']" :key="day">{{ day }}</span></div>
      <div class="calendar-grid">
        <button
          v-for="day in props.calendarDays"
          :key="day.date.toISOString()"
          type="button"
          class="calendar-day"
          :class="{ 'outside-month': !day.inMonth }"
          @click="day.pages.length === 1 && emit('selectPage', day.pages[0].id)"
        >
          <span class="calendar-date">{{ day.date.getDate() }}</span>
          <span v-for="page in day.pages.slice(0, 2)" :key="page.id" class="calendar-page" @click.stop="emit('selectPage', page.id)">{{ page.icon }} {{ page.title }}</span>
        </button>
      </div>
    </section>
  </div>
</template>
