<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{
  isSending: boolean
}>()

const emit = defineEmits<{
  send: [payload: { maxRounds: number, message: string }]
}>()

const message = ref('')
const maxRounds = ref(3)

const canSend = computed(() => message.value.trim().length > 0 && !props.isSending)

async function handleSend() {
  const content = message.value.trim()
  if (!content || props.isSending) {
    return
  }

  emit('send', {
    message: content,
    maxRounds: maxRounds.value,
  })

  message.value = ''
}
</script>

<template>
  <footer class="border-t border-base-300/70 p-4 md:p-5">
    <form class="rounded-2xl border border-base-300 bg-base-200/70 p-3" @submit.prevent="handleSend">
      <div class="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-base-content/60">
        <span>发送到全局 Room</span>
        <label class="flex items-center gap-2">
          最大轮数
          <input v-model.number="maxRounds" class="input input-xs w-16 rounded-lg" type="number" min="1" max="3">
        </label>
      </div>
      <textarea
        v-model="message"
        class="textarea h-24 w-full resize-none rounded-xl border-base-300 bg-base-100"
        placeholder="输入消息内容..."
        @keydown.ctrl.enter.prevent="handleSend"
      />
      <div class="mt-3 flex items-center justify-between gap-3">
        <span class="text-xs text-base-content/50">Ctrl + Enter 发送，后端最多 3 轮</span>
        <button class="btn btn-sm rounded-xl btn-primary" type="submit" :disabled="!canSend">
          {{ isSending ? '发送中...' : '发送消息' }}
        </button>
      </div>
    </form>
  </footer>
</template>
