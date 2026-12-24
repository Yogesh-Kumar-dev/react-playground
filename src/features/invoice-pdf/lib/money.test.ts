import { describe, expect, it } from 'vitest'
import { multiply, percentOf, toMinor } from './money'

/** A repeatable random number generator, so that a failure can be reproduced. */
function randomInts(seed: number) {
    let state = seed
    return (max: number) => {
        state = (state * 48271) % 2147483647
        return state % max
    }
}

/** True when result is numerator ÷ denominator rounded to the nearest whole, with halves going up. */
function isRoundedHalfUp(result: number, numerator: bigint, denominator: bigint) {
    const difference = 2n * (BigInt(result) * denominator - numerator)
    return difference > -denominator && difference <= denominator
}

describe('multiply', () => {
    it('rounds half a paisa up', () => {
        expect(multiply(0.5, 0.01)).toBe(1)
        expect(multiply(0.499, 0.01)).toBe(0)
    })

    it('is exact where floating point is not', () => {
        // 1.005 * 100 is 100.49999999999999 in floating point.
        expect(multiply(1.005, 1)).toBe(101)
    })

    it('stays exact when the intermediate product is beyond Number.MAX_SAFE_INTEGER', () => {
        expect(multiply(999_999.999, 9_999_999.99, 0.01)).toBe(999_899_998_000_200)
    })

    it('applies the discount before rounding', () => {
        expect(multiply(3, 0.33, 50)).toBe(50)
    })

    it('matches exact arithmetic for random values', () => {
        const next = randomInts(7)
        for (let i = 0; i < 5000; i++) {
            const thousandths = next(1_000_000) + 1
            const minor = next(100_000_000)
            const discount = next(10_001)
            const result = multiply(thousandths / 1000, minor / 100, discount / 100)
            const exact = BigInt(thousandths) * BigInt(minor) * BigInt(10_000 - discount)
            expect(isRoundedHalfUp(result, exact, 10_000_000n), `${thousandths} × ${minor} less ${discount}`).toBe(true)
        }
    })
})

describe('percentOf', () => {
    it('handles rates with three decimals', () => {
        expect(percentOf(72_000, 8.875)).toBe(6390)
    })

    it('matches exact arithmetic for random values', () => {
        const next = randomInts(11)
        for (let i = 0; i < 5000; i++) {
            const minor = next(2_000_000_000)
            const rate = next(100_001)
            const exact = BigInt(minor) * BigInt(rate)
            expect(isRoundedHalfUp(percentOf(minor, rate / 1000), exact, 100_000n), `${rate} of ${minor}`).toBe(true)
        }
    })
})

it('converts major to minor units without floating-point loss', () => {
    // 1.15 * 100 is 114.99999999999999 in floating point.
    expect(toMinor(1.15)).toBe(115)
})
