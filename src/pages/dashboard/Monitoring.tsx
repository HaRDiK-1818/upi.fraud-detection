import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Activity, AlertTriangle, CheckCircle, XCircle, Pause, Play, Zap, Wifi, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { generateTransaction, formatCurrency, timeAgo } from '@/lib/data-generator'
import { getRiskBadgeClass, getStatusBadgeClass } from '@/lib/fraud-engine'
import type { Transaction } from '@/types'
import { cn } from '@/lib/utils'

const MAX_FEED_SIZE = 50

export default function Monitoring() {
  const [feed, setFeed] = useState<Transaction[]>([])
  const [paused, setPaused] = useState(false)
  const [stats, setStats] = useState({ total: 0, fraud: 0, blocked: 0, safe: 0 })
  const [speed, setSpeed] = useState(1500)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  useEffect(() => {
    const addTx = () => {
      if (pausedRef.current) return
      const tx = generateTransaction(Math.random() < 0.2)
      setFeed(prev => [tx, ...prev].slice(0, MAX_FEED_SIZE))
      setStats(prev => ({
        total: prev.total + 1,
        fraud: prev.fraud + (tx.is_fraud ? 1 : 0),
        blocked: prev.blocked + (tx.status === 'blocked' ? 1 : 0),
        safe: prev.safe + (!tx.is_fraud ? 1 : 0),
      }))
    }

    const interval = setInterval(addTx, speed)
    return () => clearInterval(interval)
  }, [speed])

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Live Monitor</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Real-time UPI transaction stream</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground glass rounded-lg px-3 py-2 border border-border/40">
            <Wifi className="w-4 h-4 text-green-400 animate-pulse-glow" />
            <span className="text-green-400 text-xs font-medium">LIVE</span>
          </div>
          <div className="flex items-center gap-1 glass rounded-lg border border-border/40 p-1">
            {[500, 1500, 3000].map(s => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={cn(
                  'px-2 py-1 rounded text-xs transition-all',
                  speed === s ? 'bg-cyan-500/20 text-cyan-400' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {s === 500 ? 'Fast' : s === 1500 ? 'Normal' : 'Slow'}
              </button>
            ))}
          </div>
          <Button
            size="sm"
            variant={paused ? 'default' : 'outline'}
            className={cn('gap-2', !paused && 'border-border/60')}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            {paused ? 'Resume' : 'Pause'}
          </Button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Seen', value: stats.total, icon: Activity, color: 'text-cyan-400' },
          { label: 'Fraud Detected', value: stats.fraud, icon: AlertTriangle, color: 'text-red-400' },
          { label: 'Auto Blocked', value: stats.blocked, icon: XCircle, color: 'text-orange-400' },
          { label: 'Verified Safe', value: stats.safe, icon: CheckCircle, color: 'text-green-400' },
        ].map(item => (
          <div key={item.label} className="glass rounded-xl p-4 flex items-center gap-3">
            <item.icon className={cn('w-5 h-5 flex-shrink-0', item.color)} />
            <div>
              <p className="text-xl font-bold tabular-nums">{item.value.toLocaleString('en-IN')}</p>
              <p className="text-xs text-muted-foreground">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main feed */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Transaction stream */}
        <div className="lg:col-span-2 glass rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/40">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span className="font-semibold text-sm">Transaction Stream</span>
            </div>
            <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 text-xs">
              {feed.length} transactions
            </Badge>
          </div>

          <div className="divide-y divide-border/20 overflow-y-auto" style={{ maxHeight: '520px' }}>
            <AnimatePresence initial={false}>
              {feed.map((tx) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, x: -20, backgroundColor: 'oklch(0.2 0.05 260)' }}
                  animate={{ opacity: 1, x: 0, backgroundColor: 'transparent' }}
                  transition={{ duration: 0.4 }}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 hover:bg-accent/20 transition-colors text-sm',
                    tx.risk_category === 'critical' && 'bg-red-500/5 border-l-2 border-red-500/50',
                    tx.risk_category === 'high' && 'border-l-2 border-orange-500/40',
                  )}
                >
                  {/* Status indicator */}
                  <div className={cn('w-2 h-2 rounded-full flex-shrink-0',
                    tx.is_fraud ? 'bg-red-400 animate-pulse' :
                    tx.risk_category === 'medium' ? 'bg-yellow-400' : 'bg-green-400'
                  )} />

                  {/* Transaction info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium truncate">{tx.sender_name}</span>
                      <span className="text-muted-foreground text-xs">→</span>
                      <span className="text-muted-foreground truncate text-xs">{tx.receiver_name}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                      <span className="truncate">{tx.sender_upi}</span>
                      <span>•</span>
                      <span>{tx.location_city}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />{timeAgo(tx.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="text-right flex-shrink-0">
                    <div className="font-semibold tabular-nums">{formatCurrency(tx.amount)}</div>
                    <div className="text-xs text-muted-foreground">{tx.payment_app}</div>
                  </div>

                  {/* Status badges */}
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <Badge className={cn('text-[10px] py-0 px-1.5', getRiskBadgeClass(tx.risk_category))}>
                      {tx.risk_score}
                    </Badge>
                    <Badge className={cn('text-[10px] py-0 px-1.5', getStatusBadgeClass(tx.status))}>
                      {tx.status}
                    </Badge>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {feed.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <Activity className="w-10 h-10 mb-3 animate-pulse" />
                <p className="text-sm">Waiting for transactions...</p>
              </div>
            )}
          </div>
        </div>

        {/* Alert panel */}
        <div className="glass rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/40">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span className="font-semibold text-sm">Fraud Alerts</span>
            </div>
            <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-xs">
              {feed.filter(t => t.is_fraud).length}
            </Badge>
          </div>

          <div className="space-y-2 p-3 overflow-y-auto" style={{ maxHeight: '520px' }}>
            <AnimatePresence initial={false}>
              {feed.filter(t => t.is_fraud).map((tx) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-strong rounded-lg p-3"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <Badge className={cn('text-[10px]',
                      tx.risk_category === 'critical' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                    )}>
                      {tx.risk_category.toUpperCase()}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{timeAgo(tx.created_at)}</span>
                  </div>
                  <div className="text-sm font-medium mb-1">{tx.sender_name}</div>
                  <div className="text-xs text-muted-foreground mb-2">
                    → {tx.receiver_name} • {formatCurrency(tx.amount)}
                  </div>
                  {tx.fraud_reasons && tx.fraud_reasons.length > 0 && (
                    <div className="space-y-1">
                      {tx.fraud_reasons.slice(0, 2).map((reason, i) => (
                        <div key={i} className="text-[11px] text-red-400/80 flex items-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-red-400 flex-shrink-0" />
                          {reason}
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-border/50">
                      <div
                        className={cn('h-full rounded-full', tx.risk_score >= 95 ? 'bg-red-400' : tx.risk_score >= 85 ? 'bg-orange-400' : 'bg-yellow-400')}
                        style={{ width: `${tx.risk_score}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-muted-foreground tabular-nums">{tx.risk_score}/100</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {feed.filter(t => t.is_fraud).length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <CheckCircle className="w-8 h-8 mb-2 text-green-400" />
                <p className="text-xs">No fraud detected yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
