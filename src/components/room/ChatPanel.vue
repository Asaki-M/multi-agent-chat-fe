<script setup lang="ts">
import type { ChatRoomEvent, RoomEvent } from '../../types/room'
import { nextTick, ref, watch } from 'vue'
import { eventAuthor, eventContent, formatDate, formatTime, initials, isUserEvent } from '../../utils/roomDisplay'

const props = defineProps<{
  chatEvents: ChatRoomEvent[]
  errorMessage: string
  events: RoomEvent[]
  isLoading: boolean
}>()

const emit = defineEmits<{
  refreshRoom: []
}>()

const messageList = ref<HTMLElement | null>(null)

watch(() => props.chatEvents, async () => {
  await nextTick()
  messageList.value?.scrollTo({
    top: messageList.value.scrollHeight,
    behavior: 'smooth',
  })
})
</script>

<template>
  <section class="flex min-h-0 flex-col">
    <header class="flex items-center justify-between gap-3 border-b border-base-300/70 p-4 md:p-5">
      <div class="flex items-center gap-3">
        <div class="avatar placeholder">
          <div class="w-11 rounded-xl bg-primary text-primary-content">
            <span class="text-sm font-semibold">AI</span>
          </div>
        </div>
        <div>
          <h2 class="chat-title text-xl font-semibold md:text-2xl">
            全局 Room
          </h2>
          <p class="text-xs text-base-content/70 md:text-sm">
            最近同步：{{ formatDate(events.at(-1)?.timestamp) }}
          </p>
        </div>
      </div>
      <button class="btn btn-sm rounded-xl btn-outline" type="button" :disabled="isLoading" @click="emit('refreshRoom')">
        {{ isLoading ? '同步中...' : '重新同步' }}
      </button>
    </header>

    <div v-if="errorMessage" class="alert m-4 rounded-2xl alert-error">
      <span>{{ errorMessage }}</span>
    </div>

    <section ref="messageList" class="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5 md:px-6">
      <div class="divider text-xs font-medium text-base-content/50">
        {{ chatEvents.length ? '实时对话' : '等待消息' }}
      </div>

      <template v-if="chatEvents.length">
        <div v-for="event in chatEvents" :key="event.id" class="chat" :class="isUserEvent(event) ? 'chat-end' : 'chat-start'">
          <div class="avatar chat-image placeholder">
            <div class="w-10 rounded-xl" :class="isUserEvent(event) ? 'bg-primary text-primary-content' : 'bg-accent text-accent-content'">
              <span class="text-xs font-semibold">{{ isUserEvent(event) ? '你' : initials(eventAuthor(event)) }}</span>
            </div>
          </div>
          <div class="chat-header text-sm font-semibold">
            {{ isUserEvent(event) ? '我' : eventAuthor(event) }}
            <span class="ml-1 text-xs font-normal opacity-50">第 {{ event.round }} 轮</span>
            <time class="ml-1 text-xs font-normal opacity-50">{{ formatTime(event.timestamp) }}</time>
          </div>
          <div class="chat-bubble rounded-2xl" :class="isUserEvent(event) ? 'bg-primary text-primary-content' : 'bg-base-200 text-base-content'">
            {{ eventContent(event) }}
          </div>
          <div class="chat-footer text-xs opacity-60">
            {{ event.type === 'reply' ? `回复 ${event.from}` : `发送到 ${event.to}` }}
          </div>
        </div>
      </template>

      <div v-else class="flex h-full items-center justify-center text-center text-base-content/60">
        <div>
          <p class="text-lg font-semibold text-base-content/80">
            还没有对话消息
          </p>
          <p class="mt-2 text-sm">
            发送一条用户消息后，Agent 回复会通过 SSE 实时出现。
          </p>
        </div>
      </div>
    </section>

    <slot />
  </section>
</template>
