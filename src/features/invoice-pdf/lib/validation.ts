import { z } from 'zod'
import { GST_STATES } from './states'

// Building blocks shared by the template schemas.

export const required = (label: string, max = 120) =>
    z.string().trim().min(1, `Enter ${label}`).max(max, `Keep this under ${max} characters`)

export const optional = (max = 120) => z.string().trim().max(max, `Keep this under ${max} characters`)

export const address = (label: string) =>
    required(label, 240).refine((text) => text.split('\n').length <= 5, 'Use at most 5 lines')

export const isoDate = z.iso.date('Enter a date')

export const state = z.string().refine((code) => GST_STATES.some((s) => s.code === code), 'Choose a state')

const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/
export const gstin = z.string().trim().toUpperCase().regex(GSTIN, 'Enter a 15-character GSTIN')

/** Returns a message when a GSTIN belongs to a different state from the one chosen. */
export const gstinStateError = (id: string, code: string) =>
    id && id.slice(0, 2) !== code ? `This GSTIN starts with ${id.slice(0, 2)}, but the state code is ${code}` : null

// CGST Rule 46: at most 16 characters, letters, digits, "-" and "/".
export const gstInvoiceNumber = z
    .string()
    .trim()
    .min(1, 'Enter an invoice number')
    .max(16, 'Use at most 16 characters')
    .regex(/^[A-Za-z0-9/-]+$/, 'Use only letters, digits, - and /')

/** Number inputs give NaN when empty, which fails with the "Enter …" message. */
export const numeric = (label: string, max: number, decimals: number) =>
    z
        .number({ error: `Enter ${label}` })
        .min(0, 'Must be 0 or more')
        .max(max, `Must be ${max.toLocaleString('en-IN')} or less`)
        .refine(
            (n) => Math.abs(n * 10 ** decimals - Math.round(n * 10 ** decimals)) < 1e-4,
            decimals ? `Use up to ${decimals} decimals` : 'Use a whole number',
        )

export const positive = (label: string, max: number, decimals: number) =>
    numeric(label, max, decimals).refine((n) => n > 0, 'Must be more than 0')

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR']
export const currency = z.enum(CURRENCIES)
