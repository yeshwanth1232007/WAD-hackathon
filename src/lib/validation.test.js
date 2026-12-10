import { describe, it, expect } from 'vitest'
import { validateEmail, validatePassword, validateAmount, validateAccountNumber } from './validation.js'

describe('validation (TC02/TC03/TC25/TC26)', () => {
  it('TC03 rejects an invalid email', () => { expect(validateEmail('not-an-email')).toBeTruthy(); expect(validateEmail('aarav@nova.bank')).toBeNull() })
  it('TC02 rejects a missing email', () => { expect(validateEmail('')).toBeTruthy() })
  it('rejects a weak password and accepts a strong one', () => {
    expect(validatePassword('short')).toBeTruthy()
    expect(validatePassword('alllowercase1')).toBeTruthy()
    expect(validatePassword('Customer@123')).toBeNull()
  })
  it('TC25/TC26 rejects zero and negative amounts', () => {
    expect(validateAmount(0, 10000)).toBeTruthy()
    expect(validateAmount(-500, 10000)).toBeTruthy()
    expect(validateAmount(500, 10000)).toBeNull()
  })
  it('TC24 rejects an amount above the balance', () => { expect(validateAmount(999999, 1000)).toMatch(/Insufficient/) })
  it('rejects a malformed account number and accepts NOVA1001001', () => {
    expect(validateAccountNumber('12345')).toBeTruthy()
    expect(validateAccountNumber('NOVA1001001')).toBeNull()
  })
})
