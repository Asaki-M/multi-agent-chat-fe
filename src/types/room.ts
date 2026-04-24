export interface Agent {
  name: string
  sysPrompt: string
  model?: string
}

export interface StatusRoomEvent {
  id: string
  type: 'status'
  event: 'agent_added' | 'agent_removed' | 'conversation_started' | 'conversation_completed' | 'conversation_failed'
  detail: string
  timestamp: string
}

export interface MessageRoomEvent {
  id: string
  type: 'message'
  from: string
  to: string
  message: string
  round: number
  trigger: 'user' | 'agent' | 'system'
  timestamp: string
}

export interface ReplyRoomEvent {
  id: string
  type: 'reply'
  from: string
  to: string
  round: number
  trigger: 'user' | 'agent' | 'system'
  agentName: string
  text: string
  response: unknown
  timestamp: string
}

export type RoomEvent = StatusRoomEvent | MessageRoomEvent | ReplyRoomEvent
export type ChatRoomEvent = MessageRoomEvent | ReplyRoomEvent
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error'

export interface SseConnectedPayload {
  message: string
  agents: string[]
  eventCount: number
}

export interface CreateAgentPayload {
  name: string
  sysPrompt: string
  model?: string
}

export interface SendMessagePayload {
  message: string
  fromAgentName?: string
  maxRounds?: number
}
