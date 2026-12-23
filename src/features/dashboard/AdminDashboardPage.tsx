import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getAdminDashboard } from './api'
import { StatCard } from './components/StatCard'
import { ProgressChart } from './components/ProgressChart'
import { ActivityFeed } from './components/ActivityFeed'
import { RoleBreakdownCard } from './components/RoleBreakdownCard'
import { RecentNoticesCard } from './components/RecentNoticesCard'
import { useAuth } from '../auth/AuthContext'
import { Skeleton } from '../../components/ui'
import { staggerContainer, staggerItem } from '../../lib/motionVariants'

type DashboardData = Awaited<ReturnType<typeof getAdminDashboard>>

export function AdminDashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    getAdminDashboard().then(setData)
  }, [])

  return (
    <div className="mx-auto max-w-[1400px] p-6 lg:p-8">
      <motion.h1
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="page-title"
      >
        Olá, {user?.name.split(' ')[0]}
      </motion.h1>
      <p className="mt-1 text-lg text-text-muted">O resumo da empresa hoje.</p>

      {!data ? (
        <>
          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <Skeleton className="h-80" />
            <Skeleton className="h-80" />
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
        </>
      ) : (
        <>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-5"
          >
            <motion.div variants={staggerItem}>
              <StatCard
                label="Colaboradores cadastrados"
                value={data.stats.colaboradores.value}
              />
            </motion.div>
            <motion.div variants={staggerItem}>
              <StatCard
                label="Procedimentos concluídos"
                value={data.stats.procedimentosConcluidos.value}
              />
            </motion.div>
            <motion.div variants={staggerItem}>
              <StatCard
                label="Documentos publicados"
                value={data.stats.documentosPublicados.value}
              />
            </motion.div>
            <motion.div variants={staggerItem}>
              <StatCard
                label="Progresso médio"
                value={data.stats.progressoMedio.value}
                suffix="%"
              />
            </motion.div>
            <motion.div variants={staggerItem}>
              <StatCard label="Procedimentos em rascunho" value={data.draftProcedures} />
            </motion.div>
          </motion.div>

          <div className="mt-12 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <ProgressChart data={data.progressHistory} />
            <ActivityFeed activity={data.activity} />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <RoleBreakdownCard breakdown={data.roleBreakdown} />
            <RecentNoticesCard notices={data.recentNotices} />
          </div>
        </>
      )}
    </div>
  )
}
