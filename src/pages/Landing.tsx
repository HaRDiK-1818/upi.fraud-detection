import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import {
  Shield, Zap, Eye, TrendingUp, Lock, Globe, ArrowRight, ChevronDown,
  Activity, AlertTriangle, CheckCircle, BarChart3, Cpu, Network,
  ShieldCheck, Terminal, Fingerprint, Radar
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import ParticleBackground from '@/components/ParticleBackground'

const STATS = [
  { label: 'Transactions Analyzed', value: 2847391, suffix: '+', prefix: '' },
  { label: 'Fraud Prevented', value: 98.7, suffix: '%', prefix: '' },
  { label: 'Amount Protected', value: 1240, suffix: 'Cr+', prefix: '₹' },
  { label: 'Response Time', value: 12, suffix: 'ms', prefix: '' },
]

const FEATURES = [
  {
    icon: Cpu,
    title: 'AI-Powered Detection',
    description: 'Machine learning models trained on millions of UPI transactions to identify fraud patterns in real-time with 99.2% accuracy.',
    color: 'text-cyan-400',
    glow: 'shadow-[0_0_20px_rgba(34,211,238,0.3)]',
  },
  {
    icon: Zap,
    title: 'Real-Time Alerts',
    description: 'Sub-millisecond fraud detection with instant alerts to block suspicious transactions before they complete.',
    color: 'text-purple-400',
    glow: 'shadow-[0_0_20px_rgba(139,92,246,0.3)]',
  },
  {
    icon: Network,
    title: 'Graph Analysis',
    description: 'Network analysis of transaction graphs to detect money mule networks, layering schemes, and organized fraud rings.',
    color: 'text-blue-400',
    glow: 'shadow-[0_0_20px_rgba(59,130,246,0.3)]',
  },
  {
    icon: Eye,
    title: 'Behavioral Biometrics',
    description: 'Continuous user behavior monitoring including typing patterns, device usage, and transaction timing anomalies.',
    color: 'text-cyan-400',
    glow: 'shadow-[0_0_20px_rgba(34,211,238,0.3)]',
  },
  {
    icon: Globe,
    title: 'Geo-Intelligence',
    description: 'Real-time geographic analysis with impossible travel detection and location-based risk scoring across all Indian states.',
    color: 'text-purple-400',
    glow: 'shadow-[0_0_20px_rgba(139,92,246,0.3)]',
  },
  {
    icon: Lock,
    title: 'Regulatory Compliance',
    description: 'Built for RBI, NPCI compliance. Full audit trails, data residency in India, and adherence to DPDP Act requirements.',
    color: 'text-blue-400',
    glow: 'shadow-[0_0_20px_rgba(59,130,246,0.3)]',
  },
]

const LIVE_ALERTS = [
  { type: 'blocked', msg: 'Blocked ₹75,000 transfer — velocity breach', time: '2s ago' },
  { type: 'flagged', msg: 'Flagged suspicious UPI ID pattern detected', time: '8s ago' },
  { type: 'safe', msg: 'Transaction verified — ₹450 Swiggy payment', time: '12s ago' },
  { type: 'blocked', msg: 'Money mule network detected — 14 accounts', time: '18s ago' },
  { type: 'flagged', msg: 'Off-hours transaction alert — ₹25,000', time: '24s ago' },
  { type: 'safe', msg: 'Biometric verified — ₹2,999 Amazon payment', time: '31s ago' },
]

function AnimatedCounter({ target, prefix = '', suffix = '' }: { target: number; prefix?: string; suffix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true
        const duration = 2000
        const steps = 60
        const increment = target / steps
        let current = 0
        const timer = setInterval(() => {
          current += increment
          if (current >= target) {
            setCount(target)
            clearInterval(timer)
          } else {
            setCount(Math.floor(current))
          }
        }, duration / steps)
      }
    })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [target])

  return (
    <div ref={ref} className="tabular-nums">
      {prefix}{count.toLocaleString('en-IN')}{suffix}
    </div>
  )
}

export default function Landing() {
  const navigate = useNavigate()
  const { scrollY } = useScroll()
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0])
  const heroY = useTransform(scrollY, [0, 400], [0, -60])
  const [alertIndex, setAlertIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setAlertIndex(i => (i + 1) % LIVE_ALERTS.length)
    }, 2500)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <ParticleBackground />

      {/* Ambient glow orbs */}
      <div className="fixed top-1/4 left-1/4 w-[600px] h-[600px] rounded-full opacity-5 blur-[120px] bg-cyan-400 pointer-events-none" />
      <div className="fixed top-1/3 right-1/4 w-[500px] h-[500px] rounded-full opacity-5 blur-[120px] bg-purple-500 pointer-events-none" />

      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-border/30 glass">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Shield className="w-7 h-7 text-cyan-400" />
              <div className="absolute inset-0 blur-md bg-cyan-400/40" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              <span className="gradient-text">Sentinel</span>
              <span className="text-muted-foreground font-normal"> AI</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            {['Features', 'How It Works', 'Enterprise', 'Pricing'].map(item => (
              <button key={item} className="hover:text-foreground transition-colors">{item}</button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/auth/login')}>
              Sign In
            </Button>
            <Button size="sm" className="neon-glow-cyan" onClick={() => navigate('/auth/signup')}>
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <motion.section
        style={{ opacity: heroOpacity, y: heroY }}
        className="relative z-10 min-h-screen flex items-center pt-16"
      >
        <div className="max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="mb-6 bg-cyan-500/10 text-cyan-400 border-cyan-500/30 text-xs">
                <span className="relative flex size-2 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex rounded-full size-2 bg-cyan-400" />
                </span>
                Live Fraud Monitoring • UPI Transactions
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-5xl lg:text-6xl font-bold leading-tight tracking-tight mb-6"
            >
              AI-Powered{' '}
              <span className="gradient-text">UPI Fraud</span>
              <br />Detection at{' '}
              <span className="neon-text-cyan">Scale</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-muted-foreground text-lg leading-relaxed mb-10 max-w-xl"
            >
              Enterprise-grade fraud intelligence for India's payment ecosystem.
              Detect, analyze and block fraudulent UPI transactions in under 12ms
              with 99.2% accuracy — protecting millions of customers 24/7.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-wrap gap-4 mb-12"
            >
              <Button
                size="lg"
                className="neon-glow-cyan gap-2 text-base"
                onClick={() => navigate('/dashboard')}
              >
                Launch Command Center <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="gap-2 text-base border-border/60 hover:border-cyan-500/50"
                onClick={() => navigate('/auth/login')}
              >
                <Eye className="w-4 h-4" /> Live Demo
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center gap-6 text-sm text-muted-foreground"
            >
              {[
                { icon: ShieldCheck, label: 'RBI Compliant' },
                { icon: Lock, label: 'ISO 27001' },
                { icon: Fingerprint, label: 'DPDP Ready' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-cyan-400" />
                  <span>{label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right — Live alert card */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative"
          >
            {/* Main dashboard preview card */}
            <div className="glass rounded-2xl p-6 neon-glow-cyan relative overflow-hidden">
              <div className="absolute inset-0 cyber-grid opacity-30" />

              {/* Header */}
              <div className="relative flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Radar className="w-5 h-5 text-cyan-400 animate-pulse-glow" />
                  <span className="font-semibold text-sm">Sentinel Command Center</span>
                </div>
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
                  <span className="animate-ping mr-1 size-1.5 rounded-full bg-green-400 inline-block" />
                  LIVE
                </Badge>
              </div>

              {/* Stats row */}
              <div className="relative grid grid-cols-3 gap-3 mb-6">
                {[
                  { label: 'Transactions/min', value: '2,847', color: 'text-cyan-400' },
                  { label: 'Fraud Rate', value: '1.3%', color: 'text-red-400' },
                  { label: 'Blocked Today', value: '₹14.2L', color: 'text-purple-400' },
                ].map(stat => (
                  <div key={stat.label} className="glass-strong rounded-lg p-3 text-center">
                    <div className={`text-lg font-bold tabular-nums ${stat.color}`}>{stat.value}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Live alerts feed */}
              <div className="relative space-y-2">
                <div className="text-xs text-muted-foreground mb-3 flex items-center gap-2">
                  <Activity className="w-3 h-3" /> Live Transaction Feed
                </div>
                <AnimatePresence mode="popLayout">
                  {LIVE_ALERTS.slice(alertIndex, alertIndex + 4).concat(
                    LIVE_ALERTS.slice(0, Math.max(0, alertIndex + 4 - LIVE_ALERTS.length))
                  ).map((alert, i) => (
                    <motion.div
                      key={`${alertIndex}-${i}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-3 glass rounded-lg px-3 py-2.5 text-xs"
                    >
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        alert.type === 'blocked' ? 'bg-red-400' :
                        alert.type === 'flagged' ? 'bg-yellow-400' : 'bg-green-400'
                      }`} />
                      <span className="flex-1 text-foreground/80">{alert.msg}</span>
                      <span className="text-muted-foreground">{alert.time}</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Floating mini cards */}
            <motion.div
              className="absolute -top-6 -right-6 glass rounded-xl p-4 text-xs neon-glow-purple"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="flex items-center gap-2 text-red-400 font-semibold">
                <AlertTriangle className="w-4 h-4" />
                Critical Alert
              </div>
              <div className="text-muted-foreground mt-1">₹1,00,000 blocked</div>
              <div className="text-muted-foreground">Risk: 99/100</div>
            </motion.div>

            <motion.div
              className="absolute -bottom-4 -left-4 glass rounded-xl p-4 text-xs neon-glow-cyan"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            >
              <div className="flex items-center gap-2 text-green-400 font-semibold">
                <CheckCircle className="w-4 h-4" />
                Verified Safe
              </div>
              <div className="text-muted-foreground mt-1">₹450 — Swiggy</div>
              <div className="text-muted-foreground">Risk: 12/100</div>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground text-xs"
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <span>Explore Platform</span>
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </motion.section>

      {/* Stats Section */}
      <section className="relative z-10 py-20 border-y border-border/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl font-bold gradient-text mb-2">
                  <AnimatedCounter target={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 bg-purple-500/10 text-purple-400 border-purple-500/30">
              <Zap className="w-3 h-3 mr-1" /> Core Capabilities
            </Badge>
            <h2 className="text-4xl font-bold mb-4">
              Built for India's{' '}
              <span className="gradient-text">Digital Payments</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Purpose-built for UPI's unique payment architecture with specialized models
              trained on NPCI transaction patterns.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="glass rounded-xl p-6 cursor-pointer group"
              >
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg glass-strong mb-4 ${feature.glow} transition-shadow group-hover:shadow-lg`}>
                  <feature.icon className={`w-6 h-6 ${feature.color}`} />
                </div>
                <h3 className="font-semibold mb-2 text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 py-24 border-y border-border/30">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4">
              How <span className="gradient-text">Sentinel AI</span> Works
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              End-to-end fraud detection pipeline from transaction initiation to real-time blocking.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: '01', icon: Activity, title: 'Ingest', desc: 'Every UPI transaction is ingested into our streaming pipeline in real-time' },
              { step: '02', icon: Cpu, title: 'Analyze', desc: '50+ ML models analyze transaction patterns, user behavior, and network graphs' },
              { step: '03', icon: TrendingUp, title: 'Score', desc: 'Risk score generated in <12ms with detailed fraud reason attribution' },
              { step: '04', icon: ShieldCheck, title: 'Act', desc: 'Automatic blocking, flagging, or approval based on configurable policy rules' },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative text-center"
              >
                {i < 3 && (
                  <div className="hidden md:block absolute top-6 left-[60%] w-[80%] h-px bg-gradient-to-r from-border to-transparent" />
                )}
                <div className="relative inline-flex items-center justify-center w-12 h-12 rounded-full glass neon-glow-cyan mb-4">
                  <item.icon className="w-5 h-5 text-cyan-400" />
                  <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-cyan-400/20 border border-cyan-400/50 text-cyan-400 text-[10px] flex items-center justify-center font-bold">
                    {item.step}
                  </div>
                </div>
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-24">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass rounded-2xl p-12 neon-glow-cyan relative overflow-hidden"
          >
            <div className="absolute inset-0 cyber-grid opacity-20" />
            <div className="relative">
              <Terminal className="w-12 h-12 text-cyan-400 mx-auto mb-6" />
              <h2 className="text-3xl font-bold mb-4">
                Start Protecting Your{' '}
                <span className="gradient-text">Payment Platform</span>
              </h2>
              <p className="text-muted-foreground mb-8">
                Join India's top payment companies using Sentinel AI to prevent UPI fraud.
                Deploy in minutes with our plug-and-play SDK.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="neon-glow-cyan gap-2" onClick={() => navigate('/dashboard')}>
                  <BarChart3 className="w-4 h-4" /> View Live Dashboard
                </Button>
                <Button size="lg" variant="outline" className="gap-2 border-border/60" onClick={() => navigate('/auth/signup')}>
                  Create Free Account <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/30 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-400" />
            <span className="font-semibold gradient-text">Sentinel AI</span>
            <span className="text-muted-foreground text-sm">— UPI Fraud Detection Platform</span>
          </div>
          <div className="text-sm text-muted-foreground">
            © 2025 Sentinel AI. Secured by design. Trusted by banks.
          </div>
        </div>
      </footer>
    </div>
  )
}
