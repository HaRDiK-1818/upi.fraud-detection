import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, Mail, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import ParticleBackground from '@/components/ParticleBackground'

export default function ForgotPassword() {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await new Promise(r => setTimeout(r, 1200))
    setLoading(false)
    setSent(true)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <ParticleBackground />
      <div className="fixed top-1/3 left-1/3 w-[500px] h-[500px] rounded-full opacity-5 blur-[120px] bg-blue-500 pointer-events-none" />

      <div className="relative z-10 w-full max-w-md px-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="relative">
              <Shield className="w-8 h-8 text-cyan-400" />
              <div className="absolute inset-0 blur-md bg-cyan-400/40" />
            </div>
            <span className="font-bold text-xl gradient-text">Sentinel AI</span>
          </Link>
          <h1 className="text-2xl font-bold mb-2">Reset Password</h1>
          <p className="text-muted-foreground text-sm">We'll send you a secure reset link</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-8 neon-glow-cyan"
        >
          {!sent ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="pl-10 bg-input/50 border-border/60 focus:border-cyan-500/50"
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full neon-glow-cyan gap-2 h-11" disabled={loading}>
                {loading ? (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>Send Reset Link <ArrowRight className="w-4 h-4" /></>
                )}
              </Button>
            </form>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 mb-4">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="font-semibold mb-2">Reset link sent!</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Check your inbox at <span className="text-cyan-400">{email}</span> for the secure reset link.
              </p>
              <Button variant="outline" className="w-full border-border/60" asChild>
                <Link to="/auth/login"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Sign In</Link>
              </Button>
            </motion.div>
          )}

          {!sent && (
            <p className="text-center text-sm text-muted-foreground mt-6">
              <Link to="/auth/login" className="text-cyan-400 hover:text-cyan-300 transition-colors flex items-center justify-center gap-1">
                <ArrowLeft className="w-3 h-3" /> Back to Sign In
              </Link>
            </p>
          )}
        </motion.div>
      </div>
    </div>
  )
}
