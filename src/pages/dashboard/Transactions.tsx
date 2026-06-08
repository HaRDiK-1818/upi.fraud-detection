import { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, Download, ChevronUp, ChevronDown, Eye, ChevronsUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { generateBulkTransactions, formatCurrency, formatDateTime } from '@/lib/data-generator'
import { getRiskBadgeClass, getStatusBadgeClass } from '@/lib/fraud-engine'
import type { Transaction } from '@/types'
import { cn } from '@/lib/utils'

type SortKey = 'created_at' | 'amount' | 'risk_score' | 'sender_name'
type SortDir = 'asc' | 'desc'

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [riskFilter, setRiskFilter] = useState('all')
  const [sortKey, setSortKey] = useState<SortKey>('created_at')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [page, setPage] = useState(1)
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null)
  const PER_PAGE = 15

  useEffect(() => {
    setTransactions(generateBulkTransactions(200))
  }, [])

  function handleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
    setPage(1)
  }

  const filtered = useMemo(() => {
    let result = transactions
    if (search) {
      const s = search.toLowerCase()
      result = result.filter(tx =>
        tx.transaction_id.toLowerCase().includes(s) ||
        tx.sender_name.toLowerCase().includes(s) ||
        tx.receiver_name.toLowerCase().includes(s) ||
        tx.sender_upi.toLowerCase().includes(s) ||
        tx.receiver_upi.toLowerCase().includes(s) ||
        (tx.location_city?.toLowerCase().includes(s))
      )
    }
    if (statusFilter !== 'all') result = result.filter(t => t.status === statusFilter)
    if (riskFilter !== 'all') result = result.filter(t => t.risk_category === riskFilter)

    result = [...result].sort((a, b) => {
      let aVal: number | string = a[sortKey] as string
      let bVal: number | string = b[sortKey] as string
      if (sortKey === 'amount' || sortKey === 'risk_score') {
        aVal = Number(a[sortKey])
        bVal = Number(b[sortKey])
      }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return result
  }, [transactions, search, statusFilter, riskFilter, sortKey, sortDir])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  function SortIcon({ field }: { field: SortKey }) {
    if (sortKey !== field) return <ChevronsUpDown className="w-3 h-3 text-muted-foreground/50" />
    return sortDir === 'asc' ? <ChevronUp className="w-3 h-3 text-cyan-400" /> : <ChevronDown className="w-3 h-3 text-cyan-400" />
  }

  function exportCSV() {
    const headers = ['Transaction ID', 'Sender', 'Receiver', 'Amount', 'Status', 'Risk Score', 'Risk Category', 'Date']
    const rows = filtered.map(t => [
      t.transaction_id, t.sender_name, t.receiver_name, t.amount, t.status, t.risk_score, t.risk_category, formatDateTime(t.created_at)
    ])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'transactions.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Transactions</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{filtered.length.toLocaleString('en-IN')} records found</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2 border-border/60" onClick={exportCSV}>
          <Download className="w-4 h-4" /> Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, UPI ID, transaction ID..."
            className="pl-9 bg-input/40 border-border/50 h-9"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
          />
        </div>
        <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1) }}>
          <SelectTrigger className="w-36 bg-input/40 border-border/50 h-9">
            <Filter className="w-3 h-3 mr-1 text-muted-foreground" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="flagged">Flagged</SelectItem>
            <SelectItem value="blocked">Blocked</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={riskFilter} onValueChange={v => { setRiskFilter(v); setPage(1) }}>
          <SelectTrigger className="w-36 bg-input/40 border-border/50 h-9">
            <SelectValue placeholder="Risk" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Risk</SelectItem>
            <SelectItem value="low">Low Risk</SelectItem>
            <SelectItem value="medium">Medium Risk</SelectItem>
            <SelectItem value="high">High Risk</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-xl overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/40 text-xs text-muted-foreground">
                {[
                  { key: 'transaction_id' as SortKey, label: 'TXN ID', sortable: false },
                  { key: 'sender_name' as SortKey, label: 'Sender / Receiver', sortable: true },
                  { key: 'amount' as SortKey, label: 'Amount', sortable: true },
                  { key: null, label: 'Location', sortable: false },
                  { key: null, label: 'App', sortable: false },
                  { key: 'risk_score' as SortKey, label: 'Risk', sortable: true },
                  { key: null, label: 'Status', sortable: false },
                  { key: 'created_at' as SortKey, label: 'Time', sortable: true },
                  { key: null, label: '', sortable: false },
                ].map((col, i) => (
                  <th
                    key={i}
                    className={cn('px-4 py-3 text-left font-medium', col.sortable && 'cursor-pointer hover:text-foreground transition-colors')}
                    onClick={() => col.sortable && col.key && handleSort(col.key)}
                  >
                    <span className="flex items-center gap-1">
                      {col.label}
                      {col.sortable && col.key && <SortIcon field={col.key} />}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/20">
              {paginated.map((tx) => (
                <motion.tr
                  key={tx.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={cn(
                    'hover:bg-accent/20 transition-colors cursor-pointer',
                    tx.risk_category === 'critical' && 'bg-red-500/5',
                  )}
                  onClick={() => setSelectedTx(tx === selectedTx ? null : tx)}
                >
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{tx.transaction_id.slice(0, 16)}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{tx.sender_name}</div>
                    <div className="text-xs text-muted-foreground">→ {tx.receiver_name}</div>
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatCurrency(tx.amount)}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{tx.location_city}, {tx.location_state?.slice(0, 2)}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{tx.payment_app}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1.5 rounded-full bg-border/50">
                        <div
                          className={cn('h-full rounded-full',
                            tx.risk_score >= 85 ? 'bg-red-400' : tx.risk_score >= 70 ? 'bg-orange-400' : tx.risk_score >= 40 ? 'bg-yellow-400' : 'bg-green-400'
                          )}
                          style={{ width: `${tx.risk_score}%` }}
                        />
                      </div>
                      <Badge className={cn('text-[10px] py-0 px-1.5', getRiskBadgeClass(tx.risk_category))}>
                        {tx.risk_score}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={cn('text-[10px] py-0 px-1.5', getStatusBadgeClass(tx.status))}>
                      {tx.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(tx.created_at)}</td>
                  <td className="px-4 py-3">
                    <Button variant="ghost" size="icon" className="w-7 h-7">
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Expanded row details */}
        {selectedTx && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-border/40 p-4 bg-accent/10"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Transaction ID</div>
                <div className="font-mono text-xs">{selectedTx.transaction_id}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Sender UPI</div>
                <div className="text-xs">{selectedTx.sender_upi}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Receiver UPI</div>
                <div className="text-xs">{selectedTx.receiver_upi}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Device Type</div>
                <div className="text-xs capitalize">{selectedTx.device_type}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">IP Address</div>
                <div className="font-mono text-xs">{selectedTx.ip_address}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Location</div>
                <div className="text-xs">{selectedTx.location_city}, {selectedTx.location_state}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Transaction Type</div>
                <div className="text-xs uppercase">{selectedTx.transaction_type}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Category</div>
                <div className="text-xs">{selectedTx.merchant_category ?? 'N/A'}</div>
              </div>
              {selectedTx.fraud_reasons && selectedTx.fraud_reasons.length > 0 && (
                <div className="col-span-2 md:col-span-4">
                  <div className="text-xs text-muted-foreground mb-1">Fraud Indicators</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedTx.fraud_reasons.map((r, i) => (
                      <Badge key={i} className="bg-red-500/15 text-red-400 border-red-500/25 text-[10px]">{r}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border/30">
          <span className="text-xs text-muted-foreground">
            Showing {((page - 1) * PER_PAGE) + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length.toLocaleString('en-IN')}
          </span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" className="h-7 text-xs px-2 border-border/50" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
              Prev
            </Button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pg = Math.max(1, Math.min(page - 2, totalPages - 4)) + i
              return (
                <Button key={pg} variant={pg === page ? 'default' : 'outline'} size="sm"
                  className={cn('h-7 w-7 text-xs p-0', pg !== page && 'border-border/50')}
                  onClick={() => setPage(pg)}
                >
                  {pg}
                </Button>
              )
            })}
            <Button variant="outline" size="sm" className="h-7 text-xs px-2 border-border/50" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
