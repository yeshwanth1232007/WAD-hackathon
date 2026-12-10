// NOVA BANK demo store — mimics the Supabase tables in database/schema.sql.
// Demo-only: passwords are hashed with a simple synchronous hash (NOT production
// security). In Supabase mode Supabase Auth handles hashing server-side.
// All money is stored as a number with 2 decimals (NUMERIC(15,2) in Postgres).
import { validateEmail, validatePassword, validateAmount, validateAccountNumber } from './validation.js'

export const DB_KEY = 'nova_bank_db_v1'
export const SESSION_KEY = 'nova_bank_session_v1'

// Demo-only hash — deterministic, synchronous, for the offline demo store.
export function hashPassword(pw) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57
  const s = `nova-demo-salt::${String(pw)}`
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return `demo-sha-${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`
}

export function formatINR(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(n || 0))
}
export function fmtDate(d) { return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) }
export function fmtDateTime(d) { return new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }

const uid = (p) => `${p}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`
const refFor = () => `NOVATXN${new Date().toISOString().slice(0, 10).replaceAll('-', '')}${Math.floor(1000 + Math.random() * 9000)}`
const isoDaysAgo = (days, hour = 10) => { const d = new Date(); d.setDate(d.getDate() - days); d.setHours(hour, Math.floor(Math.random() * 50) + 5, 0, 0); return d.toISOString() }

// Deterministic pseudo-random for stable seed data
function rng(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

function buildSeed() {
  const rand = rng(20261210)
  const mkProfile = (id, name, email, role, pw, phone) => ({ id, name, email, role, phone, passwordHash: hashPassword(pw), createdAt: '2025-09-01T09:00:00.000Z' })
  const profiles = [
    mkProfile('u_aarav', 'Aarav Sharma', 'aarav@nova.bank', 'customer', 'Customer@123', '+91 98765 43210'),
    mkProfile('u_priya', 'Priya Nair', 'priya@nova.bank', 'customer', 'Customer@123', '+91 98765 43211'),
    mkProfile('u_kabir', 'Kabir Mehta', 'kabir@nova.bank', 'customer', 'Customer@123', '+91 98765 43212'),
    mkProfile('u_ananya', 'Ananya Iyer', 'ananya@nova.bank', 'customer', 'Customer@123', '+91 98765 43213'),
    mkProfile('u_rohan', 'Rohan Deshmukh', 'rohan.employee@nova.bank', 'employee', 'Employee@123', '+91 98765 43220'),
    mkProfile('u_aditi', 'Aditi Rao', 'admin@nova.bank', 'admin', 'Admin@123', '+91 98765 43230'),
    mkProfile('u_arjun', 'Arjun Kapoor', 'owner@nova.bank', 'owner', 'Owner@123', '+91 98765 43240'),
  ]
  const customers = [
    { id: 'c_aarav', profileId: 'u_aarav', name: 'Aarav Sharma', email: 'aarav@nova.bank', phone: '+91 98765 43210', kycStatus: 'verified', status: 'active' },
    { id: 'c_priya', profileId: 'u_priya', name: 'Priya Nair', email: 'priya@nova.bank', phone: '+91 98765 43211', kycStatus: 'verified', status: 'active' },
    { id: 'c_kabir', profileId: 'u_kabir', name: 'Kabir Mehta', email: 'kabir@nova.bank', phone: '+91 98765 43212', kycStatus: 'verified', status: 'active' },
    { id: 'c_ananya', profileId: 'u_ananya', name: 'Ananya Iyer', email: 'ananya@nova.bank', phone: '+91 98765 43213', kycStatus: 'pending', status: 'active' },
  ]
  const employees = [{ id: 'e_rohan', profileId: 'u_rohan', name: 'Rohan Deshmukh', email: 'rohan.employee@nova.bank', department: 'Customer Support', status: 'active' }]
  const administrators = [{ id: 'a_aditi', profileId: 'u_aditi', name: 'Aditi Rao', email: 'admin@nova.bank', status: 'active' }]
  const bank_accounts = [
    { id: 'acc_aarav_sav', customerId: 'c_aarav', accountNumber: 'NOVA1001001', type: 'Savings', balance: 284500, status: 'active', openedAt: '2025-09-01T09:00:00.000Z' },
    { id: 'acc_aarav_cur', customerId: 'c_aarav', accountNumber: 'NOVA1001002', type: 'Current', balance: 45200, status: 'active', openedAt: '2025-09-15T09:00:00.000Z' },
    { id: 'acc_priya', customerId: 'c_priya', accountNumber: 'NOVA1001003', type: 'Savings', balance: 156800, status: 'active', openedAt: '2025-09-02T09:00:00.000Z' },
    { id: 'acc_kabir', customerId: 'c_kabir', accountNumber: 'NOVA1001004', type: 'Savings', balance: 98400, status: 'active', openedAt: '2025-10-01T09:00:00.000Z' },
    { id: 'acc_ananya', customerId: 'c_ananya', accountNumber: 'NOVA1001005', type: 'Savings', balance: 62300, status: 'frozen', openedAt: '2025-10-10T09:00:00.000Z' },
  ]
  // Realistic 3-month history for Aarav's savings account + a few for others
  const credits = [
    ['Salary — TechNova Solutions', 185000, 'Salary'], ['Freelance — UI Design', 24000, 'Freelance'],
    ['Refund — Amazon India', 2499, 'Refund'], ['Interest Credit', 1240, 'Interest'], ['UPI Credit — Kabir Mehta', 5000, 'Transfer'],
  ]
  const debits = [
    ['Swiggy — Food Delivery', 649, 'Food'], ['Amazon India — Order', 3299, 'Shopping'], ['Netflix Subscription', 649, 'Entertainment'],
    ['BESCOM Electricity Bill', 1840, 'Utilities'], ['Uber — Airport Ride', 720, 'Travel'], ['Zomato — Dinner', 980, 'Food'],
    ['Rent — HSR Layout', 22000, 'Housing'], ['SIP — Index Fund', 10000, 'Investment'], ['Apollo Pharmacy', 1150, 'Health'],
    ['Flipkart — Headphones', 4999, 'Shopping'], ['Airtel Postpaid', 799, 'Utilities'], ['BookMyShow — Movie', 540, 'Entertainment'],
  ]
  const transactions = []
  let n = 0
  for (let m = 0; m < 3; m++) {
    for (const [desc, amt, cat] of credits) { transactions.push({ id: uid('tx'), accountId: 'acc_aarav_sav', type: 'credit', amount: amt, description: desc, category: cat, counterparty: desc.split('—')[1]?.trim() || 'NOVA BANK', reference: `NOVATXN${20251101 + m * 100 + n}`, date: isoDaysAgo(m * 30 + 2 + n, 9), status: 'completed', flagged: false }); n++ }
    for (const [desc, amt, cat] of debits) { transactions.push({ id: uid('tx'), accountId: 'acc_aarav_sav', type: 'debit', amount: amt, description: desc, category: cat, counterparty: desc.split('—')[0].trim(), reference: `NOVATXN${20251102 + m * 100 + n}`, date: isoDaysAgo(m * 30 + 3 + Math.floor(rand() * 20), 12), status: 'completed', flagged: false }); n++ }
  }
  transactions.push(
    { id: uid('tx'), accountId: 'acc_aarav_sav', type: 'debit', amount: 95000, description: 'Transfer — Unknown Merchant', category: 'Transfer', counterparty: 'Unknown Merchant', reference: 'NOVATXN202512091001', date: isoDaysAgo(1, 14), status: 'completed', flagged: true },
    { id: uid('tx'), accountId: 'acc_priya', type: 'credit', amount: 92000, description: 'Salary — DesignStudio', category: 'Salary', counterparty: 'DesignStudio', reference: 'NOVATXN202512011002', date: isoDaysAgo(9, 9), status: 'completed', flagged: false },
    { id: uid('tx'), accountId: 'acc_priya', type: 'debit', amount: 12500, description: 'Rent — Indiranagar', category: 'Housing', counterparty: 'Landlord', reference: 'NOVATXN202512021003', date: isoDaysAgo(8, 11), status: 'completed', flagged: false },
    { id: uid('tx'), accountId: 'acc_kabir', type: 'credit', amount: 75000, description: 'Salary — FinEdge', category: 'Salary', counterparty: 'FinEdge', reference: 'NOVATXN202512011004', date: isoDaysAgo(9, 9), status: 'completed', flagged: false },
  )
  transactions.sort((a, b) => new Date(b.date) - new Date(a.date))
  return {
    version: 1, seededAt: new Date().toISOString(),
    profiles, customers, employees, administrators, bank_accounts, transactions,
    beneficiaries: [
      { id: 'b1', customerId: 'c_aarav', name: 'Priya Nair', accountNumber: 'NOVA1001003', bank: 'NOVA BANK', nickname: 'Priya' },
      { id: 'b2', customerId: 'c_aarav', name: 'Kabir Mehta', accountNumber: 'NOVA1001004', bank: 'NOVA BANK', nickname: 'Kabir' },
      { id: 'b3', customerId: 'c_priya', name: 'Aarav Sharma', accountNumber: 'NOVA1001001', bank: 'NOVA BANK', nickname: 'Aarav' },
    ],
    notifications: [
      { id: uid('nt'), profileId: 'u_aarav', title: 'Salary credited', message: '₹1,85,000 credited to NOVA1001001 by TechNova Solutions.', date: isoDaysAgo(2, 9), read: false },
      { id: uid('nt'), profileId: 'u_aarav', title: 'Suspicious activity flagged', message: 'A ₹95,000 transfer was flagged for review. No action needed from you.', date: isoDaysAgo(1, 14), read: false },
      { id: uid('nt'), profileId: 'u_priya', title: 'Welcome to NOVA BANK', message: 'Your savings account is active. Explore your dashboard.', date: isoDaysAgo(5, 10), read: true },
    ],
    audit_logs: [
      { id: uid('al'), actor: 'admin@nova.bank', action: 'ACCOUNT_FROZEN', details: 'Account NOVA1001005 frozen pending KYC review.', date: isoDaysAgo(4, 11) },
      { id: uid('al'), actor: 'rohan.employee@nova.bank', action: 'TXN_FLAGGED', details: 'Transaction NOVATXN202512091001 flagged as suspicious.', date: isoDaysAgo(1, 14) },
      { id: uid('al'), actor: 'system', action: 'LOGIN', details: 'Owner signed in.', date: isoDaysAgo(0, 8) },
    ],
    customer_support: [
      { id: uid('cs'), customerId: 'c_aarav', subject: 'UPI limit query', status: 'resolved', note: 'Explained daily UPI limit of ₹1,00,000.', date: isoDaysAgo(6, 15), handledBy: 'Rohan Deshmukh' },
      { id: uid('cs'), customerId: 'c_ananya', subject: 'KYC documents pending', status: 'open', note: 'Awaiting address proof upload.', date: isoDaysAgo(2, 12), handledBy: 'Rohan Deshmukh' },
    ],
    flagged_transactions: [
      { id: uid('fl'), transactionRef: 'NOVATXN202512091001', accountNumber: 'NOVA1001001', amount: 95000, reason: 'Unusually large transfer to a new counterparty', flaggedBy: 'rohan.employee@nova.bank', status: 'under_review', date: isoDaysAgo(1, 14) },
    ],
    idempotencyKeys: {},
  }
}

function loadRaw() {
  try { const raw = localStorage.getItem(DB_KEY); if (raw) return JSON.parse(raw) } catch { /* corrupted -> reseed */ }
  return null
}
export function seedIfNeeded() {
  if (typeof localStorage === 'undefined') return buildSeed()
  let db = loadRaw()
  if (!db || db.version !== 1) { db = buildSeed(); localStorage.setItem(DB_KEY, JSON.stringify(db)) }
  return db
}
export function getDB() { return seedIfNeeded() }
export function saveDB(db) { localStorage.setItem(DB_KEY, JSON.stringify(db)) }
export function resetDemo() { localStorage.removeItem(DB_KEY); localStorage.removeItem(SESSION_KEY); return seedIfNeeded() }

export function getSession() {
  try { const s = localStorage.getItem(SESSION_KEY); return s ? JSON.parse(s) : null } catch { return null }
}
function setSession(profile) {
  const s = { userId: profile.id, email: profile.email, name: profile.name, role: profile.role, loginAt: new Date().toISOString() }
  localStorage.setItem(SESSION_KEY, JSON.stringify(s)); return s
}
export function logout() { localStorage.removeItem(SESSION_KEY) }
function audit(db, actor, action, details) { db.audit_logs.unshift({ id: uid('al'), actor, action, details, date: new Date().toISOString() }) }
function notify(db, profileId, title, message) { db.notifications.unshift({ id: uid('nt'), profileId, title, message, date: new Date().toISOString(), read: false }) }
const pub = (p) => ({ id: p.id, name: p.name, email: p.email, role: p.role, phone: p.phone })

export function login(email, password, role) {
  const db = getDB()
  const em = String(email || '').trim().toLowerCase()
  const profile = db.profiles.find((p) => p.email.toLowerCase() === em)
  if (!profile) throw new Error('Account not found. Check the email or sign up first.')
  if (role && profile.role !== role) throw new Error(`This account is a ${profile.role} account. Use the ${profile.role} login page.`)
  if (profile.passwordHash !== hashPassword(password)) throw new Error('Incorrect password. Please try again.')
  audit(db, profile.email, 'LOGIN', `${profile.role} signed in.`); saveDB(db)
  return { user: pub(profile), session: setSession(profile) }
}

export function signupCustomer({ name, email, phone, password }) {
  const db = getDB()
  const em = String(email || '').trim().toLowerCase()
  if (validateEmail(em)) throw new Error(validateEmail(em))
  if (validatePassword(password)) throw new Error(validatePassword(password))
  if (!name || name.trim().length < 2) throw new Error('Enter your full name.')
  if (db.profiles.some((p) => p.email.toLowerCase() === em)) throw new Error('An account with this email already exists. Please log in.')
  const profileId = uid('u'); const customerId = uid('c')
  const profile = { id: profileId, name: name.trim(), email: em, role: 'customer', phone: phone || '', passwordHash: hashPassword(password), createdAt: new Date().toISOString() }
  db.profiles.push(profile)
  db.customers.push({ id: customerId, profileId, name: name.trim(), email: em, phone: phone || '', kycStatus: 'pending', status: 'active' })
  const accNo = `NOVA${1001006 + db.bank_accounts.length}`
  const account = { id: uid('acc'), customerId, accountNumber: accNo, type: 'Savings', balance: 10000, status: 'active', openedAt: new Date().toISOString() }
  db.bank_accounts.push(account)
  db.transactions.unshift({ id: uid('tx'), accountId: account.id, type: 'credit', amount: 10000, description: 'Welcome bonus — Account opening', category: 'Bonus', counterparty: 'NOVA BANK', reference: refFor(), date: new Date().toISOString(), status: 'completed', flagged: false })
  notify(db, profileId, 'Welcome to NOVA BANK', `Your savings account ${accNo} is active with a ₹10,000 welcome credit.`)
  audit(db, em, 'CUSTOMER_SIGNUP', `New customer ${name.trim()} registered; account ${accNo} opened.`)
  saveDB(db)
  return { user: pub(profile), account, session: setSession(profile) }
}

export function validateTransfer({ fromAccountId, toAccountNumber, amount }) {
  const db = getDB()
  const from = db.bank_accounts.find((a) => a.id === fromAccountId)
  if (!from) return 'Select a source account.'
  if (from.status !== 'active') return 'Source account is not active.'
  const accErr = validateAccountNumber(toAccountNumber); if (accErr) return accErr
  const to = db.bank_accounts.find((a) => a.accountNumber === String(toAccountNumber).trim().toUpperCase())
  if (!to) return 'Recipient account not found. Check the account number.'
  if (to.id === from.id) return 'You cannot transfer to the same account.'
  if (to.status !== 'active') return 'Recipient account is not active.'
  const amtErr = validateAmount(amount, from.balance); if (amtErr) return amtErr
  return null
}

// Atomic transfer (single synchronous read-modify-write of the store —
// the demo equivalent of a Postgres transaction; in Supabase this is an
// RPC / Edge Function that updates both accounts in one transaction).
export function transferFunds({ fromAccountId, toAccountNumber, amount, description, idempotencyKey }) {
  const db = getDB()
  const key = idempotencyKey || `idem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  if (db.idempotencyKeys[key]) {
    const prev = db.idempotencyKeys[key]
    return { ...prev, duplicate: true }
  }
  const err = validateTransfer({ fromAccountId, toAccountNumber, amount })
  if (err) throw new Error(err)
  const n = Math.round(Number(amount) * 100) / 100
  const from = db.bank_accounts.find((a) => a.id === fromAccountId)
  const to = db.bank_accounts.find((a) => a.accountNumber === String(toAccountNumber).trim().toUpperCase())
  if (n > from.balance) throw new Error('Insufficient balance for this transfer.')
  const reference = refFor()
  const now = new Date().toISOString()
  const desc = (description || 'Fund transfer').trim()
  from.balance = Math.round((from.balance - n) * 100) / 100
  to.balance = Math.round((to.balance + n) * 100) / 100
  const debit = { id: uid('tx'), accountId: from.id, type: 'debit', amount: n, description: `${desc} — to ${to.accountNumber}`, category: 'Transfer', counterparty: to.accountNumber, reference, date: now, status: 'completed', flagged: false }
  const credit = { id: uid('tx'), accountId: to.id, type: 'credit', amount: n, description: `${desc} — from ${from.accountNumber}`, category: 'Transfer', counterparty: from.accountNumber, reference, date: now, status: 'completed', flagged: false }
  db.transactions.unshift(debit, credit)
  const result = { reference, amount: n, fromAccount: from.accountNumber, toAccount: to.accountNumber, fromBalance: from.balance, toBalance: to.balance, date: now, duplicate: false }
  db.idempotencyKeys[key] = result
  const fromProfile = db.profiles.find((p) => p.id === db.customers.find((c) => c.id === from.customerId)?.profileId)
  if (fromProfile) notify(db, fromProfile.id, 'Transfer successful', `${formatINR(n)} sent to ${to.accountNumber}. Ref: ${reference}`)
  audit(db, fromProfile?.email || 'customer', 'TRANSFER', `${formatINR(n)} from ${from.accountNumber} to ${to.accountNumber}. Ref ${reference}`)
  saveDB(db)
  return result
}

export function addBeneficiary(customerId, { name, accountNumber, nickname }) {
  const db = getDB()
  const err = validateAccountNumber(accountNumber); if (err) throw new Error(err)
  if (!name || name.trim().length < 2) throw new Error('Enter the beneficiary name.')
  if (db.beneficiaries.some((b) => b.customerId === customerId && b.accountNumber === accountNumber.trim().toUpperCase())) throw new Error('This beneficiary is already saved.')
  const b = { id: uid('b'), customerId, name: name.trim(), accountNumber: accountNumber.trim().toUpperCase(), bank: 'NOVA BANK', nickname: nickname || name.trim() }
  db.beneficiaries.push(b); saveDB(db); return b
}
export function flagTransaction(reference, reason, flaggedBy) {
  const db = getDB()
  const tx = db.transactions.find((t) => t.reference === reference)
  if (!tx) throw new Error('Transaction not found.')
  tx.flagged = true
  if (!db.flagged_transactions.some((f) => f.transactionRef === reference)) {
    db.flagged_transactions.unshift({ id: uid('fl'), transactionRef: reference, accountNumber: tx.counterparty, amount: tx.amount, reason: reason || 'Flagged for review', flaggedBy, status: 'under_review', date: new Date().toISOString() })
  }
  audit(db, flaggedBy || 'employee', 'TXN_FLAGGED', `Transaction ${reference} flagged: ${reason || 'review'}.`)
  saveDB(db); return tx
}
export function setAccountStatus(accountNumber, status, actor) {
  const db = getDB()
  const acc = db.bank_accounts.find((a) => a.accountNumber === accountNumber)
  if (!acc) throw new Error('Account not found.')
  if (!['active', 'frozen', 'closed'].includes(status)) throw new Error('Invalid account status.')
  acc.status = status
  audit(db, actor || 'admin', 'ACCOUNT_STATUS', `Account ${accountNumber} set to ${status}.`)
  saveDB(db); return acc
}
export function createEmployee({ name, email, password, department }, actor) {
  const db = getDB()
  if (db.profiles.some((p) => p.email.toLowerCase() === String(email).toLowerCase())) throw new Error('An account with this email already exists.')
  const profile = { id: uid('u'), name, email: String(email).toLowerCase(), role: 'employee', phone: '', passwordHash: hashPassword(password), createdAt: new Date().toISOString() }
  db.profiles.push(profile)
  db.employees.push({ id: uid('e'), profileId: profile.id, name, email: profile.email, department: department || 'Operations', status: 'active' })
  audit(db, actor || 'admin', 'EMPLOYEE_CREATED', `Employee ${name} (${email}) provisioned.`)
  saveDB(db); return pub(profile)
}
export function markNotificationRead(id) { const db = getDB(); const n = db.notifications.find((x) => x.id === id); if (n) { n.read = true; saveDB(db) } }
export function getAccountsForCustomer(customerId) { return getDB().bank_accounts.filter((a) => a.customerId === customerId) }
export function getTransactionsForAccount(accountId) { return getDB().transactions.filter((t) => t.accountId === accountId) }
export function getCustomerByProfile(profileId) { const db = getDB(); return db.customers.find((c) => c.profileId === profileId) }
export function monthlySummary(accountId) {
  const txns = getTransactionsForAccount(accountId)
  const months = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setMonth(d.getMonth() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-IN', { month: 'short' })
    const inMonth = txns.filter((t) => t.date.slice(0, 7) === key)
    months.push({ month: label, income: inMonth.filter((t) => t.type === 'credit').reduce((s, t) => s + t.amount, 0), expense: inMonth.filter((t) => t.type === 'debit').reduce((s, t) => s + t.amount, 0) })
  }
  return months
}
export function categoryBreakdown(accountId) {
  const map = {}
  for (const t of getTransactionsForAccount(accountId).filter((t) => t.type === 'debit')) map[t.category] = (map[t.category] || 0) + t.amount
  return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6)
}
