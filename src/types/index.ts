export type RiskCategory = 'low' | 'medium' | 'high' | 'critical'
export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'flagged' | 'blocked'
export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical'
export type AlertStatus = 'open' | 'investigating' | 'resolved' | 'false_positive'
export type AlertType =
  | 'suspicious_amount'
  | 'velocity'
  | 'location_anomaly'
  | 'new_device'
  | 'behavior_anomaly'
  | 'high_risk_recipient'
  | 'multiple_failures'
  | 'off_hours'

export interface Transaction {
  id: string
  transaction_id: string
  sender_upi: string
  receiver_upi: string
  sender_name: string
  receiver_name: string
  amount: number
  currency: string
  status: TransactionStatus
  transaction_type: 'p2p' | 'p2m' | 'subscription' | 'refund'
  payment_app: string
  device_id?: string
  device_type?: string
  ip_address?: string
  location_city?: string
  location_state?: string
  location_lat?: number
  location_lng?: number
  risk_score: number
  risk_category: RiskCategory
  is_fraud: boolean
  fraud_reasons?: string[]
  merchant_category?: string
  notes?: string
  created_at: string
  user_id?: string
}

export interface FraudAlert {
  id: string
  transaction_id: string
  alert_type: AlertType
  severity: AlertSeverity
  title: string
  description: string
  status: AlertStatus
  assigned_to?: string
  risk_score: number
  metadata: Record<string, unknown>
  resolved_at?: string
  created_at: string
  updated_at: string
  transaction?: Transaction
}

export interface UserProfile {
  id: string
  full_name: string
  email: string
  phone?: string
  upi_id?: string
  role: 'user' | 'admin' | 'analyst'
  risk_score: number
  is_flagged: boolean
  city?: string
  state?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface ActivityLog {
  id: string
  user_id?: string
  upi_id?: string
  action: string
  details: Record<string, unknown>
  ip_address?: string
  device?: string
  location?: string
  created_at: string
}

export interface Notification {
  id: string
  user_id?: string
  title: string
  message: string
  type: 'info' | 'warning' | 'error' | 'success' | 'fraud_alert'
  is_read: boolean
  metadata: Record<string, unknown>
  created_at: string
}

export interface DashboardStats {
  total_transactions: number
  fraud_transactions: number
  fraud_rate: number
  active_alerts: number
  avg_risk_score: number
  total_amount: number
  blocked_amount: number
}

export interface FraudScoreResult {
  score: number
  category: RiskCategory
  reasons: string[]
  is_fraud: boolean
}
