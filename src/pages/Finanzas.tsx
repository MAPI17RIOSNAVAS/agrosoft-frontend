import { useState } from 'react'
import type { MetaProduccion, Transaccion } from '../data/finanzas'
import GoalsView from '../components/finanzas/GoalsView'
import TransactionForm, { type RelatedOption } from '../components/finanzas/TransactionForm'
import type { NewTransactionInput } from '../services/finanzas'
import TransactionsView from '../components/finanzas/TransactionsView'
import { FinanceTop, type FinanceTabId } from '../components/finanzas/parts'
import { useBreadcrumbExtra, useUrlTab } from '../lib/breadcrumb'

const TAB_DEFS = [{ id: 'finances' as const, label: 'Finanzas', crumb: 'Transacciones' }, { id: 'goals' as const, label: 'Metas de producción' }]

interface FinanzasProps {
  transactions: Transaccion[]
  goals: MetaProduccion[]
  userName: string
  canCreate: boolean
  canDefineGoals: boolean
  units: { id: string; nombre: string }[]
  activities: RelatedOption[]
  supplies: RelatedOption[]
  sales: RelatedOption[]
  onCreateTransaction: (input: NewTransactionInput) => Promise<void>
  onGenerate: () => Promise<string>
  onDefineGoal: (unitId: string, year: number, amount: number) => Promise<void>
}

export default function Finanzas({ transactions, goals, userName, canCreate, canDefineGoals, units, activities, supplies, sales, onCreateTransaction, onGenerate, onDefineGoal }: FinanzasProps) {
  const [tab, setTab] = useUrlTab<FinanceTabId>(TAB_DEFS, 'finances')
  const [creating, setCreating] = useState(false)
  useBreadcrumbExtra(creating && tab === 'finances' ? [{ label: 'Registrar transacción' }] : [], () => setCreating(false))

  return (
    <div className="mx-auto max-w-[1440px]">
      <FinanceTop active={tab} onChange={next => { setTab(next); setCreating(false) }} />
      {tab === 'goals' ? (
        <GoalsView goals={goals} units={units} canDefine={canDefineGoals} onDefine={onDefineGoal} />
      ) : creating ? (
        <TransactionForm
          userName={userName}
          activities={activities}
          supplies={supplies}
          sales={sales}
          onCancel={() => setCreating(false)}
          onSave={async input => { await onCreateTransaction(input); setCreating(false) }}
        />
      ) : (
        <TransactionsView transactions={transactions} canCreate={canCreate} onNew={() => setCreating(true)} onGenerate={onGenerate} />
      )}
    </div>
  )
}
