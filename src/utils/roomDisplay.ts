import type { ChatRoomEvent } from '../types/room'

export function formatTime(timestamp: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(timestamp))
}

export function formatDate(timestamp?: string) {
  if (!timestamp) {
    return '暂无事件'
  }

  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp))
}

export function initials(name: string) {
  return name.slice(0, 2).toUpperCase()
}

export function eventAuthor(event: ChatRoomEvent) {
  return event.type === 'reply' ? event.agentName : event.from
}

export function eventContent(event: ChatRoomEvent) {
  return event.type === 'reply' ? event.text : event.message
}

export function isUserEvent(event: ChatRoomEvent) {
  return event.from === 'user' && event.type === 'message'
}
