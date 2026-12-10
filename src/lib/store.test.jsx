import { describe, it, expect, beforeEach } from 'vitest'
import { resetDemo, getDB, login, signupCustomer, transferFunds, validateTransfer, formatINR, addBeneficiary, flagTransaction, setAccountStatus } from './store.js'

beforeEach(() => { resetDemo() })

describe('customer authentication (TC01/TC04/TC05/TC06)', () => {
  it('TC05 logs in a customer with valid credentials', () => {
    const { user } = login('aarav@nova.bank', 'Customer@123', 'customer')
    expect(user.role).toBe('customer'); expect(user.name).toBe('Aarav Sharma')
  })
  it('TC06 rejects an incorrect password', () => { expect(() => login('aarav@nova.bank', 'Wrong@123', 'customer')).toThrow(/Incorrect password/) })
  it('rejects an unknown account', () => { expect(() => login('nobody@nova.bank', 'Customer@123', 'customer')).toThrow(/not found/) })
  it('TC11/TC15 blocks a customer using the admin role', () => { expect(() => login('aarav@nova.bank', 'Customer@123', 'admin')).toThrow(/customer account/) })
  it('TC01 signs up a new customer with a fresh account + welcome credit', () => {
    const { user, account } = signupCustomer({ name: 'Test User', email: 'test.user@nova.bank', phone: '+91 90000 00000', password: 'Test@1234' })
    expect(user.role).toBe('customer'); expect(account.balance).toBe(10000); expect(account.accountNumber).toMatch(/^NOVA\d+$/)
  })
  it('TC04 rejects signup with an existing email', () => {
    expect(() => signupCustomer({ name: 'Dup', email: 'aarav@nova.bank', phone: '', password: 'Test@1234' })).toThrow(/already exists/)
  })
  it('TC02/TC03 rejects signup with invalid email or weak password', () => {
    expect(() => signupCustomer({ name: 'X', email: 'bad', phone: '', password: 'Test@1234' })).toThrow(/valid email/)
    expect(() => signupCustomer({ name: 'Test User', email: 'new@nova.bank', phone: '', password: 'weak' })).toThrow(/at least 8/)
  })
})

describe('staff authentication (TC09/TC13/TC17)', () => {
  it('TC09 employee login works', () => { expect(login('rohan.employee@nova.bank', 'Employee@123', 'employee').user.role).toBe('employee') })
  it('TC13 admin login works', () => { expect(login('admin@nova.bank', 'Admin@123', 'admin').user.role).toBe('admin') })
  it('TC17 owner login works', () => { expect(login('owner@nova.bank', 'Owner@123', 'owner').user.role).toBe('owner') })
  it('TC10/TC14/TC18 rejects wrong staff passwords', () => { expect(() => login('admin@nova.bank', 'Nope@123', 'admin')).toThrow(/Incorrect password/) })
})

describe('banking operations (TC21-TC31)', () => {
  const from = () => getDB().bank_accounts.find((a) => a.accountNumber === 'NOVA1001001')
  it('TC21 account details load for the customer', () => { expect(from().balance).toBe(284500); expect(from().type).toBe('Savings') })
  it('TC23/TC28/TC29/TC30 successful transfer updates both balances and records transactions', () => {
    const r = transferFunds({ fromAccountId: from().id, toAccountNumber: 'NOVA1001003', amount: 5000, description: 'Test transfer', idempotencyKey: 'test-key-1' })
    expect(r.reference).toMatch(/^NOVATXN/)
    expect(getDB().bank_accounts.find((a) => a.accountNumber === 'NOVA1001001').balance).toBe(279500)
    expect(getDB().bank_accounts.find((a) => a.accountNumber === 'NOVA1001003').balance).toBe(161800)
    const recs = getDB().transactions.filter((t) => t.reference === r.reference)
    expect(recs).toHaveLength(2)
    expect(recs.map((t) => t.type).sort()).toEqual(['credit', 'debit'])
  })
  it('TC24 transfer with insufficient balance is rejected and balances are unchanged', () => {
    expect(() => transferFunds({ fromAccountId: from().id, toAccountNumber: 'NOVA1001003', amount: 999999, description: 'Too big', idempotencyKey: 'test-key-2' })).toThrow(/Insufficient/)
    expect(from().balance).toBe(284500)
  })
  it('TC25/TC26 zero and negative transfers are rejected', () => {
    expect(validateTransfer({ fromAccountId: from().id, toAccountNumber: 'NOVA1001003', amount: 0 })).toBeTruthy()
    expect(validateTransfer({ fromAccountId: from().id, toAccountNumber: 'NOVA1001003', amount: -100 })).toBeTruthy()
  })
  it('TC27 transfer to an invalid account is rejected', () => {
    expect(() => transferFunds({ fromAccountId: from().id, toAccountNumber: 'NOVA9999999', amount: 100, description: 'x', idempotencyKey: 'test-key-3' })).toThrow(/not found/)
  })
  it('rejects a transfer to the same account', () => {
    expect(validateTransfer({ fromAccountId: from().id, toAccountNumber: 'NOVA1001001', amount: 100 })).toMatch(/same account/)
  })
  it('TC31 duplicate idempotency key returns the same transaction without double-debit', () => {
    const args = { fromAccountId: from().id, toAccountNumber: 'NOVA1001003', amount: 2000, description: 'Dup test', idempotencyKey: 'dup-key-9' }
    const first = transferFunds(args)
    const second = transferFunds(args)
    expect(second.duplicate).toBe(true); expect(second.reference).toBe(first.reference)
    expect(from().balance).toBe(282500) // debited once, not twice
  })
  it('TC32/TC35 seed data is queryable (customers, beneficiaries, flagged txns)', () => {
    const db = getDB()
    expect(db.customers.length).toBeGreaterThanOrEqual(4)
    expect(db.beneficiaries.some((b) => b.accountNumber === 'NOVA1001003')).toBe(true)
    expect(db.flagged_transactions.length).toBeGreaterThanOrEqual(1)
  })
  it('TC36 employee can flag a transaction', () => {
    const tx = getDB().transactions.find((t) => !t.flagged)
    flagTransaction(tx.reference, 'Test flag', 'rohan.employee@nova.bank')
    expect(getDB().transactions.find((t) => t.reference === tx.reference).flagged).toBe(true)
  })
  it('TC34 admin can freeze and reactivate an account', () => {
    setAccountStatus('NOVA1001003', 'frozen', 'admin@nova.bank')
    expect(getDB().bank_accounts.find((a) => a.accountNumber === 'NOVA1001003').status).toBe('frozen')
    setAccountStatus('NOVA1001003', 'active', 'admin@nova.bank')
    expect(getDB().bank_accounts.find((a) => a.accountNumber === 'NOVA1001003').status).toBe('active')
  })
  it('beneficiary add rejects duplicates and bad account numbers', () => {
    expect(() => addBeneficiary('c_aarav', { name: 'Priya Nair', accountNumber: 'NOVA1001003' })).toThrow(/already saved/)
    expect(() => addBeneficiary('c_aarav', { name: 'Bad', accountNumber: '123' })).toThrow(/NOVA/)
  })
  it('formatINR formats Indian rupees', () => { expect(formatINR(284500)).toContain('2,84,500') })
})
