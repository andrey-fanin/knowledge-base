import { useEffect, useMemo, useState } from 'react'
import { Canvas } from './components/Canvas/Canvas'
import { EditorPanel } from './components/EditorPanel/EditorPanel'
import { Toolbar } from './components/Toolbar/Toolbar'
import type { KBState, KnowledgeId, TopicId } from './domain/types'
import { createInitialState } from './domain/createInitialState'
import { loadState, saveState } from './domain/storage'
import {
  addKnowledgeToTopicWithId,
  addTopic,
  connectTopics,
  deleteKnowledge,
  deleteTopic,
  moveTopic,
  removeKnowledgeFromTopic,
  setKnowledgeContent,
  setKnowledgeTitle,
  setTopicTitle,
} from './domain/reducers'

export default function App() {
  const [state, setState] = useState<KBState>(() => loadState() ?? createInitialState())
  const [selectedTopicId, setSelectedTopicId] = useState<TopicId | null>(null)
  const [selectedKnowledgeId, setSelectedKnowledgeId] = useState<KnowledgeId | null>(null)
  const [connectMode, setConnectMode] = useState(false)
  const [connectFrom, setConnectFrom] = useState<TopicId | null>(null)

  useEffect(() => {
    saveState(state)
  }, [state])

  const selectedKnowledge = useMemo(() => {
    if (!selectedKnowledgeId) return null
    return state.knowledges[selectedKnowledgeId] ?? null
  }, [selectedKnowledgeId, state.knowledges])

  const selectedTopic = useMemo(() => {
    if (!selectedTopicId) return null
    return state.topics[selectedTopicId] ?? null
  }, [selectedTopicId, state.topics])

  return (
    <div className="app">
      <Toolbar
        connectMode={connectMode}
        onToggleConnectMode={() => {
          setConnectMode((v) => !v)
          setConnectFrom(null)
        }}
        onAddTopic={() => {
          setState((s) => addTopic(s, { x: 0, y: 0, title: `Тема ${Object.keys(s.topics).length + 1}` }))
        }}
        onReset={() => {
          setSelectedKnowledgeId(null)
          setSelectedTopicId(null)
          setConnectMode(false)
          setConnectFrom(null)
          setState(createInitialState())
        }}
      />

      <div className="workspace">
        <Canvas
          state={state}
          selectedTopicId={selectedTopicId}
          selectedKnowledgeId={selectedKnowledgeId}
          connectMode={connectMode}
          connectFrom={connectFrom}
          onTopicClick={(topicId) => {
            setSelectedKnowledgeId(null)
            setSelectedTopicId(topicId)

            if (!connectMode) return
            if (!connectFrom) {
              setConnectFrom(topicId)
              return
            }
            if (connectFrom === topicId) return
            setState((s) => connectTopics(s, connectFrom, topicId))
            setConnectFrom(null)
          }}
          onTopicDelete={(topicId) => {
            setSelectedKnowledgeId((kid) => {
              if (!kid) return null
              const k = state.knowledges[kid]
              if (!k) return null
              return k.topicId === topicId ? null : kid
            })
            setSelectedTopicId((tid) => (tid === topicId ? null : tid))
            setState((s) => deleteTopic(s, topicId))
          }}
          onTopicMove={(topicId, pos) => setState((s) => moveTopic(s, topicId, pos))}
          onTopicTitleChange={(topicId, title) => setState((s) => setTopicTitle(s, topicId, title))}
          onKnowledgeClick={(knowledgeId) => {
            setSelectedKnowledgeId(knowledgeId)
            const k = state.knowledges[knowledgeId]
            if (k) setSelectedTopicId(k.topicId)
          }}
          onKnowledgeDelete={(knowledgeId) => {
            setSelectedKnowledgeId((kid) => (kid === knowledgeId ? null : kid))
            setState((s) => deleteKnowledge(s, knowledgeId))
          }}
          onKnowledgeAdd={(topicId) => {
            setState((s) => {
              const res = addKnowledgeToTopicWithId(s, topicId)
              if (res.knowledgeId) {
                setSelectedTopicId(topicId)
                setSelectedKnowledgeId(res.knowledgeId)
              }
              return res.state
            })
          }}
          onKnowledgeRemove={(topicId) => setState((s) => removeKnowledgeFromTopic(s, topicId))}
        />

        <EditorPanel
          topic={selectedTopic}
          knowledge={selectedKnowledge}
          onClose={() => setSelectedKnowledgeId(null)}
          onKnowledgeTitleChange={(id, title) => setState((s) => setKnowledgeTitle(s, id, title))}
          onKnowledgeContentChange={(id, content) => setState((s) => setKnowledgeContent(s, id, content))}
        />
      </div>
    </div>
  )
}

