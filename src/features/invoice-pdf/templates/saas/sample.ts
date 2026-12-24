import type { SaasInvoice } from './schema'

export const emptySeatChange: SaasInvoice['seatChanges'][number] = { description: '', seats: 1, days: 1, daysInPeriod: 30 }
export const emptyTier: SaasInvoice['usage']['tiers'][number] = { size: 1, price: 0 }

// Fictional companies and bank details.
export const sample: SaasInvoice = {
    seller: { name: 'Northpine Metrics, Inc.', address: '400 Example Street, Floor 6\nAustin, TX 78701, USA', email: 'billing@northpine.example' },
    buyer: { name: 'Fernhill Labs LLC', address: 'Attn: Accounts Payable\n18 Sample Avenue, Suite 902\nNew York, NY 10001, USA' },
    number: 'NPM-2026-01847',
    date: '2026-12-01',
    dueDate: '2026-12-31',
    periodStart: '2026-12-01',
    periodEnd: '2026-12-31',
    customerId: 'CUS-20418',
    poNumber: 'FH-3391',
    currency: 'USD',
    paymentUrl: 'https://pay.northpine.example/NPM-2026-01847',
    plan: { name: 'Business plan', seats: 25, price: 32, discount: 10 },
    seatChanges: [{ description: '5 seats added on 12 November', seats: 5, days: 19, daysInPeriod: 30 }],
    usage: {
        name: 'Events ingested, November',
        unit: 'M events',
        quantity: 18.2,
        tiers: [
            { size: 10, price: 0 },
            { size: 5, price: 18 },
            { size: 5, price: 14 },
        ],
    },
    taxLabel: 'Sales tax, NY',
    taxRate: 8.875,
    credit: 25,
    creditNote: 'INC-552',
    bankDetails: 'Example Bank, N.A.\nRouting 000000000\nAccount 0000000000',
}
