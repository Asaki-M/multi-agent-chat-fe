import type { Agent, ConnectionStatus, CreateAgentPayload, RoomEvent, SendMessagePayload, SseConnectedPayload, StatusRoomEvent } from '../types/room'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { apiUrl, createAgent as createAgentRequest, deleteAgent, fetchAgents, fetchEvents, sendRoomMessage } from '../api/room'

const MAX_VISIBLE_EVENTS = 200
const ROOM_EVENT_NAMES = [
  'agent_added',
  'agent_removed',
  'conversation_started',
  'conversation_completed',
  'conversation_failed',
  'message',
  'reply',
]

export function useRoom() {
  const agents = ref<Agent[]>([])
  const events = ref<RoomEvent[]>([])
  const isLoading = ref(false)
  const isSending = ref(false)
  const isCreatingAgent = ref(false)
  const connectionStatus = ref<ConnectionStatus>('connecting')
  const connectedInfo = ref<SseConnectedPayload | null>(null)
  const errorMessage = ref('')

  let eventSource: EventSource | null = null

  const visibleEvents = computed(() => events.value.slice(-MAX_VISIBLE_EVENTS))
  const chatEvents = computed(() => visibleEvents.value.filter(event => event.type === 'message' || event.type === 'reply'))
  const statusEvents = computed(() => visibleEvents.value.filter((event): event is StatusRoomEvent => event.type === 'status').slice(-12).reverse())

  async function loadAgents() {
    const data = await fetchAgents()
    agents.value = data.agents
  }

  async function loadEvents() {
    const data = await fetchEvents()
    events.value = dedupeEvents(data.events)
  }

  async function initializeRoom() {
    isLoading.value = true
    errorMessage.value = ''

    try {
      await Promise.all([loadAgents(), loadEvents()])
      connectSse()
    }
    catch (error) {
      errorMessage.value = getErrorMessage(error)
      connectionStatus.value = 'error'
    }
    finally {
      isLoading.value = false
    }
  }

  async function createAgent(payload: CreateAgentPayload) {
    isCreatingAgent.value = true
    errorMessage.value = ''

    try {
      await createAgentRequest(payload)
      await loadAgents()
    }
    catch (error) {
      setError(error)
      throw error
    }
    finally {
      isCreatingAgent.value = false
    }
  }

  async function removeAgent(name: string) {
    errorMessage.value = ''

    try {
      await deleteAgent(name)
      agents.value = agents.value.filter(agent => agent.name !== name)
    }
    catch (error) {
      setError(error)
    }
  }

  async function sendMessage(payload: SendMessagePayload) {
    isSending.value = true
    errorMessage.value = ''

    try {
      await sendRoomMessage({
        ...payload,
        fromAgentName: payload.fromAgentName || 'user',
        maxRounds: clampMaxRounds(payload.maxRounds),
      })
    }
    catch (error) {
      setError(error)
      throw error
    }
    finally {
      isSending.value = false
    }
  }

  function connectSse() {
    eventSource?.close()
    connectionStatus.value = 'connecting'

    eventSource = new EventSource(apiUrl('/api/sse'))

    eventSource.addEventListener('open', () => {
      connectionStatus.value = 'connected'
    })

    eventSource.addEventListener('connected', (event) => {
      connectedInfo.value = parseEventData<SseConnectedPayload>(event.data)
      connectionStatus.value = 'connected'
    })

    ROOM_EVENT_NAMES.forEach((eventName) => {
      eventSource?.addEventListener(eventName, (event) => {
        appendEvent(parseEventData<RoomEvent>(event.data))

        if (eventName === 'agent_added' || eventName === 'agent_removed') {
          void loadAgents().catch(setError)
        }
      })
    })

    eventSource.addEventListener('message', (event) => {
      const roomEvent = parseEventData<RoomEvent>(event.data)
      if (roomEvent?.type) {
        appendEvent(roomEvent)
      }
    })

    eventSource.addEventListener('error', () => {
      connectionStatus.value = 'error'
    })
  }

  function appendEvent(event: RoomEvent | null) {
    if (!event?.id) {
      return
    }

    events.value = dedupeEvents([...events.value, event])
  }

  function setError(error: unknown) {
    errorMessage.value = getErrorMessage(error)
  }

  onMounted(initializeRoom)

  onUnmounted(() => {
    eventSource?.close()
  })

  return {
    agents,
    chatEvents,
    connectedInfo,
    connectionStatus,
    createAgent,
    errorMessage,
    events,
    initializeRoom,
    isCreatingAgent,
    isLoading,
    isSending,
    loadAgents,
    loadEvents,
    removeAgent,
    sendMessage,
    statusEvents,
  }
}

function dedupeEvents(roomEvents: RoomEvent[]) {
  const byId = new Map<string, RoomEvent>()
  roomEvents.forEach((event) => {
    if (event?.id) {
      byId.set(event.id, event)
    }
  })

  return [...byId.values()].sort((first, second) => new Date(first.timestamp).getTime() - new Date(second.timestamp).getTime())
}

function parseEventData<T>(data: string): T | null {
  try {
    return JSON.parse(data) as T
  }
  catch {
    return null
  }
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : '发生未知错误'
}

function clampMaxRounds(maxRounds = 3) {
  return Math.min(Math.max(maxRounds, 1), 3)
}
