import { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Shield, ShieldAlert, ShieldCheck, User, MapPin, Smartphone, ChevronDown, ChevronUp } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { generateBulkTransactions, formatCurrency, formatDateTime } from '@/lib/data-generator'
import { getRiskBadgeClass } from '@/lib/fraud-engine'
import type { Transaction } from '@/types'
import { cn } from '@/lib/utils'

interface UserProfile {
  id: string
  name: string
  upi_id: string
  email: string
  location: string
  device_type: string
  payment_app: string
  transaction_count: number
  total_volume: number
  fraud_count: number
  avg_risk: number
  risk_tier: 'low' | 'medium' | 'high' | 'critical'
  last_active: string
  transactions: Transaction[]
}

function buildUserProfiles(transactions: Transaction[]): UserProfile[] {
  const userMap = new Map<string, Transaction[]>()
  for (const tx of transactions) {
    const key = tx.sender_upi
    if (!userMap.has(key)) userMap.set(key, [])
    userMap.get(key)!.push(tx)
  }

  return Array.from(userMap.entries())
    .filter(([, txns]) => txns.length >= 2)
    .slice(0, 30)
    .map(([upi, txns], i) => {
      const sample = txns[0]
      const fraudCount = txns.filter(t => t.is_fraud).length
      const avgRisk = Math.round(txns.reduce((s, t) => s + t.risk_score, 0) / txns.length)
      const totalVolume = txns.reduce((s, t) => s + t.amount, 0)
      const sortedTxns = [...txns].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      const riskTier: UserProfile['risk_tier'] = avgRisk >= 85 ? 'critical' : avgRisk >= 70 ? 'high' : avgRisk >= 40 ? 'medium' : 'low'

      return {
        id: `USR-${String(i + 1).padStart(4, '0')}`,
        name: sample.sender_name,
        upi_id: upi,
        email: `${sample.sender_name.toLowerCase().replace(/ /g, '.')}@email.com`,
        location: `${sample.location_city}, ${sample.location_state}`,
        device_type: sample.device_type ?? 'android',
        payment_app: sample.payment_app,
        transaction_count: txns.length,
        total_volume: totalVolume,
        fraud_count: fraudCount,
        avg_risk: avgRisk,
        risk_tier: riskTier,
        last_active: sortedTxns[0].created_at,
        transactions: sortedTxns.slice(0, 5),
      }
    })
    .sort((a, b) => b.avg_risk - a.avg_risk)
}

const TIER_CONFIG = {
  low: { label: 'Low Risk', color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: ShieldCheck },
  medium: { label: 'Medium Risk', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', icon: Shield },
  high: { label: 'High Risk', color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', icon: ShieldAlert },
  critical: { label: 'Critical', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: ShieldAlert },
}

export default function Users() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    const txns = generateBulkTransactions(300)
    setUsers(buildUserProfiles(txns))
  }, [])

  const filtered = useMemo(() => {
    let result = users
    if (search) {
      const s = search.toLowerCase()
      result = result.filter(u =>
        u.name.toLowerCase().includes(s) ||
        u.upi_id.toLowerCase().includes(s) ||
        u.location.toLowerCase().includes(s)
      )
    }
    if (riskFilter !== 'all') result = result.filter(u => u.risk_tier === riskFilter)
    return result
  }, [users, search, riskFilter])

  const counts = useMemo(() => ({
    total: users.length,
    high: users.filter(u => u.risk_tier === 'high' || u.risk_tier === 'critical').length,
    fraud: users.filter(u => u.fraud_count > 0).length,
  }), [users])

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          {counts.total} profiles · {counts.high} high-risk · {counts.fraud} with fraud history
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: counts.total, color: 'text-cyan-400' },
          { label: 'High Risk', value: counts.high, color: 'text-orange-400' },
          { label: 'Fraud History', value: counts.fraud, color: 'text-red-400' },
          { label: 'Avg Risk Score', value: users.length > 0 ? Math.round(users.reduce((s, u) => s + u.avg_risk, 0) / users.length) : 0, color: 'text-purple-400' },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-xl p-4"
          >
            <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
            <p className={cn('text-2xl font-bold tabular-nums', item.color)}>{item.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, UPI ID, location..."
            className="pl-9 bg-input/40 border-border/50 h-9"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Select value={riskFilter} onValueChange={setRiskFilter}>
          <SelectTrigger className="w-40 bg-input/40 border-border/50 h-9">
            <SelectValue placeholder="Risk Tier" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Risk Tiers</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High Risk</SelectItem>
            <SelectItem value="medium">Medium Risk</SelectItem>
            <SelectItem value="low">Low Risk</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* User list */}
      <div className="space-y-2">
        {filtered.map((user, idx) => {
          const tier = TIER_CONFIG[user.risk_tier]
          const isExpanded = expandedId === user.id
          const fraudRate = user.transaction_count > 0
            ? ((user.fraud_count / user.transaction_count) * 100).toFixed(1)
            : '0.0'

          return (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.02 }}
              layout
              className={cn(
                'glass rounded-xl overflow-hidden border',
                user.risk_tier === 'critical' ? 'border-red-500/30' : user.risk_tier === 'high' ? 'border-orange-500/25' : 'border-border/30'
              )}
            >
              <div
                className="flex items-center gap-4 p-4 cursor-pointer hover:bg-accent/10 transition-colors"
                onClick={() => setExpandedId(isExpanded ? null : user.id)}
              >
                {/* Avatar */}
                <div className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 border',
                  tier.bg, tier.border, tier.color
                )}>
                  {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>

                {/* User info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{user.name}</span>
                    <Badge className={cn('text-[10px] py-0 px-1.5', tier.bg, tier.border, tier.color)}>
                      {tier.label}
                    </Badge>
                    {user.fraud_count > 0 && (
                      <Badge className="text-[10px] py-0 px-1.5 bg-red-500/15 text-red-400 border-red-500/25">
                        {user.fraud_count} fraud
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground flex-wrap">
                    <span className="font-mono">{user.upi_id}</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />{user.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Smartphone className="w-3 h-3" />{user.payment_app}
                    </span>
                  </div>
                </div>

                {/* Stats */}
                <div className="hidden md:flex items-center gap-6 flex-shrink-0 text-xs">
                  <div className="text-right">
                    <div className="font-semibold tabular-nums">{user.transaction_count}</div>
                    <div className="text-muted-foreground">transactions</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold tabular-nums">{formatCurrency(user.total_volume)}</div>
                    <div className="text-muted-foreground">total volume</div>
                  </div>
                  <div className="text-right">
                    <div className={cn('font-bold tabular-nums',
                      user.avg_risk >= 85 ? 'text-red-400' : user.avg_risk >= 70 ? 'text-orange-400' : user.avg_risk >= 40 ? 'text-yellow-400' : 'text-green-400'
                    )}>{user.avg_risk}</div>
                    <div className="text-muted-foreground">avg risk</div>
                  </div>
                </div>

                <div className="ml-2 flex-shrink-0">
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                </div>
              </div>

              {/* Expanded details */}
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-t border-border/30"
                >
                  <div className="p-4 grid md:grid-cols-2 gap-5">
                    {/* Profile details */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Profile Details</h4>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {[
                          { label: 'User ID', value: user.id },
                          { label: 'Email', value: user.email },
                          { label: 'Device', value: user.device_type },
                          { label: 'Last Active', value: formatDateTime(user.last_active) },
                          { label: 'Fraud Rate', value: `${fraudRate}%` },
                          { label: 'Total Volume', value: formatCurrency(user.total_volume) },
                        ].map(d => (
                          <div key={d.label}>
                            <div className="text-muted-foreground mb-0.5">{d.label}</div>
                            <div className="font-medium truncate">{d.value}</div>
                          </div>
                        ))}
                      </div>

                      {/* Risk bar */}
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted-foreground">Risk Score</span>
                          <span className={tier.color}>{user.avg_risk}/100</span>
                        </div>
                        <div className="h-2 rounded-full bg-border/40">
                          <div
                            className={cn('h-full rounded-full transition-all',
                              user.avg_risk >= 85 ? 'bg-red-400' : user.avg_risk >= 70 ? 'bg-orange-400' : user.avg_risk >= 40 ? 'bg-yellow-400' : 'bg-green-400'
                            )}
                            style={{ width: `${user.avg_risk}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Recent transactions */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Recent Transactions</h4>
                      <div className="space-y-1.5">
                        {user.transactions.map(tx => (
                          <div key={tx.id} className="flex items-center gap-2 text-xs p-2 rounded-lg bg-accent/10">
                            <div className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0',
                              tx.is_fraud ? 'bg-red-400' : tx.risk_score >= 70 ? 'bg-orange-400' : 'bg-green-400'
                            )} />
                            <span className="flex-1 truncate text-muted-foreground">{tx.receiver_name}</span>
                            <span className="font-semibold tabular-nums">{formatCurrency(tx.amount)}</span>
                            <Badge className={cn('text-[10px] py-0 px-1', getRiskBadgeClass(tx.risk_category))}>
                              {tx.risk_score}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )
        })}

        {filtered.length === 0 && (
          <div className="glass rounded-xl py-16 flex flex-col items-center text-muted-foreground">
            <User className="w-10 h-10 mb-3" />
            <p className="text-sm font-medium text-foreground">No users found</p>
            <p className="text-xs mt-1">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  )
}
