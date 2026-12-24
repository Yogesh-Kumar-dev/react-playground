import { describe, expect, it } from 'vitest'
import { sample } from './sample'
import { saasSchema, type SaasInvoice } from './schema'
import { calculateSaas } from './totals'

const withUsage = (quantity: number): SaasInvoice => ({ ...sample, usage: { ...sample.usage, quantity } })

it('accepts the sample', () => {
    expect(saasSchema.safeParse(sample).success).toBe(true)
})

it('matches the approved design', () => {
    expect(calculateSaas(sample)).toMatchObject({
        planAmount: 80_000,
        discount: 8000,
        seatAmounts: [10_133],
        usageAmount: 13_480,
        subtotal: 103_613,
        tax: 8485,
        total: 104_098,
        creditUsed: 2500,
        due: 101_598,
    })
})

describe('usage tiers', () => {
    it.each([
        [0, [0, 0, 0]],
        [10, [10, 0, 0]],
        [10.001, [10, 0.001, 0]],
        [15, [10, 5, 0]],
        // The last tier has no upper limit, whatever its size says.
        [500, [10, 5, 485]],
    ])('splits %d units', (quantity, expected) => {
        expect(calculateSaas(withUsage(quantity)).tiers.map((tier) => tier.quantity)).toEqual(expected)
    })
})

it('never credits more than the total', () => {
    const { creditUsed, total, due } = calculateSaas({ ...sample, credit: 1_000_000 })
    expect(creditUsed).toBe(total)
    expect(due).toBe(0)
})
