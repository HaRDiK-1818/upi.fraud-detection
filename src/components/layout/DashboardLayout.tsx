import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Shield, LayoutDashboard, Activity, CreditCard, BarChart3,
  AlertTriangle, Users, Bell, Search, ChevronLeft, ChevronRight,
  LogOut, Settings, Radar, Menu, X
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import ParticleBackground from '@/components/ParticleBackground'

const NAV_ITEMS = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Overview', exact: true },
  { path: '/dashboard/monitoring', icon: Activity, label: 'Live Monitor' },
  { path: '/dashboard/transactions', icon: CreditCard, label: 'Transactions' },
  { path: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/dashboard/alerts', icon: AlertTriangle, label: 'Fraud Alerts', badge: 5 },
  { path: '/dashboard/users', icon: Users, label: 'Users' },
]

export default function DashboardLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  function isActive(item: typeof NAV_ITEMS[0]) {
    if (item.exact) return location.pathname === item.path
    return location.pathname.startsWith(item.path)
  }

  return (
    <div className="min-h-screen bg-background flex">
      <ParticleBackground />

      {/* Sidebar */}
      <>
        {/* Desktop sidebar */}
        <motion.aside
          animate={{ width: collapsed ? 72 : 240 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="hidden md:flex flex-col fixed inset-y-0 left-0 z-40 border-r border-border/50 glass-strong overflow-hidden"
        >
          {/* Logo */}
          <div className="h-16 flex items-center px-4 border-b border-border/40 flex-shrink-0">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="relative flex-shrink-0">
                <Shield className="w-7 h-7 text-cyan-400" />
                <div className="absolute inset-0 blur-sm bg-cyan-400/40" />
              </div>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="font-bold text-base gradient-text whitespace-nowrap"
                >
                  Sentinel AI
                </motion.span>
              )}
            </div>
          </div>

          {/* Status pill */}
          {!collapsed && (
            <div className="px-4 py-3 border-b border-border/30">
              <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">
                <span className="relative flex size-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full size-2 bg-green-400" />
                </span>
                <span className="text-xs text-green-400 font-medium">System Operational</span>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map(item => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 relative group',
                  isActive(item)
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25 neon-glow-cyan'
                    : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground border border-transparent'
                )}
              >
                <item.icon className={cn('w-5 h-5 flex-shrink-0', isActive(item) ? 'text-cyan-400' : '')} />
                {!collapsed && (
                  <span className="flex-1 text-left truncate">{item.label}</span>
                )}
                {!collapsed && item.badge && (
                  <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-[10px] py-0 px-1.5 h-5 min-w-5">
                    {item.badge}
                  </Badge>
                )}
                {collapsed && item.badge && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-400" />
                )}
              </button>
            ))}
          </nav>

          {/* Bottom section */}
          <div className="border-t border-border/40 p-2 space-y-1">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors">
              <Settings className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>Settings</span>}
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-red-500/10 hover:text-red-400 transition-colors"
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>

          {/* Collapse button */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="absolute top-16 -right-3 w-6 h-6 rounded-full glass border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors z-50"
          >
            {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
          </button>
        </motion.aside>

        {/* Mobile overlay */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-40 bg-black/60 md:hidden"
                onClick={() => setMobileOpen(false)}
              />
              <motion.aside
                initial={{ x: -240 }}
                animate={{ x: 0 }}
                exit={{ x: -240 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="fixed inset-y-0 left-0 z-50 w-60 glass-strong border-r border-border/50 md:hidden flex flex-col"
              >
                <div className="h-16 flex items-center justify-between px-4 border-b border-border/40">
                  <div className="flex items-center gap-2">
                    <Shield className="w-6 h-6 text-cyan-400" />
                    <span className="font-bold gradient-text">Sentinel AI</span>
                  </div>
                  <button onClick={() => setMobileOpen(false)}>
                    <X className="w-5 h-5 text-muted-foreground" />
                  </button>
                </div>
                <nav className="flex-1 px-2 py-4 space-y-1">
                  {NAV_ITEMS.map(item => (
                    <button
                      key={item.path}
                      onClick={() => { navigate(item.path); setMobileOpen(false) }}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                        isActive(item)
                          ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25'
                          : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground border border-transparent'
                      )}
                    >
                      <item.icon className="w-5 h-5" />
                      <span>{item.label}</span>
                      {item.badge && (
                        <Badge className="ml-auto bg-red-500/20 text-red-400 border-red-500/30 text-[10px]">
                          {item.badge}
                        </Badge>
                      )}
                    </button>
                  ))}
                </nav>
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </>

      {/* Main content */}
      <div
        className="flex-1 flex flex-col min-h-screen transition-all duration-200"
        style={{ marginLeft: collapsed ? '72px' : '240px' }}
      >
        {/* Mobile margin override */}
        <div className="md:hidden" style={{ marginLeft: 0 }} />

        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 flex items-center justify-between px-6 border-b border-border/40 glass-strong flex-shrink-0">
          <div className="flex items-center gap-4">
            <button
              className="md:hidden text-muted-foreground hover:text-foreground"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 bg-input/40 border border-border/50 rounded-lg px-3 py-2 w-64">
              <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <input
                placeholder="Search transactions, UPI IDs..."
                className="bg-transparent text-sm outline-none placeholder:text-muted-foreground w-full"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
              <Radar className="w-3.5 h-3.5 text-cyan-400 animate-pulse-glow" />
              <span>Monitoring Active</span>
            </div>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-400" />
            </Button>
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400/30 to-purple-500/30 border border-cyan-500/30 flex items-center justify-center text-xs font-bold text-cyan-400">
                RS
              </div>
              <div className="hidden md:block">
                <div className="text-xs font-medium">Rahul Sharma</div>
                <div className="text-[10px] text-muted-foreground">Fraud Analyst</div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
