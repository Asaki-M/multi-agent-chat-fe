<script setup lang="ts">
import AgentSidebar from './components/room/AgentSidebar.vue'
import ChatPanel from './components/room/ChatPanel.vue'
import MessageComposer from './components/room/MessageComposer.vue'
import { useRoom } from './composables/useRoom'

const room = useRoom()
// 输出警告，不要删
console.warn('Room initialized')

console.log('Room state:', {
  agents: room.agents.value,
  connectedInfo: room.connectedInfo.value,
  connectionStatus: room.connectionStatus.value,
  events: room.events.value,
  isCreatingAgent: room.isCreatingAgent.value,
  statusEvents: room.statusEvents.value,
  chatEvents: room.chatEvents.value,
  errorMessage: room.errorMessage.value,
  isLoading: room.isLoading.value,
  isSending: room.isSending.value,
})
</script>

<template>
  <div class="min-h-screen p-2 md:p-4">
    <main class="mx-auto grid h-[calc(100vh-1rem)] w-full max-w-7xl grid-cols-1 overflow-hidden rounded-3xl border border-base-300/60 bg-base-100/95 shadow-2xl backdrop-blur md:h-[calc(100vh-2rem)] lg:grid-cols-[22rem_1fr]">
      <AgentSidebar
        :agents="room.agents.value"
        :connected-info="room.connectedInfo.value"
        :connection-status="room.connectionStatus.value"
        :event-count="room.events.value.length"
        :is-creating-agent="room.isCreatingAgent.value"
        :status-events="room.statusEvents.value"
        @create-agent="room.createAgent"
        @refresh-agents="room.loadAgents"
        @refresh-events="room.loadEvents"
        @remove-agent="room.removeAgent"
      />

      <ChatPanel
        :chat-events="room.chatEvents.value"
        :error-message="room.errorMessage.value"
        :events="room.events.value"
        :is-loading="room.isLoading.value"
        @refresh-room="room.initializeRoom"
      >
        <MessageComposer
          :is-sending="room.isSending.value"
          @send="room.sendMessage"
        />
      </ChatPanel>
    </main>
  </div>
</template>
