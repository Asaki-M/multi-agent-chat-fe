<script setup lang="ts">
import type { Agent, ConnectionStatus, CreateAgentPayload, SseConnectedPayload, StatusRoomEvent } from '../../types/room'
import { computed, ref } from 'vue'
import { formatTime } from '../../utils/roomDisplay'

const props = defineProps<{
  agents: Agent[]
  connectedInfo: SseConnectedPayload | null
  connectionStatus: ConnectionStatus
  eventCount: number
  isCreatingAgent: boolean
  statusEvents: StatusRoomEvent[]
}>()

const emit = defineEmits<{
  createAgent: [payload: CreateAgentPayload]
  refreshAgents: []
  refreshEvents: []
  removeAgent: [name: string]
}>()

const newAgent = ref({
  name: '',
  sysPrompt: '',
  model: 'gemini-3-flash-preview',
})

const canCreateAgent = computed(() => newAgent.value.name.trim().length > 0 && newAgent.value.sysPrompt.trim().length > 0 && !props.isCreatingAgent)

async function handleCreateAgent() {
  if (!canCreateAgent.value) {
    return
  }

  emit('createAgent', {
    name: newAgent.value.name.trim(),
    sysPrompt: newAgent.value.sysPrompt.trim(),
    model: newAgent.value.model.trim() || undefined,
  })

  newAgent.value.name = ''
  newAgent.value.sysPrompt = ''
}
</script>

<template>
  <aside class="flex min-h-0 flex-col border-b border-base-300/70 bg-base-200/50 lg:border-r lg:border-b-0">
    <header class="border-b border-base-300/70 p-4">
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Multi Agent Room
          </p>
          <h1 class="chat-title mt-1 text-2xl font-semibold">
            Agent 控制台
          </h1>
        </div>
        <div class="badge" :class="connectionStatus === 'connected' ? 'badge-success' : 'badge-warning'">
          {{ connectionStatus }}
        </div>
      </div>
      <p class="mt-2 text-sm text-base-content/60">
        {{ agents.length }} 个 Agent · {{ connectedInfo?.eventCount ?? eventCount }} 条事件
      </p>
    </header>

    <section class="space-y-4 overflow-y-auto p-4">
      <form class="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm" @submit.prevent="handleCreateAgent">
        <h2 class="font-semibold">
          新增 Agent
        </h2>
        <div class="mt-3 space-y-3">
          <input v-model="newAgent.name" class="input w-full rounded-xl" placeholder="名称，如 agentA" autocomplete="off">
          <input v-model="newAgent.model" class="input w-full rounded-xl" placeholder="模型，可选">
          <textarea v-model="newAgent.sysPrompt" class="textarea h-28 w-full resize-none rounded-xl" placeholder="系统提示词 sysPrompt" />
        </div>
        <button class="btn mt-3 w-full rounded-xl btn-primary" type="submit" :disabled="!canCreateAgent">
          {{ isCreatingAgent ? '创建中...' : '创建 Agent' }}
        </button>
      </form>

      <div class="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="font-semibold">
            当前 Agent
          </h2>
          <button class="btn btn-xs rounded-lg btn-ghost" type="button" @click="emit('refreshAgents')">
            刷新
          </button>
        </div>

        <div v-if="agents.length" class="space-y-3">
          <article v-for="agent in agents" :key="agent.name" class="rounded-xl bg-base-200/70 p-3">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="truncate font-semibold">
                  {{ agent.name }}
                </p>
                <p class="truncate text-xs text-base-content/50">
                  {{ agent.model || 'default model' }}
                </p>
              </div>
              <button class="btn btn-xs rounded-lg btn-error btn-outline" type="button" @click="emit('removeAgent', agent.name)">
                删除
              </button>
            </div>
            <p class="mt-2 line-clamp-3 text-sm text-base-content/70">
              {{ agent.sysPrompt }}
            </p>
          </article>
        </div>
        <p v-else class="rounded-xl bg-base-200/70 p-4 text-sm text-base-content/60">
          暂无 Agent，先创建一个再发送消息。
        </p>
      </div>

      <div class="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="font-semibold">
            历史事件
          </h2>
          <button class="btn btn-xs rounded-lg btn-ghost" type="button" @click="emit('refreshEvents')">
            刷新
          </button>
        </div>
        <div v-if="statusEvents.length" class="space-y-2">
          <div v-for="event in statusEvents" :key="event.id" class="rounded-xl bg-base-200/70 p-3 text-sm">
            <div class="flex items-center justify-between gap-2">
              <span class="badge badge-sm badge-outline">{{ event.event }}</span>
              <time class="text-xs text-base-content/50">{{ formatTime(event.timestamp) }}</time>
            </div>
            <p class="mt-2 text-base-content/70">
              {{ event.detail }}
            </p>
          </div>
        </div>
        <p v-else class="text-sm text-base-content/60">
          暂无状态事件。
        </p>
      </div>
    </section>
  </aside>
</template>
