import { useMemo } from 'react'
import type { Knowledge, Topic } from '../../domain/types'
import './editorPanel.css'

export function EditorPanel(props: {
  topic: Topic | null
  knowledge: Knowledge | null
  onClose: () => void
  onKnowledgeTitleChange: (id: Knowledge['id'], title: string) => void
  onKnowledgeContentChange: (id: Knowledge['id'], content: string) => void
}) {
  const header = useMemo(() => {
    if (!props.knowledge) return 'Выберите знание'
    return props.topic ? `${props.topic.title} → ${props.knowledge.title}` : props.knowledge.title
  }, [props.knowledge, props.topic])

  return (
    <aside className={`panel ${props.knowledge ? 'panel--open' : ''}`}>
      <div className="panel__header">
        <div className="panel__title">{header}</div>
        <button className="panel__close" type="button" onClick={props.onClose} aria-label="Закрыть">
          ✕
        </button>
      </div>

      {props.knowledge ? (
        <div className="panel__body">
          <label className="panel__label">
            Заголовок
            <input
              className="panel__input"
              autoFocus
              value={props.knowledge.title}
              placeholder="Введите заголовок (обязательно)"
              onChange={(e) => props.onKnowledgeTitleChange(props.knowledge!.id, e.target.value)}
            />
          </label>

          <label className="panel__label">
            Текст
            <textarea
              className="panel__textarea"
              value={props.knowledge.content}
              onChange={(e) => props.onKnowledgeContentChange(props.knowledge!.id, e.target.value)}
              placeholder="Заполните знание..."
            />
          </label>
          <div className="panel__note">Сохранение происходит автоматически (локально).</div>
          {props.knowledge.title.trim().length === 0 ? (
            <div className="panel__warn">Нужно заполнить заголовок знания.</div>
          ) : null}
        </div>
      ) : (
        <div className="panel__empty">Кликните по маленькому шарику-знанию вокруг темы.</div>
      )}
    </aside>
  )
}

