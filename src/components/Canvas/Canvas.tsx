import { useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { KBState, KnowledgeId, TopicId, Vec2 } from '../../domain/types'
import './canvas.css'

type Viewport = {
  scale: number
  offset: Vec2 // screen px of world origin
}

function worldToScreen(p: Vec2, v: Viewport): Vec2 {
  return { x: p.x * v.scale + v.offset.x, y: p.y * v.scale + v.offset.y }
}

function screenToWorld(p: Vec2, v: Viewport): Vec2 {
  return { x: (p.x - v.offset.x) / v.scale, y: (p.y - v.offset.y) / v.scale }
}

function clamp(n: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, n))
}

export function Canvas(props: {
  state: KBState
  selectedTopicId: TopicId | null
  selectedKnowledgeId: KnowledgeId | null
  connectMode: boolean
  connectFrom: TopicId | null
  onTopicClick: (topicId: TopicId) => void
  onTopicDelete: (topicId: TopicId) => void
  onTopicMove: (topicId: TopicId, pos: Vec2) => void
  onTopicTitleChange: (topicId: TopicId, title: string) => void
  onKnowledgeClick: (knowledgeId: KnowledgeId) => void
  onKnowledgeDelete: (knowledgeId: KnowledgeId) => void
  onKnowledgeAdd: (topicId: TopicId) => void
  onKnowledgeRemove: (topicId: TopicId) => void
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [viewport, setViewport] = useState<Viewport>({ scale: 1, offset: { x: 0, y: 0 } })
  const [hoverTopicId, setHoverTopicId] = useState<TopicId | null>(null)
  const [panning, setPanning] = useState(false)
  const [dragTopicId, setDragTopicId] = useState<TopicId | null>(null)
  const dragStart = useRef<{ pointer: Vec2; topicWorld: Vec2; viewport: Viewport } | null>(null)

  const topics = useMemo(() => Object.values(props.state.topics), [props.state.topics])
  const edges = useMemo(() => Object.values(props.state.edges), [props.state.edges])

  function getPointer(e: ReactPointerEvent): Vec2 {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  function onWheel(e: React.WheelEvent) {
    e.preventDefault()
    const target = containerRef.current
    if (!target) return
    const rect = target.getBoundingClientRect()
    const pointer: Vec2 = { x: e.clientX - rect.left, y: e.clientY - rect.top }

    setViewport((v) => {
      const scaleFactor = Math.exp(-e.deltaY * 0.001)
      const nextScale = clamp(v.scale * scaleFactor, 0.35, 2.8)
      const world = screenToWorld(pointer, v)
      const nextOffset = {
        x: pointer.x - world.x * nextScale,
        y: pointer.y - world.y * nextScale,
      }
      return { scale: nextScale, offset: nextOffset }
    })
  }

  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return
    const pointer = getPointer(e)
    const world = screenToWorld(pointer, viewport)
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)

    if (dragTopicId) return
    // пустое место — пан
    setPanning(true)
    dragStart.current = { pointer, topicWorld: world, viewport }
  }

  function onPointerMove(e: React.PointerEvent) {
    const pointer = getPointer(e)

    if (dragTopicId) {
      const start = dragStart.current
      if (!start) return
      const deltaScreen = { x: pointer.x - start.pointer.x, y: pointer.y - start.pointer.y }
      const deltaWorld = { x: deltaScreen.x / start.viewport.scale, y: deltaScreen.y / start.viewport.scale }
      props.onTopicMove(dragTopicId, { x: start.topicWorld.x + deltaWorld.x, y: start.topicWorld.y + deltaWorld.y })
      return
    }

    if (!panning) return
    const start = dragStart.current
    if (!start) return
    const delta = { x: pointer.x - start.pointer.x, y: pointer.y - start.pointer.y }
    setViewport({ ...start.viewport, offset: { x: start.viewport.offset.x + delta.x, y: start.viewport.offset.y + delta.y } })
  }

  function onPointerUp(e: React.PointerEvent) {
    setPanning(false)
    setDragTopicId(null)
    dragStart.current = null
    ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
  }

  return (
    <div className="canvasWrap">
      <div className="canvas" ref={containerRef} onWheel={onWheel} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
        <svg className="edges" width="100%" height="100%">
          {edges.map((e) => {
            const a = props.state.topics[e.a]
            const b = props.state.topics[e.b]
            if (!a || !b) return null
            const sa = worldToScreen(a.position, viewport)
            const sb = worldToScreen(b.position, viewport)
            return <line key={e.id} x1={sa.x} y1={sa.y} x2={sb.x} y2={sb.y} className="edgeLine" />
          })}
        </svg>

        {topics.map((t) => {
          const screen = worldToScreen(t.position, viewport)
          const selected = props.selectedTopicId === t.id
          const connectFrom = props.connectFrom === t.id
          const hovered = hoverTopicId === t.id
          const showKnowledges = hovered || selected
          const knowledgeIds = t.knowledgeIds

          return (
            <div
              key={t.id}
              className={`topic ${selected ? 'topic--selected' : ''} ${connectFrom ? 'topic--from' : ''}`}
              style={{ left: screen.x, top: screen.y, transform: `translate(-50%, -50%) scale(${viewport.scale})` }}
              onMouseEnter={() => setHoverTopicId(t.id)}
              onMouseLeave={() => setHoverTopicId((id) => (id === t.id ? null : id))}
            >
              {showKnowledges ? (
                <div className="topic__ring">
                  {knowledgeIds.map((kid, idx) => {
                    const k = props.state.knowledges[kid]
                    if (!k) return null
                    // Раскладка по окружности вокруг темы:
                    // старт в положении 15:00 (3 часа, справа), далее по часовой стрелке.
                    const n = Math.max(knowledgeIds.length, 1)
                    const startAngle = 0 // 3 o'clock
                    const angle = startAngle + (Math.PI * 2 * idx) / n
                    // Радиус берём с запасом, чтобы плашки не залезали внутрь темы (тема ~100px радиус, плашки ~70-110px)
                    const r = 180
                    const x = Math.cos(angle) * r
                    const y = Math.sin(angle) * r
                    const filled = k.content.trim().length > 0
                    const isSelected = props.selectedKnowledgeId === kid
                    return (
                      <button
                        key={kid}
                        type="button"
                        className={`knowledge ${filled ? 'knowledge--filled' : 'knowledge--empty'} ${isSelected ? 'knowledge--selected' : ''}`}
                        style={{ transform: `translate(${x}px, ${y}px) translate(-50%, -50%)` }}
                        onPointerDown={(ev) => {
                          ev.stopPropagation()
                        }}
                        onClick={(ev) => {
                          ev.stopPropagation()
                          props.onKnowledgeClick(kid)
                        }}
                        title={k.title.trim() || 'Введите заголовок'}
                      >
                        <span className="knowledge__dot" />
                        <span className="knowledge__title">{k.title.trim() || 'Введите заголовок'}</span>
                        <span
                          className="knowledge__del"
                          onPointerDown={(ev) => {
                            ev.stopPropagation()
                          }}
                          onClick={(ev) => {
                            ev.stopPropagation()
                            props.onKnowledgeDelete(kid)
                          }}
                        >
                          ✕
                        </span>
                      </button>
                    )
                  })}
                </div>
              ) : null}

              <div
                className="topic__core"
                onPointerDown={(ev) => {
                  ev.stopPropagation()
                  if (props.connectMode) return
                  const pointer = getPointer(ev)
                  const world = screenToWorld(pointer, viewport)
                  setDragTopicId(t.id)
                  dragStart.current = { pointer, topicWorld: world, viewport }
                }}
                onClick={(ev) => {
                  ev.stopPropagation()
                  props.onTopicClick(t.id)
                }}
              >
                <input
                  className="topic__title"
                  value={t.title}
                  onChange={(e) => props.onTopicTitleChange(t.id, e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                />

                <div className="topic__controls">
                  <button
                    type="button"
                    className="miniBtn"
                    title="Добавить знание"
                    onClick={(ev) => {
                      ev.stopPropagation()
                      props.onKnowledgeAdd(t.id)
                    }}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="miniBtn"
                    title="Удалить последнее знание"
                    onClick={(ev) => {
                      ev.stopPropagation()
                      props.onKnowledgeRemove(t.id)
                    }}
                  >
                    −
                  </button>
                  <button
                    type="button"
                    className="miniBtn miniBtn--danger"
                    title="Удалить тему"
                    onClick={(ev) => {
                      ev.stopPropagation()
                      props.onTopicDelete(t.id)
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {props.connectMode ? (
        <div className="connectHint">
          {props.connectFrom ? 'Выберите вторую тему для связи…' : 'Кликните по теме, затем по другой теме чтобы создать связь.'}
        </div>
      ) : null}
    </div>
  )
}

