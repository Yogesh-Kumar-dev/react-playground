import { z } from 'zod'
import { address, currency, isoDate, numeric, optional, positive, required } from '../../lib/validation'

export const saasSchema = z
    .object({
        seller: z.object({ name: required('the seller name'), address: address('the seller address'), email: z.email('Enter an email address') }),
        buyer: z.object({ name: required('the customer name'), address: address('the customer address') }),
        number: required('an invoice number', 24),
        date: isoDate,
        dueDate: isoDate,
        periodStart: isoDate,
        periodEnd: isoDate,
        customerId: optional(24),
        poNumber: optional(24),
        currency,
        paymentUrl: z.union([z.literal(''), z.url({ protocol: /^https$/, error: 'Enter a link that starts with https://' })]),
        plan: z.object({
            name: required('a plan name', 60),
            seats: positive('the number of seats', 100_000, 0),
            price: numeric('a price', 1_000_000, 2),
            discount: numeric('a discount', 100, 2),
        }),
        seatChanges: z
            .array(
                z
                    .object({
                        description: required('a description', 80),
                        seats: positive('the number of seats', 100_000, 0),
                        days: positive('the days used', 366, 0),
                        daysInPeriod: positive('the days in the period', 366, 0),
                    })
                    .refine((c) => c.days <= c.daysInPeriod, { path: ['days'], message: "Can't exceed the period" }),
            )
            .max(10),
        usage: z.object({
            name: required('what is metered', 60),
            unit: required('a unit', 20),
            quantity: numeric('the usage', 1_000_000_000, 3),
            tiers: z
                .array(z.object({ size: positive('a tier size', 1_000_000_000, 3), price: numeric('a price', 1_000_000, 2) }))
                .min(1, 'Add at least one tier')
                .max(6),
        }),
        taxLabel: required('a tax label', 40),
        taxRate: numeric('a tax rate', 100, 3),
        credit: numeric('a credit', 10_000_000, 2),
        creditNote: optional(40),
        bankDetails: optional(240),
    })
    .superRefine((invoice, ctx) => {
        if (invoice.dueDate < invoice.date) {
            ctx.addIssue({ code: 'custom', path: ['dueDate'], message: 'Must be on or after the issue date' })
        }
        if (invoice.periodEnd < invoice.periodStart) {
            ctx.addIssue({ code: 'custom', path: ['periodEnd'], message: 'Must be on or after the start' })
        }
    })

export type SaasInvoice = z.infer<typeof saasSchema>
