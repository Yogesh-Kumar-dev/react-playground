import { z } from 'zod'
import {
    address, gstInvoiceNumber, gstin, gstinStateError, isoDate, numeric, optional, positive, required, state,
} from '../../lib/validation'

export const GST_RATES = [0, 0.25, 3, 5, 12, 18, 28, 40]
export const UNITS = ['NOS', 'PCS', 'KGS', 'MTR', 'LTR', 'BOX', 'SET', 'HRS', 'OTH']
export const MAX_LINES = 300

export const lineSchema = z.object({
    description: required('a description'),
    details: optional(),
    hsn: z.string().trim().regex(/^\d{4}(\d{2}){0,2}$/, 'Use 4, 6 or 8 digits'),
    quantity: positive('a quantity', 1_000_000, 3),
    unit: z.enum(UNITS),
    rate: numeric('a rate', 9_999_999, 2),
    discount: numeric('a discount', 100, 2),
    gstRate: z.number().refine((rate) => GST_RATES.includes(rate), 'Choose a GST rate'),
})

export const gstSchema = z
    .object({
        seller: z.object({ name: required('the seller name'), address: address('the seller address'), state, gstin, contact: optional() }),
        buyer: z.object({
            name: required('the buyer name'),
            address: address('the buyer address'),
            state,
            gstin: z.union([z.literal(''), gstin]),
        }),
        shipToBuyer: z.boolean(),
        shipTo: z.object({ name: optional(), address: optional(240) }),
        number: gstInvoiceNumber,
        date: isoDate,
        dueDate: isoDate,
        placeOfSupply: state,
        reverseCharge: z.boolean(),
        poNumber: optional(40),
        ewayBill: optional(20),
        vehicle: optional(20),
        lines: z.array(lineSchema).min(1, 'Add at least one item').max(MAX_LINES),
        roundOff: z.boolean(),
        bank: z.object({ name: optional(), account: optional(34), ifsc: optional(11) }),
        terms: optional(400),
    })
    .superRefine((invoice, ctx) => {
        const fail = (path: string[], message: string) => ctx.addIssue({ code: 'custom', path, message })
        for (const party of ['seller', 'buyer'] as const) {
            const error = gstinStateError(invoice[party].gstin, invoice[party].state)
            if (error) fail([party, 'gstin'], error)
        }
        if (invoice.dueDate < invoice.date) fail(['dueDate'], 'Must be on or after the invoice date')
        if (!invoice.shipToBuyer) {
            if (!invoice.shipTo.name) fail(['shipTo', 'name'], 'Enter the delivery name')
            if (!invoice.shipTo.address) fail(['shipTo', 'address'], 'Enter the delivery address')
        }
    })

export type GstInvoice = z.infer<typeof gstSchema>
export type GstLine = z.infer<typeof lineSchema>
