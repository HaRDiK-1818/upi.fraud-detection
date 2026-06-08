import type { Transaction, FraudAlert } from '@/types'
import { calculateFraudScore } from './fraud-engine'

const INDIAN_NAMES = [
  'Rahul Sharma', 'Priya Mehta', 'Arun Kumar', 'Deepika Patel', 'Mohit Singh',
  'Anita Desai', 'Rohan Joshi', 'Kavitha Rao', 'Sanjay Gupta', 'Neha Sharma',
  'Ajay Kumar', 'Sunita Patel', 'Vivek Nair', 'Pooja Iyer', 'Suresh Reddy',
  'Meera Pillai', 'Vikram Bose', 'Anjali Singh', 'Ravi Shankar', 'Geeta Yadav',
  'Amit Tiwari', 'Nisha Verma', 'Kiran Murthy', 'Divya Chandra', 'Rajesh Gupta',
  'Lakshmi Narayanan', 'Harish Pandey', 'Swati Kapoor', 'Dinesh Bhatt', 'Rekha Srivastava',
]

const MERCHANTS = [
  { name: 'Swiggy India', upi: 'swiggy@upi', category: 'food_delivery' },
  { name: 'Zomato', upi: 'zomato@upi', category: 'food_delivery' },
  { name: 'Amazon India', upi: 'amazon@upi', category: 'ecommerce' },
  { name: 'Flipkart', upi: 'flipkart@upi', category: 'ecommerce' },
  { name: 'Netflix India', upi: 'netflix@upi', category: 'entertainment' },
  { name: 'Uber India', upi: 'uber@upi', category: 'transport' },
  { name: 'Ola Cabs', upi: 'ola@upi', category: 'transport' },
  { name: 'BigBasket', upi: 'bigbasket@upi', category: 'grocery' },
  { name: 'PharmEasy', upi: 'pharmeasy@upi', category: 'healthcare' },
  { name: 'MakeMyTrip', upi: 'makemytrip@upi', category: 'travel' },
  { name: 'Myntra Fashion', upi: 'myntra@upi', category: 'fashion' },
  { name: 'Disney+ Hotstar', upi: 'hotstar@upi', category: 'entertainment' },
  { name: 'BookMyShow', upi: 'bookmyshow@upi', category: 'entertainment' },
  { name: 'IRCTC', upi: 'irctc@upi', category: 'travel' },
  { name: 'Paytm Mall', upi: 'paytmmall@upi', category: 'ecommerce' },
]

const CITIES_STATES = [
  { city: 'Mumbai', state: 'Maharashtra', lat: 19.0760, lng: 72.8777 },
  { city: 'Delhi', state: 'Delhi', lat: 28.6139, lng: 77.2090 },
  { city: 'Bangalore', state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  { city: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  { city: 'Hyderabad', state: 'Telangana', lat: 17.3850, lng: 78.4867 },
  { city: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  { city: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  { city: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
  { city: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  { city: 'Kochi', state: 'Kerala', lat: 9.9312, lng: 76.2673 },
  { city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
  { city: 'Surat', state: 'Gujarat', lat: 21.1702, lng: 72.8311 },
  { city: 'Gurgaon', state: 'Haryana', lat: 28.4595, lng: 77.0266 },
  { city: 'Noida', state: 'Uttar Pradesh', lat: 28.5355, lng: 77.3910 },
  { city: 'Chandigarh', state: 'Punjab', lat: 30.7333, lng: 76.7794 },
]

const PAYMENT_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM', 'iMobile Pay', 'HDFC PayZapp', 'Axis Pay', 'BHIM SBI Pay', 'Amazon Pay']
const UPI_SUFFIXES = ['@paytm', '@gpay', '@phonepe', '@okaxis', '@okhdfcbank', '@okicici', '@oksbi', '@ybl', '@upi']

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function generateUpiId(name: string): string {
  const cleanName = name.toLowerCase().replace(/\s+/g, '.').slice(0, 12)
  return cleanName + rand(UPI_SUFFIXES)
}

function generateTxId(): string {
  return 'TXN' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase()
}

function generateIP(): string {
  const susp = Math.random() < 0.1
  if (susp) return rand(['185.220.101.' + randBetween(1, 255), '45.33.32.' + randBetween(1, 255), '192.168.1.' + randBetween(1, 255)])
  return `${randBetween(49, 122)}.${randBetween(1, 255)}.${randBetween(1, 255)}.${randBetween(1, 255)}`
}

export function generateTransaction(forceFraud = false): Transaction {
  const isP2P = Math.random() < 0.35
  const isFraudAttempt = forceFraud || Math.random() < 0.18

  const senderName = rand(INDIAN_NAMES)
  const merchant = rand(MERCHANTS)
  const location = rand(CITIES_STATES)
  const paymentApp = rand(PAYMENT_APPS)
  const devices = ['mobile', 'mobile', 'mobile', 'mobile', 'desktop', 'unknown']
  const deviceType = rand(devices)
  const now = new Date()
  const hour = now.getHours()

  let amount: number
  let receiverName: string
  let receiverUpi: string
  let senderUpi = generateUpiId(senderName)
  let transactionType: Transaction['transaction_type'] = 'p2m'
  let status: Transaction['status'] = 'completed'

  if (isFraudAttempt) {
    amount = rand([49999, 75000, 100000, 25000, 15000, 8500, 50000])
    const fraudNames = ['Unknown User', 'Suspicious Account', 'Fake Merchant', 'Mule Account', 'Batch Transfer Bot', 'Rapid Fire User']
    receiverName = rand(fraudNames)
    const fraudUPIs = ['unknown.user9@phonepe', 'suspicious.acc@ybl', 'fake.merchant@upi', 'mule.account@upi', 'overseas.upi@ybl', 'recipient.fake@upi']
    receiverUpi = rand(fraudUPIs)
    senderUpi = rand(['batch.transfer@upi', 'rapid.fire@phonepe', 'fraud.test@phonepe', senderUpi])
    transactionType = 'p2p'
    status = rand(['flagged', 'blocked', 'flagged'])
  } else if (isP2P) {
    amount = randBetween(100, 5000)
    receiverName = rand(INDIAN_NAMES.filter(n => n !== senderName))
    receiverUpi = generateUpiId(receiverName)
    transactionType = 'p2p'
  } else {
    amount = randBetween(50, 15000)
    receiverName = merchant.name
    receiverUpi = merchant.upi
    transactionType = Math.random() < 0.1 ? 'subscription' : 'p2m'
  }

  const recentTxCount = isFraudAttempt ? randBetween(8, 20) : randBetween(0, 4)
  const fraudResult = calculateFraudScore({
    amount,
    sender_upi: senderUpi,
    receiver_upi: receiverUpi,
    transaction_type: transactionType,
    hour,
    device_type: deviceType,
    ip_address: isFraudAttempt ? generateIP() : undefined,
    recent_tx_count: recentTxCount,
  })

  return {
    id: crypto.randomUUID(),
    transaction_id: generateTxId(),
    sender_upi: senderUpi,
    receiver_upi: receiverUpi,
    sender_name: senderName,
    receiver_name: receiverName,
    amount,
    currency: 'INR',
    status: fraudResult.is_fraud && status === 'completed' ? 'flagged' : status,
    transaction_type: transactionType,
    payment_app: paymentApp,
    device_type: deviceType,
    ip_address: generateIP(),
    location_city: location.city,
    location_state: location.state,
    location_lat: location.lat,
    location_lng: location.lng,
    risk_score: fraudResult.score,
    risk_category: fraudResult.category,
    is_fraud: fraudResult.is_fraud,
    fraud_reasons: fraudResult.reasons.length > 0 ? fraudResult.reasons : undefined,
    merchant_category: isP2P ? 'transfer' : merchant?.category,
    created_at: new Date().toISOString(),
  }
}

export function generateBulkTransactions(count = 50): Transaction[] {
  return Array.from({ length: count }, (_, i) => {
    const tx = generateTransaction(i % 8 === 0)
    const hoursAgo = Math.random() * 72
    const pastDate = new Date(Date.now() - hoursAgo * 3600 * 1000)
    return { ...tx, created_at: pastDate.toISOString() }
  }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}

export function generateFraudAlerts(transactions: Transaction[]): FraudAlert[] {
  const fraudTxs = transactions.filter(tx => tx.is_fraud).slice(0, 15)
  return fraudTxs.map(tx => {
    const alertTypes: FraudAlert['alert_type'][] = ['suspicious_amount', 'velocity', 'location_anomaly', 'new_device', 'behavior_anomaly', 'high_risk_recipient', 'off_hours']
    const alertType = rand(alertTypes)
    const severity = tx.risk_category === 'critical' ? 'critical' :
      tx.risk_category === 'high' ? 'high' :
      tx.risk_category === 'medium' ? 'medium' : 'low'

    const titles: Record<string, string> = {
      suspicious_amount: 'Suspicious Amount Detected',
      velocity: 'High Velocity Transaction Alert',
      location_anomaly: 'Geographic Anomaly Detected',
      new_device: 'New Device Login Alert',
      behavior_anomaly: 'Unusual Behavior Pattern',
      high_risk_recipient: 'High-Risk Recipient Flag',
      multiple_failures: 'Multiple Transaction Failures',
      off_hours: 'Off-Hours Transaction Alert',
    }

    const statuses: FraudAlert['status'][] = ['open', 'open', 'investigating', 'resolved']
    return {
      id: crypto.randomUUID(),
      transaction_id: tx.id,
      alert_type: alertType,
      severity: severity as FraudAlert['severity'],
      title: titles[alertType],
      description: tx.fraud_reasons?.[0] ?? `Risk score: ${tx.risk_score}/100 — ${tx.sender_name} → ${tx.receiver_name} (₹${tx.amount.toLocaleString('en-IN')})`,
      status: rand(statuses),
      risk_score: tx.risk_score,
      metadata: { transaction: tx },
      created_at: tx.created_at,
      updated_at: new Date().toISOString(),
      transaction: tx,
    }
  })
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDateTime(dateStr: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(dateStr))
}

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const seconds = Math.floor(diff / 1000)
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}
