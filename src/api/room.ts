import type { Agent, CreateAgentPayload, RoomEvent, SendMessagePayload } from '../types/room'

export const API_BASE = import.meta.env.VITE_API_BASE || ''

export function apiUrl(path: string) {
  return `${API_BASE}${path}`
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(apiUrl(path), {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok || data.success === false) {
    throw new Error(data.message || `请求失败：${response.status}`)
  }

  return data as T
}

export async function fetchAgents() {
  return request<{ agents: Agent[] }>('/api/agents')
}

export async function createAgent(payload: CreateAgentPayload) {
  return request<{ agent: Agent, success: true }>('/api/agents', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function deleteAgent(name: string) {
  return request<{ name: string, success: true }>(`/api/agents/${encodeURIComponent(name)}`, {
    method: 'DELETE',
  })
}

export async function sendRoomMessage(payload: SendMessagePayload) {
  return request<{ agentCount: number, maxRounds: number, message: string, success: true }>('/api/messages', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function fetchEvents() {
  return request<{ events: RoomEvent[] }>('/api/events')
}
