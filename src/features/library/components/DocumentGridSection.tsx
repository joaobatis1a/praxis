import { motion } from 'framer-motion'
import { staggerContainer, staggerItem } from '../../../lib/motionVariants'
import type { LibraryDocument } from '../../../mocks/library'
import { DocumentCard } from './DocumentCard'

export function DocumentGridSection({
  title,
  documents,
  onOpen,
  onToggleFavorite,
  onEdit,
  onMove,
  onDelete,
}: {
  title: string
  documents: LibraryDocument[]
  onOpen: (doc: LibraryDocument) => void
  onToggleFavorite: (id: string) => void
  onEdit: (doc: LibraryDocument) => void
  onMove: (doc: LibraryDocument) => void
  onDelete: (doc: LibraryDocument) => void
}) {
  if (documents.length === 0) return null

  return (
    <section>
      <h2 className="text-sm font-semibold text-text-primary">{title}</h2>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4"
      >
        {documents.map((doc) => (
          <motion.div key={doc.id} variants={staggerItem}>
            <DocumentCard
              document={doc}
              onOpen={() => onOpen(doc)}
              onToggleFavorite={() => onToggleFavorite(doc.id)}
              onEdit={() => onEdit(doc)}
              onMove={() => onMove(doc)}
              onDelete={() => onDelete(doc)}
            />
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}
