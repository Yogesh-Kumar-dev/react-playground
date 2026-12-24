import { multiply, sum, toMinor } from '../../lib/money'
import type { FreelanceInvoice, Work } from './schema'

export const workAmount = (work: Work) => (work.billing === 'fixed' ? toMinor(work.price) : multiply(work.hours, work.price))

export function calculateFreelance({ work, depositPaid, exchangeRate, currency }: FreelanceInvoice) {
    const amounts = work.map(workAmount)
    const total = sum(amounts)
    const deposit = Math.min(toMinor(depositPaid), total)
    const showRupees = currency !== 'INR' && exchangeRate > 0
    return {
        amounts,
        total,
        deposit,
        due: total - deposit,
        /** The full value in paise, which is what GST returns ask for. */
        rupeeTotal: showRupees ? multiply(total / 100, exchangeRate) : null,
    }
}
