import { Modal } from '../../../components/ui'
import type { FolderNode, LibraryDocument } from '../../../mocks/library'

interface MoveDocumentModalProps {
  document: LibraryDocument | null
  tree: FolderNode[]
  onClose: () => void
  onMove: (folderId: string | null) => void
}

export function MoveDocumentModal({ document, tree, onClose, onMove }: MoveDocumentModalProps) {
  const current = document?.folderId ?? null

  function option(id: string | null, name: string, depth: number) {
    const here = id === current
    return (
      <li key={id ?? 'raiz'} className="border-b border-border">
        <button
          type="button"
          disabled={here}
          onClick={() => onMove(id)}
          style={{ paddingLeft: `${depth * 1.4}rem` }}
          className="flex w-full items-baseline justify-between gap-4 py-2.5 text-left text-xl font-semibold tracking-[-0.035em] text-text-primary transition-colors hover:text-primary disabled:text-primary"
        >
          {here ? `(${name})` : name}
          {here && <span className="text-base font-normal tracking-normal text-text-muted">está aqui</span>}
        </button>
      </li>
    )
  }

  const branch = (node: FolderNode, depth: number): React.ReactNode[] => [option(node.id, node.name, depth), ...(node.children ?? []).flatMap((c) => branch(c, depth + 1))]

  return (
    <Modal open={!!document} onClose={onClose} title="Mover documento" description={document?.title}>
      <ul className="border-t border-border">
        {option(null, 'Biblioteca, fora das pastas', 0)}
        {tree.flatMap((node) => branch(node, 0))}
      </ul>
    </Modal>
  )
}
