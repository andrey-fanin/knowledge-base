import './toolbar.css'

export function Toolbar(props: {
  connectMode: boolean
  onToggleConnectMode: () => void
  onAddTopic: () => void
  onReset: () => void
}) {
  return (
    <div className="toolbar">
      <div className="toolbar__left">
        <div className="toolbar__brand">База знаний</div>
        <div className="toolbar__hint">Колёсико: зум · ЛКМ по теме: выбрать · Перетаскивание: двигать тему</div>
      </div>
      <div className="toolbar__right">
        <button className="btn" type="button" onClick={props.onAddTopic}>
          + Тема
        </button>
        <button
          className={`btn ${props.connectMode ? 'btn--active' : ''}`}
          type="button"
          onClick={props.onToggleConnectMode}
        >
          Связи
        </button>
        <button className="btn btn--ghost" type="button" onClick={props.onReset}>
          Сброс
        </button>
      </div>
    </div>
  )
}

