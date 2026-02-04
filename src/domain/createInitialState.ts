import { newKnowledgeId, newTopicId } from './id'
import type { KBState } from './types'

export function createInitialState(): KBState {
  const topicId = newTopicId()
  const knowledgeId = newKnowledgeId()

  return {
    version: 1,
    topics: {
      [topicId]: {
        id: topicId,
        title: 'Первая тема',
        position: { x: 0, y: 0 },
        knowledgeIds: [knowledgeId],
      },
    },
    knowledges: {
      [knowledgeId]: {
        id: knowledgeId,
        topicId,
        title: 'Знание 1',
        content: '',
      },
    },
    edges: {},
  }
}

