import type { EdgeId, KnowledgeId, TopicId } from './types'

function randomId(): string {
  // достаточно для локального прототипа; при желании можно заменить на crypto.randomUUID()
  return Math.random().toString(16).slice(2) + Date.now().toString(16)
}

export function newTopicId(): TopicId {
  return `t_${randomId()}` as TopicId
}

export function newKnowledgeId(): KnowledgeId {
  return `k_${randomId()}` as KnowledgeId
}

export function newEdgeId(): EdgeId {
  return `e_${randomId()}` as EdgeId
}

