import { useState } from 'react'
import { WordField } from '../../../components/page'
import type { FolderNode } from '../../../mocks/library'

export type LibraryView = 'all' | 'favorites' | 'recent'

interface FolderWordsProps {
  tree: FolderNode[]
  /** the selected folder and everything above it, from the top */
  path: FolderNode[]
  view: LibraryView
  favorites: number
  onView: (view: LibraryView) => void
  onSelect: (id: string) => void
  /** null creates it at the top */
  onAdd: (parentId: string | null, name: string) => void
  onRename: (id: string, name: string) => void
  onDelete: (id: string, name: string) => void
}

/** The folders as words. Choosing one opens a line below with what is inside it, so the path stays in sight. */
export function FolderWords({ tree, path, view, favorites, onView, onSelect, onAdd, onRename, onDelete }: FolderWordsProps) {
  const [adding, setAdding] = useState<string | null>(null) // the id of the level that gets a new folder
  const [renaming, setRenaming] = useState(false)
  const current = path.at(-1)
  const levels = [{ parent: null as FolderNode | null, nodes: tree }, ...path.map((p) => ({ parent: p, nodes: p.children ?? [] }))]

  return (
    <nav aria-label="Pastas">
      {levels.map(({ parent, nodes }, depth) => {
        const levelId = parent?.id ?? 'top'
        const isLast = depth === levels.length - 1
        return (
          <div key={levelId} className="pg-words" data-size={depth > 0 ? 'sub' : undefined}>
            {depth === 0 && (
              <>
                {(
                  [
                    ['all', 'Todos'],
                    ['favorites', 'Favoritos'],
                    ['recent', 'Recentes'],
                  ] as const
                ).map(([value, label]) => (
                  <button key={value} type="button" className="pg-word" aria-pressed={!current && view === value} onClick={() => onView(value)}>
                    {label}
                    {value === 'favorites' && favorites > 0 && <sup>{favorites}</sup>}
                  </button>
                ))}
                <span aria-hidden className="pg-word-gap" />
              </>
            )}

            {nodes.map((node) =>
              renaming && node.id === current?.id ? (
                <WordField
                  key={node.id}
                  initial={node.name}
                  label={`Novo nome de ${node.name}`}
                  onCancel={() => setRenaming(false)}
                  onSubmit={(name) => {
                    setRenaming(false)
                    onRename(node.id, name)
                  }}
                />
              ) : (
                <button
                  key={node.id}
                  type="button"
                  className="pg-word"
                  aria-pressed={path.some((p) => p.id === node.id)}
                  onClick={() => {
                    setRenaming(false)
                    setAdding(null)
                    onSelect(node.id)
                  }}
                >
                  {node.name}
                </button>
              ),
            )}

            {adding === levelId ? (
              <WordField
                placeholder="nome da pasta"
                label="Nome da nova pasta"
                onCancel={() => setAdding(null)}
                onSubmit={(name) => {
                  setAdding(null)
                  onAdd(parent?.id ?? null, name)
                }}
              />
            ) : (
              isLast && (
                <span className="pg-word-acts">
                  <button type="button" className="pg-do" onClick={() => setAdding(levelId)} aria-label={parent ? `Nova pasta em ${parent.name}` : 'Nova pasta na raiz'}>
                    Nova pasta
                  </button>
                  {parent && (
                    <>
                      <button type="button" className="pg-do" onClick={() => setRenaming(true)}>
                        Renomear {parent.name}
                      </button>
                      <button type="button" className="pg-do" data-danger onClick={() => onDelete(parent.id, parent.name)}>
                        Excluir {parent.name}
                      </button>
                    </>
                  )}
                </span>
              )
            )}
          </div>
        )
      })}
    </nav>
  )
}
