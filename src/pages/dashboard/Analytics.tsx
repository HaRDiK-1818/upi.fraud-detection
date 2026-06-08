import { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Tooltip, LineChart, Line, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Scatter, ScatterChart
} from 'recharts'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart'
import { generateBulkTransactions } from '@/lib/data-generator'
import type { Transaction } from '@/types'

const CHART_CONFIG = {
  value: { label: 'Value', color: 'var(--chart-1)' },
  fraud: { label: 'Fraud', color: 'var(--chart-5)' },
  safe: { label: 'Safe', color: 'var(--chart-4)' },
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function Analytics() {
  const [transactions, setTransactions] = useState<Transaction[]>([])

  useEffect(() => {
    setTransactions(generateBulkTransactions(300))
  }, [])

  const weeklyData = useMemo(() => DAYS.map((day, i) => ({
    day,
    transactions: Math.floor(80 + Math.random() * 120 + (i === 4 || i === 5 ? 60 : 0)),
    fraud: Math.floor(5 + Math.random() * 25),
    amount: Math.floor(500000 + Math.random() * 2000000),
  })), [])

  const monthlyData = useMemo(() => MONTHS.map((month) => ({
    month,
    transactions: Math.floor(2000 + Math.random() * 3000),
    fraud: Math.floor(50 + Math.random() * 300),
    fraud_rate: +(1 + Math.random() * 3).toFixed(2),
  })), [])

  const riskByApp = useMemo(() => {
    const apps = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM', 'iMobile Pay']
    return apps.map(app => {
      const appTxns = transactions.filter(t => t.payment_app === app)
      const avgRisk = appTxns.length > 0
        ? Math.round(appTxns.reduce((s, t) => s + t.risk_score, 0) / appTxns.length)
        : Math.floor(20 + Math.random() * 40)
      return { app: app.split(' ')[0], avgRisk, total: appTxns.length || Math.floor(30 + Math.random() * 100) }
    })
  }, [transactions])

  const hourlyPattern = useMemo(() => Array.from({ length: 24 }, (_, h) => ({
    hour: `${h.toString().padStart(2, '0')}h`,
    fraud: Math.floor((h >= 0 && h <= 5 ? 15 : h >= 6 && h <= 9 ? 8 : h >= 22 ? 12 : 4) + Math.random() * 10),
    volume: Math.floor((h >= 8 && h <= 22 ? 40 : 10) + Math.random() * 30),
  })), [])

  const radarData = [
    { subject: 'Velocity', value: 72, fullMark: 100 },
    { subject: 'Amount', value: 58, fullMark: 100 },
    { subject: 'Device', value: 41, fullMark: 100 },
    { subject: 'Location', value: 65, fullMark: 100 },
    { subject: 'Time', value: 49, fullMark: 100 },
    { subject: 'Recipient', value: 83, fullMark: 100 },
  ]

  const scatterData = useMemo(() =>
    transactions.slice(0, 100).map(t => ({
      amount: t.amount,
      risk: t.risk_score,
      fraud: t.is_fraud ? 1 : 0,
    })), [transactions])

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Deep dive into fraud detection performance</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Detection Rate', value: '99.2%', change: '+0.4%', up: true, color: '#22d3ee' },
          { label: 'False Positives', value: '0.8%', change: '-0.2%', up: false, color: '#22c55e' },
          { label: 'Avg Resolution', value: '4.2 min', change: '-1.1 min', up: false, color: '#a855f7' },
          { label: 'Amount Saved', value: '₹14.2Cr', change: '+22%', up: true, color: '#f59e0b' },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-xl p-4"
          >
            <p className="text-xs text-muted-foreground mb-1">{kpi.label}</p>
            <p className="text-2xl font-bold tabular-nums" style={{ color: kpi.color }}>{kpi.value}</p>
            <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${kpi.up ? 'text-green-400' : 'text-red-400'}`}>
              {kpi.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {kpi.change} vs last month
            </div>
          </motion.div>
        ))}
      </div>

      <Tabs defaultValue="trends">
        <TabsList className="glass border border-border/40 h-9">
          <TabsTrigger value="trends" className="text-xs">Trends</TabsTrigger>
          <TabsTrigger value="patterns" className="text-xs">Patterns</TabsTrigger>
          <TabsTrigger value="risk-model" className="text-xs">Risk Model</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-4 mt-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="glass rounded-xl p-5">
              <div className="mb-4">
                <h3 className="font-semibold text-sm">Weekly Transaction Volume</h3>
                <p className="text-xs text-muted-foreground">Transactions vs Fraud by day</p>
              </div>
              <ChartContainer config={CHART_CONFIG} className="h-52">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.04 260)" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="transactions" name="Transactions" fill="oklch(0.75 0.18 195)" radius={[4,4,0,0]} fillOpacity={0.8} />
                  <Bar dataKey="fraud" name="Fraud" fill="oklch(0.65 0.25 25)" radius={[4,4,0,0]} fillOpacity={0.8} />
                </BarChart>
              </ChartContainer>
            </div>

            <div className="glass rounded-xl p-5">
              <div className="mb-4">
                <h3 className="font-semibold text-sm">Monthly Fraud Rate Trend</h3>
                <p className="text-xs text-muted-foreground">Percentage over 12 months</p>
              </div>
              <ChartContainer config={{ fraud_rate: { label: 'Fraud Rate %', color: 'var(--chart-5)' } }} className="h-52">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.04 260)" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="fraud_rate" name="Fraud Rate %" stroke="oklch(0.65 0.25 25)" strokeWidth={2} dot={{ r: 3, fill: 'oklch(0.65 0.25 25)' }} />
                </LineChart>
              </ChartContainer>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-4 mt-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="glass rounded-xl p-5">
              <div className="mb-4">
                <h3 className="font-semibold text-sm">Fraud by Hour of Day</h3>
                <p className="text-xs text-muted-foreground">Peak fraud hours (IST)</p>
              </div>
              <ChartContainer config={CHART_CONFIG} className="h-52">
                <AreaChart data={hourlyPattern}>
                  <defs>
                    <linearGradient id="fraudHrGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.65 0.25 25)" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="oklch(0.65 0.25 25)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.04 260)" />
                  <XAxis dataKey="hour" tick={{ fontSize: 9, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} interval={2} />
                  <YAxis tick={{ fontSize: 10, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Area type="monotone" dataKey="fraud" name="Fraud" stroke="oklch(0.65 0.25 25)" fill="url(#fraudHrGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="volume" name="Volume" stroke="oklch(0.75 0.18 195)" fill="transparent" strokeWidth={1.5} strokeDasharray="4 4" />
                </AreaChart>
              </ChartContainer>
            </div>

            <div className="glass rounded-xl p-5">
              <div className="mb-4">
                <h3 className="font-semibold text-sm">Amount vs Risk Scatter</h3>
                <p className="text-xs text-muted-foreground">Correlation analysis</p>
              </div>
              <ResponsiveContainer width="100%" height={208}>
                <ScatterChart margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.04 260)" />
                  <XAxis dataKey="amount" name="Amount" type="number" tick={{ fontSize: 10, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false}
                    tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
                  <YAxis dataKey="risk" name="Risk" tick={{ fontSize: 10, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                  <Scatter data={scatterData.filter(d => !d.fraud)} fill="oklch(0.75 0.18 195)" fillOpacity={0.5} r={3} />
                  <Scatter data={scatterData.filter(d => d.fraud)} fill="oklch(0.65 0.25 25)" fillOpacity={0.8} r={4} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="risk-model" className="space-y-4 mt-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="glass rounded-xl p-5">
              <div className="mb-4">
                <h3 className="font-semibold text-sm">Risk Factor Radar</h3>
                <p className="text-xs text-muted-foreground">Model contribution scores</p>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="oklch(0.22 0.04 260)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: 'oklch(0.55 0.04 220)' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                  <Radar name="Risk" dataKey="value" stroke="oklch(0.75 0.18 195)" fill="oklch(0.75 0.18 195)" fillOpacity={0.25} strokeWidth={2} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="glass rounded-xl p-5">
              <div className="mb-4">
                <h3 className="font-semibold text-sm">Risk Score by App</h3>
                <p className="text-xs text-muted-foreground">Average risk per payment app</p>
              </div>
              <ChartContainer config={{ avgRisk: { label: 'Avg Risk', color: 'var(--chart-2)' } }} className="h-52">
                <BarChart data={riskByApp}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.04 260)" />
                  <XAxis dataKey="app" tick={{ fontSize: 11, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'oklch(0.55 0.04 220)' }} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="avgRisk" name="Avg Risk Score" fill="oklch(0.65 0.22 290)" radius={[4,4,0,0]} fillOpacity={0.85} />
                </BarChart>
              </ChartContainer>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
