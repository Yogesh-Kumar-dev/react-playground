import { divideRoundHalfUp, multiply, percentOf, scaled, sum, toMinor } from '../../lib/money'
import type { SaasInvoice } from './schema'

export function calculateSaas({ plan, seatChanges, usage, taxRate, credit }: SaasInvoice) {
    const planAmount = multiply(plan.seats, plan.price)
    const discount = planAmount - multiply(plan.seats, plan.price, plan.discount)

    const seatAmounts = seatChanges.map(({ seats, days, daysInPeriod }) =>
        divideRoundHalfUp(BigInt(seats) * scaled(plan.price, 100) * BigInt(days), BigInt(daysInPeriod)),
    )

    // Fill each tier in turn. The last one takes whatever is left.
    let left = Math.round(usage.quantity * 1000)
    const tiers = usage.tiers.map((tier, i) => {
        const isLast = i === usage.tiers.length - 1
        const thousandths = isLast ? left : Math.min(left, Math.round(tier.size * 1000))
        left -= thousandths
        const quantity = thousandths / 1000
        return { quantity, price: tier.price, amount: multiply(quantity, tier.price) }
    })
    const usageAmount = sum(tiers.map((tier) => tier.amount))

    const subtotal = planAmount + sum(seatAmounts) + usageAmount
    // Tax is rounded on each line, after the discount, so it always matches the lines.
    const tax = sum([planAmount - discount, ...seatAmounts, usageAmount].map((amount) => percentOf(amount, taxRate)))
    const total = subtotal - discount + tax
    // A credit is money already owed to the customer, so it comes off after tax.
    const creditUsed = Math.min(toMinor(credit), total)

    return { planAmount, discount, seatAmounts, tiers, usageAmount, subtotal, tax, total, creditUsed, due: total - creditUsed }
}
