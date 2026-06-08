import { useMemo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Tooltip, PieChart, Pie, Cell
} from 'recharts'
import {
  CreditCard, AlertTriangle, ShieldCheck, TrendingUp, TrendingDown,
  Activity, DollarSign, Zap, ArrowRight, RefreshCw
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart'
import { generateBulkTransactions, generateFraudAlerts, formatCurrency, timeAgo } from '@/lib/data-generator'
import { getRiskBadgeClass } from '@/lib/fraud-engine'
import type { Transaction, FraudAlert } from '@/types'
import { cn } from '@/lib/utils'

function StatCard({
  title, value, subtitle, icon: Icon, color, trend, trendValue, delay = 0
}: {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  color: string
  trend?: 'up' | 'down'
  trendValue?: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass rounded-xl p-5 relative overflow-hidden group hover:border-cyan-500/20 transition-all"
    >
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl`}
        style={{ background: `radial-gradient(ellipse at top left, ${color}08 0%, transparent 70%)` }}
      />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground mb-1">{title}</p>
          <p className="text-2xl font-bold tabular-nums text-foreground">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          {trendValue && (
            <div className={cn('flex items-center gap-1 mt-2 text-xs font-medium',
              trend === 'up' ? 'text-red-400' : 'text-green-400'
            )}>
              {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {trendValue} vs last week
            </div>
          )}
        </div>
        <div className={`p-2.5 rounded-lg`} style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      </div>
    </motion.div>
  )
}

const CHART_CONFIG = {
  transactions: { label: 'Transactions', color: 'var(--chart-1)' },
  fraud: { label: 'Fraud', color: 'var(--chart-5)' },
}

export default function Overview() {
  const navigate = useNavigate()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [alerts, setAlerts] = useState<FraudAlert[]>([])
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const txns = generateBulkTransactions(80)
    setTransactions(txns)
    setAlerts(generateFraudAlerts(txns))
  }, [])

  async function refresh() {
    setRefreshing(true)
    await new Promise(r => setTimeout(r, 800))
    const txns = generateBulkTransactions(80)
    setTransactions(txns)
    setAlerts(generateFraudAlerts(txns))
    setRefreshing(false)
  }

  const stats = useMemo(() => {
    const total = transactions.length
    const fraud = transactions.filter(t => t.is_fraud).length
    const fraudRate = total > 0 ? ((fraud / total) * 100).toFixed(1) : '0'
    const avgRisk = total > 0 ? Math.round(transactions.reduce((sum, t) => sum + t.risk_score, 0) / total) : 0
    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0)
    const blockedAmount = transactions.filter(t => t.is_fraud).reduce((sum, t) => sum + t.amount, 0)
    const activeAlerts = alerts.filter(a => a.status === 'open' || a.status === 'investigating').length

    return { total, fraud, fraudRate, avgRisk, totalAmount, blockedAmount, activeAlerts }
  }, [transactions, alerts])

  // Build hourly chart data
  const hourlyData = useMemo(() => {
    const now = new Date()
    return Array.from({ length: 24 }, (_, i) => {
      const hour = (now.getHours() - 23 + i + 24) % 24
      const label = `${hour.toString().padStart(2, '0')}:00`
      const hourTxns = transactions.filter(t => {
        const tHour = new Date(t.created_at).getHours()
        return tHour === hour
      })
      return {
        time: label,
        transactions: hourTxns.length,
        fraud: hourTxns.filter(t => t.is_fraud).length,
      }
    })
  }, [transactions])

  // Risk distribution
  const riskDist = useMemo(() => {
    const counts = { low: 0, medium: 0, high: 0, critical: 0 }
    transactions.forEach(t => counts[t.risk_category]++)
    return [
      { name: 'Low', value: counts.low, color: '#22c55e' },
      { name: 'Medium', value: counts.medium, color: '#eab308' },
      { name: 'High', value: counts.high, color: '#f97316' },
      { name: 'Critical', value: counts.critical, color: '#ef4444' },
    ]
  }, [transactions])

  // Category chart
  const categoryData = useMemo(() => {
    const cats: Record<string, number> = {}
    transactions.forEach(t => {
      const cat = t.merchant_category ?? 'other'
      cats[cat] = (cats[cat] ?? 0) + 1
    })
    return Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, value]) => ({ name, value }))
  }, [transactions])

  const recentTx = transactions.slice(0, 6)
  const criticalAlerts = alerts.filter(a => a.severity === 'critical').slice(0, 4)

  return (
    <div className="p-6 space-y-6 max-w-[1600px]">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Command Center</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Real-time UPI fraud monitoring overview</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2 border-border/60" onClick={refresh} disabled={refreshing}>
          <RefreshCw className={cn('w-4 h-4', refreshing && 'animate-spin')} />
          Refresh
        </Button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Transactions" value={stats.total.toLocaleString('en-IN')}
          icon={CreditCard} color="#22d3ee" subtitle="Last 72 hours"
          delay={0} trend="up" trendValue="+12.4%"
        />
        <StatCard
          title="Fraud Detected" value={stats.fraud.toLocaleString('en-IN')}
          icon={AlertTriangle} color="#ef4444" subtitle="Blocked/Flagged"
          delay={0.05} trend="down" trendValue="-3.2%"
        />
        <StatCard
          title="Fraud Rate" value={`${stats.fraudRate}%`}
          icon={Activity} color="#f97316" subtitle="Of all transactions"
          delay={0.1} trend="down" trendValue="-0.4%"
        />
        <StatCard
          title="Active Alerts" value={stats.activeAlerts}
          icon={Zap} color="#a855f7" subtitle="Require action"
          delay={0.15}
        />
        <StatCard
          title="Avg Risk Score" value={`${stats.avgRisk}/100`}
          icon={ShieldCheck} color="#22d3ee" subtitle="Portfolio health"
          delay={0.2}
        />
        <StatCard
          title="Amount Protected" value={formatCurrency(stats.blockedAmount)}
          icon={DollarSign} color="#22c55e" subtitle="Fraud blocked"
          delay={0.25} trend="up" trendValue="+8.1%"
        />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Area chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 glass rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-sm">Transaction Volume</h3>
              <p className="text-xs text-muted-foreground">24-hour window</p>
            </div>
            <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 text-xs">Live</Badge>
          </div>
          <ChartContainer config={CHART_CONFIG} className="h-52">
            <AreaChart data={hourlyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="txGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.75 0.18 195)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="oklch(0.75 0.18 195)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="fraudGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.65 0.25 25)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="oklch(0.65 0.25 25)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.04 260)" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltipContent />} />
              <Area type="monotone" dataKey="transactions" name="Transactions" stroke="oklch(0.75 0.18 195)" fill="url(#txGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="fraud" name="Fraud" stroke="oklch(0.65 0.25 25)" fill="url(#fraudGrad)" strokeWidth={2} />
            </AreaChart>
          </ChartContainer>
        </motion.div>

        {/* Pie chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass rounded-xl p-5"
        >
          <div className="mb-4">
            <h3 className="font-semibold text-sm">Risk Distribution</h3>
            <p className="text-xs text-muted-foreground">By risk category</p>
          </div>
          <div className="flex justify-center mb-3">
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={riskDist} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                  {riskDist.map((entry, i) => (
                    <Cell key={i} fill={entry.color} fillOpacity={0.85} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {riskDist.map(r => (
              <div key={r.name} className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: r.color }} />
                <span className="text-muted-foreground">{r.name}</span>
                <span className="ml-auto font-medium tabular-nums">{r.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Second charts row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Bar chart by category */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-xl p-5"
        >
          <div className="mb-4">
            <h3 className="font-semibold text-sm">Top Categories</h3>
            <p className="text-xs text-muted-foreground">Transaction types</p>
          </div>
          <ChartContainer config={{ value: { label: 'Count', color: 'var(--chart-1)' } }} className="h-44">
            <BarChart data={categoryData} layout="vertical" margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
              <XAxis type="number" tick={{ fontSize: 10, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} width={70} />
              <Tooltip content={<ChartTooltipContent />} />
              <Bar dataKey="value" name="Transactions" fill="oklch(0.75 0.18 195)" radius={[0, 4, 4, 0]} fillOpacity={0.85} />
            </BarChart>
          </ChartContainer>
        </motion.div>

        {/* Recent transactions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="glass rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-sm">Recent Transactions</h3>
              <p className="text-xs text-muted-foreground">Latest activity</p>
            </div>
            <Button variant="ghost" size="sm" className="text-xs h-7 text-cyan-400 hover:text-cyan-300 gap-1 px-2" onClick={() => navigate('/dashboard/transactions')}>
              View all <ArrowRight className="w-3 h-3" />
            </Button>
          </div>
          <div className="space-y-2">
            {recentTx.map((tx) => (
              <div key={tx.id} className="flex items-center gap-3 text-xs py-2 border-b border-border/20 last:border-0">
                <div className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0',
                  tx.risk_category === 'critical' ? 'bg-red-400' :
                  tx.risk_category === 'high' ? 'bg-orange-400' :
                  tx.risk_category === 'medium' ? 'bg-yellow-400' : 'bg-green-400'
                )} />
                <div className="flex-1 min-w-0">
                  <div className="truncate font-medium">{tx.sender_name} → {tx.receiver_name}</div>
                  <div className="text-muted-foreground">{timeAgo(tx.created_at)}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="font-medium tabular-nums">{formatCurrency(tx.amount)}</div>
                  <Badge className={cn('text-[10px] py-0 px-1', getRiskBadgeClass(tx.risk_category))}>{tx.risk_score}</Badge>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Critical alerts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-sm">Critical Alerts</h3>
              <p className="text-xs text-muted-foreground">Require immediate action</p>
            </div>
            <Button variant="ghost" size="sm" className="text-xs h-7 text-red-400 hover:text-red-300 gap-1 px-2" onClick={() => navigate('/dashboard/alerts')}>
              View all <ArrowRight className="w-3 h-3" />
            </Button>
          </div>
          <div className="space-y-3">
            {criticalAlerts.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">
                <ShieldCheck className="w-8 h-8 mx-auto mb-2 text-green-400" />
                No critical alerts
              </div>
            ) : criticalAlerts.map((alert) => (
              <motion.div
                key={alert.id}
                className="glass-strong rounded-lg p-3 border-l-2 border-red-500/60"
                whileHover={{ x: 2 }}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-red-400 truncate">{alert.title}</span>
                  <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-[10px] py-0 px-1 flex-shrink-0">
                    {alert.risk_score}
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground line-clamp-2">{alert.description}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] text-muted-foreground">{timeAgo(alert.created_at)}</span>
                  <Badge className={cn('text-[10px] py-0 px-1.5',
                    alert.status === 'open' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                  )}>
                    {alert.status}
                  </Badge>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
