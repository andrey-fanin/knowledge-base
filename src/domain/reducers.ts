import { newEdgeId, newKnowledgeId, newTopicId } from './id'
import type { EdgeId, KBState, KnowledgeId, TopicId, Vec2 } from './types'

function clone<T>(v: T): T {
  return structuredClone(v)
}

function edgeKey(a: TopicId, b: TopicId): string {
  return a < b ? `${a}__${b}` : `${b}__${a}`
}

export function addTopic(state: KBState, input: { x: number; y: number; title: string }): KBState {
  const next = clone(state)
  const id = newTopicId()
  next.topics[id] = { id, title: input.title.trim() || 'Тема', position: { x: input.x, y: input.y }, knowledgeIds: [] }
  return next
}

export function deleteTopic(state: KBState, topicId: TopicId): KBState {
  const next = clone(state)
  const topic = next.topics[topicId]
  if (!topic) return state

  // удалить знания темы
  for (const kId of topic.knowledgeIds) {
    delete next.knowledges[kId]
  }
  delete next.topics[topicId]

  // удалить связи с темой
  for (const edgeId of Object.keys(next.edges) as EdgeId[]) {
    const e = next.edges[edgeId]
    if (!e) continue
    if (e.a === topicId || e.b === topicId) delete next.edges[edgeId]
  }

  return next
}

export function moveTopic(state: KBState, topicId: TopicId, position: Vec2): KBState {
  const topic = state.topics[topicId]
  if (!topic) return state
  const next = clone(state)
  next.topics[topicId] = { ...topic, position }
  return next
}

export function setTopicTitle(state: KBState, topicId: TopicId, title: string): KBState {
  const topic = state.topics[topicId]
  if (!topic) return state
  const next = clone(state)
  next.topics[topicId] = { ...topic, title }
  return next
}

export function addKnowledgeToTopic(state: KBState, topicId: TopicId): KBState {
  const topic = state.topics[topicId]
  if (!topic) return state
  const next = clone(state)
  const id = newKnowledgeId()
  next.knowledges[id] = { id, topicId, title: `Знание ${topic.knowledgeIds.length + 1}`, content: '' }
  next.topics[topicId] = { ...topic, knowledgeIds: [...topic.knowledgeIds, id] }
  return next
}

export function addKnowledgeToTopicWithId(
  state: KBState,
  topicId: TopicId,
): { state: KBState; knowledgeId: KnowledgeId | null } {
  const topic = state.topics[topicId]
  if (!topic) return { state, knowledgeId: null }

  const next = clone(state)
  const id = newKnowledgeId()
  next.knowledges[id] = { id, topicId, title: '', content: '' }
  next.topics[topicId] = { ...topic, knowledgeIds: [...topic.knowledgeIds, id] }
  return { state: next, knowledgeId: id }
}

export function removeKnowledgeFromTopic(state: KBState, topicId: TopicId): KBState {
  const topic = state.topics[topicId]
  if (!topic) return state
  if (topic.knowledgeIds.length === 0) return state
  const next = clone(state)
  const last = topic.knowledgeIds[topic.knowledgeIds.length - 1]
  next.topics[topicId] = { ...topic, knowledgeIds: topic.knowledgeIds.slice(0, -1) }
  delete next.knowledges[last]
  return next
}

export function deleteKnowledge(state: KBState, knowledgeId: KnowledgeId): KBState {
  const k = state.knowledges[knowledgeId]
  if (!k) return state
  const topic = state.topics[k.topicId]
  const next = clone(state)
  delete next.knowledges[knowledgeId]
  if (topic) {
    next.topics[k.topicId] = { ...topic, knowledgeIds: topic.knowledgeIds.filter((id) => id !== knowledgeId) }
  }
  return next
}

export function setKnowledgeTitle(state: KBState, knowledgeId: KnowledgeId, title: string): KBState {
  const k = state.knowledges[knowledgeId]
  if (!k) return state
  const next = clone(state)
  next.knowledges[knowledgeId] = { ...k, title }
  return next
}

export function setKnowledgeContent(state: KBState, knowledgeId: KnowledgeId, content: string): KBState {
  const k = state.knowledges[knowledgeId]
  if (!k) return state
  const next = clone(state)
  next.knowledges[knowledgeId] = { ...k, content }
  return next
}

export function connectTopics(state: KBState, a: TopicId, b: TopicId): KBState {
  if (a === b) return state
  const next = clone(state)

  // не дублируем связь
  const key = edgeKey(a, b)
  for (const edgeId of Object.keys(next.edges) as EdgeId[]) {
    const e = next.edges[edgeId]
    if (!e) continue
    if (edgeKey(e.a, e.b) === key) return state
  }

  const id = newEdgeId()
  next.edges[id] = { id, a, b }
  return next
}

