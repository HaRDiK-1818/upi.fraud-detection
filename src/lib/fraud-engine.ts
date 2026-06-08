import type { FraudScoreResult, RiskCategory } from '@/types'

interface TransactionInput {
  amount: number
  sender_upi: string
  receiver_upi: string
  transaction_type: string
  hour?: number
  device_type?: string
  ip_address?: string
  location_city?: string
  recent_tx_count?: number
  recent_tx_amount?: number
}

export function calculateFraudScore(tx: TransactionInput): FraudScoreResult {
  let score = 0
  const reasons: string[] = []
  const hour = tx.hour ?? new Date().getHours()

  // Amount-based scoring
  if (tx.amount >= 100000) {
    score += 40
    reasons.push('Extremely high transaction amount (≥₹1,00,000)')
  } else if (tx.amount >= 50000) {
    score += 30
    reasons.push('Very high transaction amount (≥₹50,000)')
  } else if (tx.amount >= 25000) {
    score += 20
    reasons.push('High transaction amount (≥₹25,000)')
  } else if (tx.amount >= 10000) {
    score += 10
    reasons.push('Elevated transaction amount (≥₹10,000)')
  }

  // Off-hours (2 AM - 5 AM IST)
  if (hour >= 2 && hour <= 5) {
    score += 20
    reasons.push('Transaction during suspicious hours (2AM-5AM)')
  } else if (hour >= 23 || hour <= 1) {
    score += 10
    reasons.push('Late night transaction')
  }

  // Device anomalies
  if (tx.device_type === 'unknown' || tx.device_type === 'desktop') {
    score += 15
    reasons.push('Unusual device type detected')
  }

  // Velocity check
  if (tx.recent_tx_count && tx.recent_tx_count > 10) {
    score += 25
    reasons.push(`High velocity: ${tx.recent_tx_count} transactions in short period`)
  } else if (tx.recent_tx_count && tx.recent_tx_count > 5) {
    score += 15
    reasons.push('Elevated transaction frequency')
  }

  // Known suspicious IP ranges (simplified)
  if (tx.ip_address) {
    if (tx.ip_address.startsWith('185.220') || tx.ip_address.startsWith('45.33')) {
      score += 30
      reasons.push('Transaction from suspicious IP range')
    } else if (tx.ip_address.startsWith('192.168') || tx.ip_address.startsWith('10.')) {
      score += 15
      reasons.push('Transaction from private/unusual IP')
    }
  }

  // Suspicious UPI patterns
  if (
    tx.receiver_upi.includes('fake') ||
    tx.receiver_upi.includes('fraud') ||
    tx.receiver_upi.includes('mule') ||
    tx.receiver_upi.includes('unknown')
  ) {
    score += 35
    reasons.push('High-risk receiver UPI ID pattern')
  }

  if (
    tx.sender_upi.includes('bot') ||
    tx.sender_upi.includes('batch') ||
    tx.sender_upi.includes('rapid')
  ) {
    score += 30
    reasons.push('Suspicious sender UPI ID pattern')
  }

  // Round number amounts (common in fraud)
  if (tx.amount % 10000 === 0 && tx.amount >= 10000) {
    score += 8
    reasons.push('Round number amount pattern')
  }

  // Recent amount velocity
  if (tx.recent_tx_amount && tx.recent_tx_amount > 100000) {
    score += 20
    reasons.push('High cumulative amount in recent period')
  }

  // Cap at 100
  score = Math.min(100, score)

  let category: RiskCategory
  if (score >= 95) category = 'critical'
  else if (score >= 85) category = 'high'
  else if (score >= 70) category = 'medium'
  else category = 'low'

  const is_fraud = score >= 70

  return { score, category, reasons, is_fraud }
}

export function getRiskColor(category: RiskCategory): string {
  switch (category) {
    case 'critical': return 'text-red-400'
    case 'high': return 'text-orange-400'
    case 'medium': return 'text-yellow-400'
    case 'low': return 'text-green-400'
  }
}

export function getRiskBadgeClass(category: RiskCategory): string {
  switch (category) {
    case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30'
    case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
    case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    case 'low': return 'bg-green-500/20 text-green-400 border-green-500/30'
  }
}

export function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'completed': return 'bg-green-500/20 text-green-400 border-green-500/30'
    case 'flagged': return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
    case 'blocked': return 'bg-red-500/20 text-red-400 border-red-500/30'
    case 'pending': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    case 'failed': return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    default: return 'bg-muted text-muted-foreground border-border'
  }
}
