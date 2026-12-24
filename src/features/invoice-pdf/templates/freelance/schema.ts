import { z } from 'zod'
import { address, currency, gstInvoiceNumber, gstin, isoDate, numeric, optional, positive, required } from '../../lib/validation'

export const MAX_WORK = 60

export const workSchema = z.discriminatedUnion('billing', [
    z.object({
        billing: z.literal('hourly'),
        title: required('a title', 80),
        details: optional(240),
        hours: positive('the hours', 10_000, 2),
        price: numeric('an hourly rate', 1_000_000, 2),
    }),
    z.object({
        billing: z.literal('fixed'),
        title: required('a title', 80),
        details: optional(240),
        // Kept so that switching back to hourly restores it, but not checked.
        hours: z.number().catch(1),
        price: numeric('a fee', 10_000_000, 2),
    }),
])

export const freelanceSchema = z
    .object({
        seller: z.object({
            name: required('your name', 60),
            role: optional(60),
            address: address('your address'),
            email: z.email('Enter an email address'),
            gstin: z.union([z.literal(''), gstin]),
        }),
        buyer: z.object({ name: required('the client name'), address: address('the client address') }),
        project: required('a project name', 80),
        number: gstInvoiceNumber,
        date: isoDate,
        dueDate: isoDate,
        currency,
        work: z.array(workSchema).min(1, 'Add at least one item').max(MAX_WORK),
        depositPaid: numeric('a deposit', 100_000_000, 2),
        exportUnderLut: z.boolean(),
        lutNumber: optional(30),
        sac: z.string().trim().regex(/^(\d{4}|\d{6})?$/, 'Use 4 or 6 digits'),
        exchangeRate: numeric('an exchange rate, or 0 to hide it', 10_000, 2),
        bankDetails: optional(300),
        note: optional(240),
    })
    .superRefine((invoice, ctx) => {
        const fail = (path: string[], message: string) => ctx.addIssue({ code: 'custom', path, message })
        if (invoice.dueDate < invoice.date) fail(['dueDate'], 'Must be on or after the invoice date')
        if (invoice.exportUnderLut && !invoice.seller.gstin) fail(['seller', 'gstin'], 'An export under LUT needs your GSTIN')
        if (invoice.exportUnderLut && !invoice.lutNumber) fail(['lutNumber'], 'Enter the LUT number')
    })

export type FreelanceInvoice = z.infer<typeof freelanceSchema>
export type Work = z.infer<typeof workSchema>
