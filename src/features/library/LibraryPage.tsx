import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import type { FolderNode, LibraryDocument } from '../../mocks/library'
import { Counted, Page, PageCall, Row, Rows, RowsWaiting, SearchArg } from '../../components/page'
import { Button, ConfirmDialog, useToast } from '../../components/ui'
import { shortDate } from '../../lib/formatDate'
import { useAuth } from '../auth/AuthContext'
import {
  addCategory,
  addFolder,
  createDocument,
  deleteDocument,
  deleteFolder,
  getDocumentsInFolder,
  getFolderDeleteImpact,
  getFolderPath,
  getFolderTree,
  listDocuments,
  moveDocument,
  renameFolder,
  toggleFavorite,
  updateDocument,
} from './api'
import { DocumentFormModal, inferTypeFromFilename, stripExtension, type DocumentFormValues } from './components/DocumentFormModal'
import { DocumentSheet } from './components/DocumentSheet'
import { FolderWords, type LibraryView } from './components/FolderWords'
import { MoveDocumentModal } from './components/MoveDocumentModal'
import { docTypeName } from './docTypes'

const RECENT = 6

const scopeOf: Record<LibraryView, string> = { all: 'buscar', favorites: 'favoritos', recent: 'recentes' }

type DocFormState = { mode: 'create' } | { mode: 'edit'; doc: LibraryDocument } | null

export function LibraryPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const asked = (useLocation().state as { open?: string } | null)?.open
  const [docs, setDocs] = useState<LibraryDocument[]>([])
  const [tree, setTree] = useState<FolderNode[]>([])
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null)
  const [view, setView] = useState<LibraryView>('all')
  const [search, setSearch] = useState('')
  const [openDoc, setOpenDoc] = useState<LibraryDocument | null>(null)
  const [docForm, setDocForm] = useState<DocFormState>(null)
  const [deletingDoc, setDeletingDoc] = useState<LibraryDocument | null>(null)
  const [movingDoc, setMovingDoc] = useState<LibraryDocument | null>(null)
  const [deletingFolder, setDeletingFolder] = useState<{ id: string; name: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([listDocuments(), getFolderTree()]).then(([docsData, treeData]) => {
      setDocs(docsData)
      setTree(treeData)
      setLoading(false)
      // the start page can send here with a document to open
      if (asked) setOpenDoc(docsData.find((d) => d.id === asked) ?? null)
    })
  }, [asked])

  const favorites = docs.filter((d) => d.favorite)

  const visibleDocs = useMemo(() => {
    let base = docs
    if (selectedFolder) base = getDocumentsInFolder(selectedFolder, tree, docs)
    else if (view === 'favorites') base = docs.filter((d) => d.favorite)
    else if (view === 'recent') base = [...docs].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)).slice(0, RECENT)
    const q = search.trim().toLowerCase()
    return q ? base.filter((d) => d.title.toLowerCase().includes(q)) : base
  }, [docs, tree, selectedFolder, view, search])

  async function handleToggleFavorite(id: string) {
    const updated = await toggleFavorite(id)
    setDocs((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))
    setOpenDoc((prev) => (prev && prev.id === updated.id ? updated : prev))
    toast(updated.favorite ? `${updated.title} adicionado aos favoritos.` : `${updated.title} removido dos favoritos.`)
  }

  async function handleDocFormSubmit(values: DocumentFormValues) {
    try {
      if (docForm?.mode === 'edit') {
        const updated = await updateDocument(docForm.doc.id, values)
        setDocs((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))
        setOpenDoc((prev) => (prev && prev.id === updated.id ? updated : prev))
        toast(`${updated.title} foi atualizado.`)
      } else {
        const newDoc = await createDocument({ ...values, folderId: selectedFolder, author: user?.name ?? 'Você' })
        setDocs((prev) => [newDoc, ...prev])
        toast(`${newDoc.title} foi criado.`)
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível salvar o documento.', 'error')
      throw err
    }
  }

  async function handleDocFormSubmitBatch(files: File[]) {
    try {
      const created: LibraryDocument[] = []
      for (const file of files) {
        const doc = await createDocument({
          title: stripExtension(file.name),
          type: inferTypeFromFilename(file.name),
          folderId: selectedFolder,
          author: user?.name ?? 'Você',
          file,
        })
        created.push(doc)
      }
      setDocs((prev) => [...created, ...prev])
      toast(`${created.length} documentos foram criados.`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível salvar um dos documentos.', 'error')
      throw err
    }
  }

  async function handleDeleteDocument() {
    if (!deletingDoc) return
    await deleteDocument(deletingDoc.id)
    setDocs((prev) => prev.filter((d) => d.id !== deletingDoc.id))
    setOpenDoc(null)
    toast(`${deletingDoc.title} foi excluído.`, 'error')
  }

  async function handleMoveDocument(folderId: string | null) {
    if (!movingDoc) return
    try {
      const updated = await moveDocument(movingDoc.id, folderId)
      setDocs((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))
      setOpenDoc((prev) => (prev && prev.id === updated.id ? updated : prev))
      setMovingDoc(null)
      toast(folderId ? `${updated.title} foi movido.` : `${updated.title} foi movido para a raiz da biblioteca.`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível mover o documento.', 'error')
    }
  }

  async function handleAddFolder(parentId: string | null, name: string) {
    try {
      setTree(parentId ? await addFolder(parentId, name) : await addCategory(name))
      toast(`Pasta "${name}" criada.`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível criar a pasta.', 'error')
    }
  }

  async function handleRenameFolder(id: string, name: string) {
    try {
      const updated = await renameFolder(id, name)
      setTree(updated)
      toast(`Pasta renomeada para "${name}".`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Não foi possível renomear a pasta.', 'error')
    }
  }

  async function handleDeleteFolder() {
    if (!deletingFolder) return
    const { tree: updatedTree, docs: updatedDocs } = await deleteFolder(deletingFolder.id)
    setTree(updatedTree)
    setDocs(updatedDocs)
    if (selectedFolder === deletingFolder.id) setSelectedFolder(null)
    toast(`"${deletingFolder.name}" foi excluída.`, 'error')
  }

  const impact = deletingFolder ? getFolderDeleteImpact(deletingFolder.id, tree, docs) : null
  const path = selectedFolder ? getFolderPath(selectedFolder, tree) : []
  const folderName = path.at(-1)?.name
  const locationLabel = path.length ? path.map((n) => n.name).join(', ') : 'Biblioteca, fora das pastas'
  const scope = folderName ?? scopeOf[view]

  return (
    <Page>
      <PageCall
        name="Biblioteca"
        arg={<SearchArg value={search} onChange={setSearch} scope={scope} label={folderName ? `Buscar em ${folderName}` : 'Buscar documentos'} />}
        actions={<Button onClick={() => setDocForm({ mode: 'create' })}>Novo documento</Button>}
      >
        {loading ? <span>carregando</span> : <Counted value={visibleDocs.length} one="documento" many="documentos" />}
        {search && scope !== 'buscar' && <span className="text-text-muted">em {scope}</span>}
      </PageCall>

      <FolderWords
        tree={tree}
        path={path}
        view={view}
        favorites={favorites.length}
        onView={(next) => {
          setSelectedFolder(null)
          setView(next)
        }}
        onSelect={(id) => {
          setView('all')
          // choosing the open folder again goes back one level
          setSelectedFolder(id === selectedFolder ? (path.at(-2)?.id ?? null) : id)
        }}
        onAdd={handleAddFolder}
        onRename={handleRenameFolder}
        onDelete={(id, name) => setDeletingFolder({ id, name })}
      />

      {loading ? (
        <RowsWaiting rows={8} />
      ) : visibleDocs.length === 0 ? (
        <p className="pg-none">
          {search ? (
            <>
              Nada com “{search}” aqui.{' '}
              <button type="button" onClick={() => setSearch('')}>
                Limpar a busca
              </button>
            </>
          ) : view === 'favorites' ? (
            'Nenhum favorito ainda. Abra um documento e escolha Favoritar.'
          ) : (
            <>
              Nenhum documento aqui.{' '}
              <button type="button" onClick={() => setDocForm({ mode: 'create' })}>
                Criar o primeiro
              </button>
            </>
          )}
        </p>
      ) : (
        <Rows label="Documentos" cols="4.2rem 5.8rem 2.4rem 8.2rem 4.2rem">
          {visibleDocs.map((doc, i) => (
            <Row
              key={doc.id}
              index={i}
              title={doc.title}
              onOpen={() => setOpenDoc(doc)}
              facts={
                <>
                  <b>{doc.favorite && 'favorito'}</b>
                  <span>{docTypeName[doc.type]}</span>
                  <span>{doc.history[0]?.version ?? 'v1'}</span>
                  <span>{doc.author}</span>
                  <span>{shortDate(doc.updatedAt)}</span>
                </>
              }
              actions={[
                {
                  label: doc.favorite ? 'Desfavoritar' : 'Favoritar',
                  about: doc.favorite ? `Tirar ${doc.title} dos favoritos` : `Favoritar ${doc.title}`,
                  onClick: () => handleToggleFavorite(doc.id),
                },
                { label: 'Editar', about: `Editar ${doc.title}`, onClick: () => setDocForm({ mode: 'edit', doc }) },
                { label: 'Mover', about: `Mover ${doc.title}`, onClick: () => setMovingDoc(doc) },
                { label: 'Excluir', about: `Excluir ${doc.title}`, onClick: () => setDeletingDoc(doc), danger: true },
              ]}
            />
          ))}
        </Rows>
      )}

      <DocumentSheet
        document={openDoc}
        onClose={() => setOpenDoc(null)}
        onToggleFavorite={handleToggleFavorite}
        onEdit={() => openDoc && setDocForm({ mode: 'edit', doc: openDoc })}
        onMove={() => setMovingDoc(openDoc)}
        onDelete={() => setDeletingDoc(openDoc)}
      />

      <DocumentFormModal
        open={!!docForm}
        onClose={() => setDocForm(null)}
        onSubmit={handleDocFormSubmit}
        onSubmitBatch={handleDocFormSubmitBatch}
        folderLabel={locationLabel}
        initialData={
          docForm?.mode === 'edit'
            ? {
                title: docForm.doc.title,
                type: docForm.doc.type,
                fileName: docForm.doc.fileName,
                externalLinks: docForm.doc.externalLinks,
              }
            : undefined
        }
      />

      <MoveDocumentModal document={movingDoc} tree={tree} onClose={() => setMovingDoc(null)} onMove={handleMoveDocument} />

      <ConfirmDialog
        open={!!deletingDoc}
        onClose={() => setDeletingDoc(null)}
        onConfirm={handleDeleteDocument}
        title="Excluir documento"
        description={`Tem certeza que deseja excluir "${deletingDoc?.title}"? Essa ação não pode ser desfeita.`}
        confirmLabel="Excluir"
      />

      <ConfirmDialog
        open={!!deletingFolder}
        onClose={() => setDeletingFolder(null)}
        onConfirm={handleDeleteFolder}
        title={`Excluir "${deletingFolder?.name}"?`}
        description={
          impact && (impact.folderCount > 0 || impact.documentCount > 0)
            ? `Esta pasta contém ${impact.documentCount} documento(s) e ${impact.folderCount} subpasta(s). Tudo será excluído junto. Essa ação não pode ser desfeita.`
            : 'Essa ação não pode ser desfeita.'
        }
        confirmLabel="Excluir"
      />
    </Page>
  )
}
