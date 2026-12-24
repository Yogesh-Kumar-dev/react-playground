import { describe, expect, it } from 'vitest'
import { amountInWords, daysBetween, formatDate, formatMoney, formatPaise, pdfFileName } from './format'

describe('amountInWords', () => {
    it.each([
        [0, 'Rupees zero only'],
        [5, 'Rupees zero and five paise only'],
        [1900, 'Rupees nineteen only'],
        [10_000_000, 'Rupees one lakh only'],
        [69_680_000, 'Rupees six lakh ninety-six thousand eight hundred only'],
        [1_234_567_890, 'Rupees one crore twenty-three lakh forty-five thousand six hundred seventy-eight and ninety paise only'],
        [100_000_000_000, 'Rupees one hundred crore only'],
    ])('%i paise', (paise, words) => {
        expect(amountInWords(paise)).toBe(words)
    })
})

it('groups rupees in lakhs and crores', () => {
    expect(formatPaise(1_234_567_890)).toBe('1,23,45,678.90')
})

it('puts the minus sign before the currency symbol', () => {
    expect(formatMoney(-2500, 'USD')).toBe('−$25.00')
})

it('formats dates without shifting the day', () => {
    expect(formatDate('2026-12-01')).toBe('1 Dec 2026')
})

it('counts nights across a month end', () => {
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3)
})

it('removes characters that file names cannot hold', () => {
    expect(pdfFileName('KSG/26-27/004182')).toBe('KSG-26-27-004182.pdf')
})
