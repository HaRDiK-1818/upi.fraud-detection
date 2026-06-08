import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertTriangle, Shield, XCircle, CheckCircle, Clock, Eye,
  Filter, RefreshCw, ChevronDown, ChevronUp, Bell
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { generateBulkTransactions, formatCurrency, timeAgo } from '@/lib/data-generator'
import type { Transaction } from '@/types'
import { cn } from '@/lib/utils'

type AlertStatus = 'open' | 'investigating' | 'resolved' | 'dismissed'
type AlertSeverity = 'critical' | 'high' | 'medium'

interface Alert {
  id: string
  transaction: Transaction
  severity: AlertSeverity
  status: AlertStatus
  assigned_to: string | null
  created_at: string
  updated_at: string
  notes: string
}

const ANALYSTS = ['Rahul Sharma', 'Priya Singh', 'Amit Kumar', 'Neha Patel', 'Vikram Rao']

function generateAlerts(txns: Transaction[]): Alert[] {
  const fraudTxns = txns.filter(t => t.is_fraud || t.risk_score >= 75).slice(0, 40)
  return fraudTxns.map((tx, i) => ({
    id: `ALT-${String(i + 1001).padStart(5, '0')}`,
    transaction: tx,
    severity: tx.risk_score >= 90 ? 'critical' : tx.risk_score >= 75 ? 'high' : 'medium',
    status: (['open', 'open', 'investigating', 'resolved', 'dismissed'] as AlertStatus[])[i % 5],
    assigned_to: i % 3 === 0 ? ANALYSTS[i % ANALYSTS.length] : null,
    created_at: tx.created_at,
    updated_at: tx.created_at,
    notes: '',
  }))
}

const SEVERITY_CONFIG = {
  critical: { label: 'Critical', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/25', icon: XCircle },
  high: { label: 'High', color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/25', icon: AlertTriangle },
  medium: { label: 'Medium', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/25', icon: Bell },
}

const STATUS_CONFIG = {
  open: { label: 'Open', color: 'text-red-400', bg: 'bg-red-500/15', border: 'border-red-500/25' },
  investigating: { label: 'Investigating', color: 'text-yellow-400', bg: 'bg-yellow-500/15', border: 'border-yellow-500/25' },
  resolved: { label: 'Resolved', color: 'text-green-400', bg: 'bg-green-500/15', border: 'border-green-500/25' },
  dismissed: { label: 'Dismissed', color: 'text-muted-foreground', bg: 'bg-border/20', border: 'border-border/40' },
}

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [severityFilter, setSeverityFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('open')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null)

  useEffect(() => {
    const txns = generateBulkTransactions(200)
    setAlerts(generateAlerts(txns))
  }, [])

  function refresh() {
    const txns = generateBulkTransactions(200)
    setAlerts(generateAlerts(txns))
    setExpandedId(null)
    setSelectedAlert(null)
  }

  function updateStatus(alertId: string, status: AlertStatus) {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status, updated_at: new Date().toISOString() } : a))
    if (selectedAlert?.id === alertId) setSelectedAlert(prev => prev ? { ...prev, status } : null)
  }

  function assignAlert(alertId: string, analyst: string) {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, assigned_to: analyst } : a))
    if (selectedAlert?.id === alertId) setSelectedAlert(prev => prev ? { ...prev, assigned_to: analyst } : null)
  }

  const filtered = useMemo(() => {
    let result = alerts
    if (severityFilter !== 'all') result = result.filter(a => a.severity === severityFilter)
    if (statusFilter !== 'all') result = result.filter(a => a.status === statusFilter)
    return result
  }, [alerts, severityFilter, statusFilter])

  const counts = useMemo(() => ({
    open: alerts.filter(a => a.status === 'open').length,
    investigating: alerts.filter(a => a.status === 'investigating').length,
    resolved: alerts.filter(a => a.status === 'resolved').length,
    critical: alerts.filter(a => a.severity === 'critical').length,
  }), [alerts])

  return (
    <div className="p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Fraud Alerts</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {counts.open} open · {counts.investigating} under investigation
          </p>
        </div>
        <Button variant="outline" size="sm" className="gap-2 border-border/60" onClick={refresh}>
          <RefreshCw className="w-4 h-4" /> Refresh
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Open Alerts', value: counts.open, color: 'text-red-400', bgColor: 'bg-red-500/10', icon: AlertTriangle },
          { label: 'Investigating', value: counts.investigating, color: 'text-yellow-400', bgColor: 'bg-yellow-500/10', icon: Eye },
          { label: 'Resolved Today', value: counts.resolved, color: 'text-green-400', bgColor: 'bg-green-500/10', icon: CheckCircle },
          { label: 'Critical Risk', value: counts.critical, color: 'text-red-400', bgColor: 'bg-red-500/10', icon: XCircle },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-xl p-4 flex items-center gap-3"
          >
            <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0', item.bgColor)}>
              <item.icon className={cn('w-4.5 h-4.5', item.color)} style={{ width: 18, height: 18 }} />
            </div>
            <div>
              <p className={cn('text-xl font-bold tabular-nums', item.color)}>{item.value}</p>
              <p className="text-xs text-muted-foreground">{item.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Alert list */}
        <div className="lg:col-span-2 space-y-3">
          {/* Filters */}
          <div className="flex flex-wrap gap-2 items-center">
            <Tabs value={statusFilter} onValueChange={setStatusFilter} className="flex-1">
              <TabsList className="glass border border-border/40 h-8">
                <TabsTrigger value="all" className="text-xs h-6">All</TabsTrigger>
                <TabsTrigger value="open" className="text-xs h-6">
                  Open
                  {counts.open > 0 && (
                    <Badge className="ml-1 bg-red-500/20 text-red-400 border-red-500/30 text-[10px] py-0 px-1 h-4">{counts.open}</Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="investigating" className="text-xs h-6">Investigating</TabsTrigger>
                <TabsTrigger value="resolved" className="text-xs h-6">Resolved</TabsTrigger>
                <TabsTrigger value="dismissed" className="text-xs h-6">Dismissed</TabsTrigger>
              </TabsList>
            </Tabs>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-36 bg-input/40 border-border/50 h-8 text-xs">
                <Filter className="w-3 h-3 mr-1 text-muted-foreground" />
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severity</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Alert items */}
          <div className="space-y-2">
            <AnimatePresence>
              {filtered.map((alert) => {
                const sev = SEVERITY_CONFIG[alert.severity]
                const sta = STATUS_CONFIG[alert.status]
                const isExpanded = expandedId === alert.id
                const isSelected = selectedAlert?.id === alert.id

                return (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    layout
                    className={cn(
                      'glass rounded-xl overflow-hidden transition-all border',
                      isSelected ? 'border-cyan-500/40' : 'border-border/30',
                      alert.severity === 'critical' && 'border-l-4 border-l-red-500/60'
                    )}
                  >
                    <div
                      className="flex items-start gap-3 p-4 cursor-pointer hover:bg-accent/10 transition-colors"
                      onClick={() => {
                        setSelectedAlert(isSelected ? null : alert)
                        setExpandedId(isExpanded ? null : alert.id)
                      }}
                    >
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5', sev.bg, sev.border, 'border')}>
                        <sev.icon className={cn('w-4 h-4', sev.color)} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-mono text-xs text-muted-foreground">{alert.id}</span>
                          <Badge className={cn('text-[10px] py-0 px-1.5', sev.bg, sev.border, sev.color)}>
                            {sev.label}
                          </Badge>
                          <Badge className={cn('text-[10px] py-0 px-1.5', sta.bg, sta.border, sta.color)}>
                            {sta.label}
                          </Badge>
                          {alert.assigned_to && (
                            <span className="text-[10px] text-muted-foreground">→ {alert.assigned_to}</span>
                          )}
                        </div>
                        <div className="text-sm font-medium">
                          {alert.transaction.sender_name} → {alert.transaction.receiver_name}
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
                          <span className="font-semibold text-foreground">{formatCurrency(alert.transaction.amount)}</span>
                          <span>{alert.transaction.payment_app}</span>
                          <span>{alert.transaction.location_city}</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />{timeAgo(alert.created_at)}
                          </span>
                        </div>
                        {alert.transaction.fraud_reasons && alert.transaction.fraud_reasons.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {alert.transaction.fraud_reasons.slice(0, 3).map((r, i) => (
                              <span key={i} className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 rounded px-1.5 py-0.5">{r}</span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="text-right hidden sm:block">
                          <div className="text-sm font-bold tabular-nums" style={{
                            color: alert.transaction.risk_score >= 90 ? '#f87171' : alert.transaction.risk_score >= 75 ? '#fb923c' : '#facc15'
                          }}>
                            {alert.transaction.risk_score}
                          </div>
                          <div className="text-[10px] text-muted-foreground">risk</div>
                        </div>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 border-t border-border/30 pt-3 space-y-3">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                              <div>
                                <div className="text-muted-foreground mb-0.5">Transaction ID</div>
                                <div className="font-mono text-[11px]">{alert.transaction.transaction_id.slice(0, 20)}...</div>
                              </div>
                              <div>
                                <div className="text-muted-foreground mb-0.5">Sender UPI</div>
                                <div>{alert.transaction.sender_upi}</div>
                              </div>
                              <div>
                                <div className="text-muted-foreground mb-0.5">Receiver UPI</div>
                                <div>{alert.transaction.receiver_upi}</div>
                              </div>
                              <div>
                                <div className="text-muted-foreground mb-0.5">Device</div>
                                <div className="capitalize">{alert.transaction.device_type} · {alert.transaction.ip_address}</div>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {alert.status === 'open' && (
                                <Button size="sm" className="h-7 text-xs bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/30"
                                  onClick={() => updateStatus(alert.id, 'investigating')}>
                                  <Eye className="w-3 h-3 mr-1" /> Investigate
                                </Button>
                              )}
                              {(alert.status === 'open' || alert.status === 'investigating') && (
                                <Button size="sm" className="h-7 text-xs bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30"
                                  onClick={() => updateStatus(alert.id, 'resolved')}>
                                  <CheckCircle className="w-3 h-3 mr-1" /> Resolve
                                </Button>
                              )}
                              {alert.status !== 'dismissed' && alert.status !== 'resolved' && (
                                <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground hover:text-foreground"
                                  onClick={() => updateStatus(alert.id, 'dismissed')}>
                                  Dismiss
                                </Button>
                              )}
                              <Select value={alert.assigned_to ?? ''} onValueChange={v => assignAlert(alert.id, v)}>
                                <SelectTrigger className="h-7 text-xs w-40 bg-input/30 border-border/50">
                                  <SelectValue placeholder="Assign to..." />
                                </SelectTrigger>
                                <SelectContent>
                                  {ANALYSTS.map(a => (
                                    <SelectItem key={a} value={a} className="text-xs">{a}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )
              })}
            </AnimatePresence>

            {filtered.length === 0 && (
              <div className="glass rounded-xl py-16 flex flex-col items-center text-muted-foreground">
                <Shield className="w-10 h-10 mb-3 text-green-400" />
                <p className="text-sm font-medium text-foreground">No alerts found</p>
                <p className="text-xs mt-1">Try adjusting your filters</p>
              </div>
            )}
          </div>
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          {/* Severity breakdown */}
          <div className="glass rounded-xl p-4">
            <h3 className="text-sm font-semibold mb-3">Severity Breakdown</h3>
            <div className="space-y-3">
              {(['critical', 'high', 'medium'] as AlertSeverity[]).map(sev => {
                const count = alerts.filter(a => a.severity === sev).length
                const pct = alerts.length > 0 ? Math.round((count / alerts.length) * 100) : 0
                const cfg = SEVERITY_CONFIG[sev]
                return (
                  <div key={sev}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className={cfg.color}>{cfg.label}</span>
                      <span className="text-muted-foreground">{count} ({pct}%)</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-border/40">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className={cn('h-full rounded-full', sev === 'critical' ? 'bg-red-400' : sev === 'high' ? 'bg-orange-400' : 'bg-yellow-400')}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Response time */}
          <div className="glass rounded-xl p-4">
            <h3 className="text-sm font-semibold mb-3">Response Metrics</h3>
            <div className="space-y-3">
              {[
                { label: 'Avg Response Time', value: '4.2 min', color: 'text-cyan-400' },
                { label: 'Resolution Rate', value: '94.7%', color: 'text-green-400' },
                { label: 'False Positive Rate', value: '0.8%', color: 'text-yellow-400' },
                { label: 'Alerts This Week', value: alerts.length.toString(), color: 'text-purple-400' },
              ].map(m => (
                <div key={m.label} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{m.label}</span>
                  <span className={cn('font-semibold tabular-nums', m.color)}>{m.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent activity */}
          <div className="glass rounded-xl p-4">
            <h3 className="text-sm font-semibold mb-3">Recent Activity</h3>
            <div className="space-y-2.5">
              {alerts
                .filter(a => a.status !== 'open')
                .slice(0, 5)
                .map(alert => {
                  const sta = STATUS_CONFIG[alert.status]
                  return (
                    <div key={alert.id} className="flex items-start gap-2 text-xs">
                      <div className={cn('w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0',
                        alert.status === 'resolved' ? 'bg-green-400' : alert.status === 'investigating' ? 'bg-yellow-400' : 'bg-border'
                      )} />
                      <div className="flex-1 min-w-0">
                        <span className="text-muted-foreground">{alert.id} </span>
                        <span className={sta.color}>marked {sta.label.toLowerCase()}</span>
                        {alert.assigned_to && <span className="text-muted-foreground"> by {alert.assigned_to.split(' ')[0]}</span>}
                        <div className="text-[10px] text-muted-foreground/60 mt-0.5">{timeAgo(alert.updated_at)}</div>
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
