# 前端接入提示词

把下面这段提示词直接给前端项目或前端 AI，用来接这个后端服务：

---

你现在要接入一个多 Agent 聊天后端。请基于下面这份接口文档，完成前端的数据接入、状态管理和 SSE 实时更新逻辑。

## 接口目标

这个后端维护一个全局唯一的 room。

room 的职责：
- 管理多个 agent
- 接收用户消息
- 让多个 agent 在 room 内最多进行 3 轮交流
- 通过 SSE 持续推送事件

你的前端需要支持：
- 查看当前 agent 列表
- 新增 agent，并设置系统提示词 `sysPrompt`
- 删除 agent
- 发送用户消息
- 订阅 SSE 事件流，并实时渲染消息过程
- 查看历史事件

## 基础地址

本地开发默认：

```txt
http://localhost:3000
```

接口前缀：

```txt
/api
```

健康检查：

```txt
GET /health
```

## 接口清单

### 1. 获取 agent 列表

```http
GET /api/agents
```

响应：

```json
{
  "agents": [
    {
      "name": "agentA",
      "sysPrompt": "你是高冷美女",
      "model": "gemini-3-flash-preview"
    }
  ]
}
```

### 2. 创建 agent

```http
POST /api/agents
Content-Type: application/json
```

请求体：

```json
{
  "name": "agentA",
  "sysPrompt": "你是高冷美女，说话克制、疏离、傲娇。",
  "model": "gemini-3-flash-preview"
}
```

说明：
- `name` 必填，必须唯一
- `sysPrompt` 必填
- `model` 可选

成功响应：

```json
{
  "success": true,
  "agent": {
    "name": "agentA",
    "sysPrompt": "你是高冷美女，说话克制、疏离、傲娇。",
    "model": "gemini-3-flash-preview"
  }
}
```

### 3. 删除 agent

```http
DELETE /api/agents/:name
```

成功响应：

```json
{
  "success": true,
  "name": "agentA"
}
```

失败响应：

```json
{
  "success": false,
  "message": "Agent \"agentA\" not found"
}
```

### 4. 发送用户消息并触发对话

```http
POST /api/messages
Content-Type: application/json
```

请求体：

```json
{
  "message": "你们谁更适合陪我聊天？",
  "fromAgentName": "user",
  "maxRounds": 3
}
```

说明：
- `message` 必填
- `fromAgentName` 可选，不传时后端默认按 `user` 处理
- `maxRounds` 可选，后端最大只支持 3

成功响应：

```json
{
  "success": true,
  "message": "Conversation queued",
  "agentCount": 2,
  "maxRounds": 3
}
```

### 5. 获取历史事件

```http
GET /api/events
```

响应：

```json
{
  "events": []
}
```

### 6. SSE 订阅实时事件

```http
GET /api/sse
```

前端请使用 `EventSource` 建立连接。

连接建立后，后端会先发送：

事件名：

```txt
connected
```

数据示例：

```json
{
  "message": "SSE connection established",
  "agents": [
    "agentA",
    "agentB"
  ],
  "eventCount": 12
}
```

## SSE 事件类型

后端会发送以下几类事件。

### `agent_added`

```json
{
  "id": "room_status_xxx",
  "type": "status",
  "event": "agent_added",
  "detail": "Agent \"agentA\" added",
  "timestamp": "2026-04-24T08:00:00.000Z"
}
```

### `agent_removed`

```json
{
  "id": "room_status_xxx",
  "type": "status",
  "event": "agent_removed",
  "detail": "Agent \"agentA\" removed",
  "timestamp": "2026-04-24T08:00:00.000Z"
}
```

### `conversation_started`

```json
{
  "id": "room_status_xxx",
  "type": "status",
  "event": "conversation_started",
  "detail": "Conversation started by \"user\" with 2 agents",
  "timestamp": "2026-04-24T08:00:00.000Z"
}
```

### `conversation_completed`

```json
{
  "id": "room_status_xxx",
  "type": "status",
  "event": "conversation_completed",
  "detail": "Conversation completed after 3 rounds",
  "timestamp": "2026-04-24T08:00:00.000Z"
}
```

### `conversation_failed`

```json
{
  "id": "room_status_xxx",
  "type": "status",
  "event": "conversation_failed",
  "detail": "No agents available in room",
  "timestamp": "2026-04-24T08:00:00.000Z"
}
```

### `message`

表示某个发起方向某个 agent 发出了一条消息。

```json
{
  "id": "room_message_xxx",
  "type": "message",
  "from": "user",
  "to": "agentA",
  "message": "你们谁更适合陪我聊天？",
  "round": 1,
  "trigger": "user",
  "timestamp": "2026-04-24T08:00:00.000Z"
}
```

### `reply`

表示某个 agent 的回复。

```json
{
  "id": "room_reply_xxx",
  "type": "reply",
  "from": "user",
  "to": "agentA",
  "round": 1,
  "trigger": "user",
  "agentName": "agentA",
  "text": "我更适合，因为我会更专注地回应你。",
  "response": {},
  "timestamp": "2026-04-24T08:00:00.000Z"
}
```

说明：
- `response` 是底层模型原始响应对象，前端一般不需要完整展示
- UI 主要展示 `agentName`、`text`、`round`、`timestamp`

## 推荐前端状态结构

建议至少维护这些状态：

```ts
type Agent = {
  name: string
  sysPrompt: string
  model?: string
}

type RoomEvent =
  | {
      id: string
      type: 'status'
      event: 'agent_added' | 'agent_removed' | 'conversation_started' | 'conversation_completed' | 'conversation_failed'
      detail: string
      timestamp: string
    }
  | {
      id: string
      type: 'message'
      from: string
      to: string
      message: string
      round: number
      trigger: 'user' | 'agent' | 'system'
      timestamp: string
    }
  | {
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
```

## 推荐交互流程

前端启动时：

1. 请求 `GET /api/agents`
2. 请求 `GET /api/events`
3. 建立 `GET /api/sse` 连接

用户操作时：

1. 先通过 `POST /api/agents` 添加多个 agent
2. 用户输入消息后调用 `POST /api/messages`
3. 不轮询结果，直接依赖 SSE 持续更新 UI

## EventSource 示例

```ts
const es = new EventSource('http://localhost:3000/api/sse')

es.addEventListener('connected', (event) => {
  const data = JSON.parse((event as MessageEvent).data)
  console.log('connected', data)
})

es.addEventListener('message', (event) => {
  const data = JSON.parse((event as MessageEvent).data)
  console.log('message', data)
})

es.addEventListener('reply', (event) => {
  const data = JSON.parse((event as MessageEvent).data)
  console.log('reply', data)
})

es.addEventListener('agent_added', (event) => {
  const data = JSON.parse((event as MessageEvent).data)
  console.log('agent_added', data)
})

es.addEventListener('conversation_started', (event) => {
  const data = JSON.parse((event as MessageEvent).data)
  console.log('conversation_started', data)
})

es.addEventListener('conversation_completed', (event) => {
  const data = JSON.parse((event as MessageEvent).data)
  console.log('conversation_completed', data)
})

es.addEventListener('conversation_failed', (event) => {
  const data = JSON.parse((event as MessageEvent).data)
  console.log('conversation_failed', data)
})
```

## 前端实现要求

请基于以上接口完成前端接入，并满足这些要求：

- 用一个 agent 管理面板支持新增、删除、查看 agent
- 用一个聊天区展示用户消息、系统状态消息、agent 回复
- SSE 到来的事件要实时插入聊天流
- `reply` 事件要按 `round + timestamp` 展示
- 发送消息后不要轮询，完全依赖 SSE 驱动界面更新
- 允许用户自定义多个 agent 的 `name` 和 `sysPrompt`
- 把错误响应和 `conversation_failed` 事件展示出来
- UI 层不要假设只有“高冷美女/热情美女”这种场景，所有 agent 都必须是通用可配置的

---

如果你是前端 AI，请直接根据这份文档生成接入代码，不要再臆造后端接口。
