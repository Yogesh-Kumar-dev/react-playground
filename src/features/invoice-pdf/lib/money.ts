// Amounts are whole minor units: paise or cents. Form values become integers once,
// and products use BigInt, so no floating-point error can reach a total.

export const divideRoundHalfUp = (numerator: bigint, denominator: bigint) =>
    Number((numerator * 2n + denominator) / (denominator * 2n))

export const scaled = (value: number, factor: number) => BigInt(Math.round(value * factor))

export const toMinor = (value: number) => Math.round(value * 100)

/** quantity (up to 3 decimals) × price (up to 2 decimals), less a percentage. */
export const multiply = (quantity: number, price: number, discountPercent = 0) =>
    divideRoundHalfUp(
        scaled(quantity, 1000) * scaled(price, 100) * (10_000n - scaled(discountPercent, 100)),
        1000n * 10_000n,
    )

/** A percentage with up to 3 decimals, such as 8.875. */
export const percentOf = (minor: number, percent: number) =>
    divideRoundHalfUp(BigInt(minor) * scaled(percent, 1000), 100_000n)

export const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
