import { z } from 'zod'
import {
    address, gstInvoiceNumber, gstin, gstinStateError, isoDate, numeric, optional, positive, required, state,
} from '../../lib/validation'

export const FREIGHT_GST_RATES = [0, 5, 12, 18]
export const MAX_SHIPMENTS = 300

// The limits keep each value inside its fixed-width column.
export const shipmentSchema = z.object({
    date: isoDate,
    lr: required('an LR number', 8),
    from: required('the origin', 24),
    to: required('the destination', 24),
    packages: positive('the packages', 100_000, 0),
    weight: positive('the weight', 40_000, 1),
    rate: numeric('a rate', 100, 2),
    other: numeric('other charges', 99_999, 2),
})

export const freightSchema = z
    .object({
        seller: z.object({ name: required('the transporter name', 60), address: address('the transporter address'), state, gstin }),
        buyer: z.object({ name: required('the customer name', 80), address: address('the customer address'), state, gstin }),
        number: gstInvoiceNumber,
        date: isoDate,
        dueDate: isoDate,
        periodStart: isoDate,
        periodEnd: isoDate,
        contract: optional(24),
        sac: z.string().trim().regex(/^\d{6}$/, 'Use 6 digits'),
        placeOfSupply: state,
        fuelPercent: numeric('a fuel surcharge', 100, 2),
        gstRate: z.number().refine((rate) => FREIGHT_GST_RATES.includes(rate), 'Choose a GST rate'),
        reverseCharge: z.boolean(),
        shipments: z.array(shipmentSchema).min(1, 'Add at least one shipment').max(MAX_SHIPMENTS),
        bank: z.object({ name: optional(60), account: optional(34), ifsc: optional(11) }),
        terms: optional(240),
    })
    .superRefine((invoice, ctx) => {
        const fail = (path: string[], message: string) => ctx.addIssue({ code: 'custom', path, message })
        for (const party of ['seller', 'buyer'] as const) {
            const error = gstinStateError(invoice[party].gstin, invoice[party].state)
            if (error) fail([party, 'gstin'], error)
        }
        if (invoice.dueDate < invoice.date) fail(['dueDate'], 'Must be on or after the invoice date')
        if (invoice.periodEnd < invoice.periodStart) fail(['periodEnd'], 'Must be on or after the start')
    })

export type FreightInvoice = z.infer<typeof freightSchema>
export type Shipment = z.infer<typeof shipmentSchema>
