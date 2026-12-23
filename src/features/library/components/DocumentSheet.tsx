import { useEffect, useState } from 'react'
import { FilePreview, Modal } from '../../../components/ui'
import { formatLocalDate } from '../../../lib/formatDate'
import type { LibraryDocument } from '../../../mocks/library'
import { docTypeName } from '../docTypes'
import './document-sheet.css'

function formatDate(iso: string) {
  return formatLocalDate(iso, { day: 'numeric', month: 'long', year: 'numeric' })
}

interface DocumentSheetProps {
  document: LibraryDocument | null
  onClose: () => void
  onToggleFavorite: (id: string) => void
  onEdit: () => void
  onMove: () => void
  onDelete: () => void
}

export function DocumentSheet({ document, onClose, onToggleFavorite, onEdit, onMove, onDelete }: DocumentSheetProps) {
  // what was open stays on the sheet while it slides out
  const [shown, setShown] = useState(document)
  useEffect(() => {
    if (document) setShown(document)
  }, [document])
  const doc = document ?? shown
  if (!doc) return null

  return (
    <Modal
      side
      open={!!document}
      onClose={onClose}
      label={doc.title}
      headerAction={
        <button type="button" className="pg-do" aria-pressed={doc.favorite} onClick={() => onToggleFavorite(doc.id)}>
          {doc.favorite ? 'Tirar dos favoritos' : 'Favoritar'}
        </button>
      }
    >
      <h2 className="sheet-call">
        Documento(<i>{doc.title}</i>)
      </h2>
      <p className="sheet-result">
        <i aria-hidden>=</i> {docTypeName[doc.type]}, por {doc.author}
      </p>

      {doc.fileUrl && doc.type !== 'doc' && doc.type !== 'sheet' && <FilePreview kind={doc.type} url={doc.fileUrl} name={doc.title} />}

      {doc.externalLinks && doc.externalLinks.length > 0 && (
        <>
          <h3>Links</h3>
          <ul className="sheet-links">
            {doc.externalLinks.map((link, i) => (
              <li key={i}>
                <a href={link.url} target="_blank" rel="noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      <Versions key={doc.id} document={doc} />

      <div className="sheet-foot">
        <div>
          <button type="button" className="pg-do" onClick={onEdit}>
            Editar
          </button>
          <button type="button" className="pg-do" onClick={onMove}>
            Mover de pasta
          </button>
        </div>
        <button type="button" className="pg-do" data-danger onClick={onDelete}>
          Excluir documento
        </button>
      </div>
    </Modal>
  )
}

/** The version in use is the big one; the older ones wait beside it and take its place when chosen. */
function Versions({ document }: { document: LibraryDocument }) {
  const [at, setAt] = useState(0)
  const count = document.history.length
  // a new version arrives while the sheet is open
  useEffect(() => setAt(0), [count])
  const entry = document.history[Math.min(at, count - 1)]
  if (!entry) return null

  return (
    <section className="doc-versions" aria-label="Histórico de versões">
      <div className="doc-versions-now" key={entry.version}>
        <b>{entry.version}</b>
        <div>
          <p>{entry.note}</p>
          <span>
            {entry.author}, {formatDate(entry.date)}
          </span>
        </div>
      </div>
      {count > 1 && (
        <div role="group" aria-label="Escolher versão" className="doc-versions-list">
          {document.history.map((h, i) => (
            <button key={h.version} type="button" className="pg-word" aria-pressed={i === at} onClick={() => setAt(i)}>
              {h.version}
              {i === 0 && <sup>atual</sup>}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
