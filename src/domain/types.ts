export type TopicId = string & { readonly __brand: 'TopicId' }
export type KnowledgeId = string & { readonly __brand: 'KnowledgeId' }
export type EdgeId = string & { readonly __brand: 'EdgeId' }

export type Vec2 = { x: number; y: number }

export type Topic = {
  id: TopicId
  title: string
  position: Vec2
  knowledgeIds: KnowledgeId[]
}

export type Knowledge = {
  id: KnowledgeId
  topicId: TopicId
  title: string
  content: string
}

export type Edge = {
  id: EdgeId
  a: TopicId
  b: TopicId
}

export type KBState = {
  version: 1
  topics: Record<TopicId, Topic>
  knowledges: Record<KnowledgeId, Knowledge>
  edges: Record<EdgeId, Edge>
}

export type KBStatePersisted = KBState

