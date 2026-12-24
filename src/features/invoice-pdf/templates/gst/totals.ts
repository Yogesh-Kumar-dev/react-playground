import { multiply, percentOf } from '../../lib/money'
import type { GstInvoice, GstLine } from './schema'

export const lineTaxable = (line: Pick<GstLine, 'quantity' | 'rate' | 'discount'>) =>
    multiply(line.quantity, line.rate, line.discount)

export interface TaxAmounts {
    taxable: number
    cgst: number
    sgst: number
    igst: number
}

export interface HsnRow extends TaxAmounts {
    hsn: string
    gstRate: number
}

export interface GstTotals extends TaxAmounts {
    interState: boolean
    lineTaxables: number[]
    hsnRows: HsnRow[]
    tax: number
    roundOff: number
    payable: number
}

export function calculateTotals(invoice: GstInvoice): GstTotals {
    const interState = invoice.seller.state !== invoice.placeOfSupply
    const total: TaxAmounts = { taxable: 0, cgst: 0, sgst: 0, igst: 0 }
    const hsnRows = new Map<string, HsnRow>()
    const lineTaxables: number[] = []

    for (const line of invoice.lines) {
        const taxable = lineTaxable(line)
        // Tax is rounded on each line, so totals always equal the sum of the lines.
        const half = interState ? 0 : percentOf(taxable, line.gstRate / 2)
        const igst = interState ? percentOf(taxable, line.gstRate) : 0

        const key = `${line.hsn}|${line.gstRate}`
        const row = hsnRows.get(key) ?? { hsn: line.hsn, gstRate: line.gstRate, taxable: 0, cgst: 0, sgst: 0, igst: 0 }
        hsnRows.set(key, row)
        for (const target of [total, row]) {
            target.taxable += taxable
            target.cgst += half
            target.sgst += half
            target.igst += igst
        }
        lineTaxables.push(taxable)
    }

    const tax = total.cgst + total.sgst + total.igst
    // Under reverse charge the buyer pays the tax directly, so it isn't payable here.
    const exact = total.taxable + (invoice.reverseCharge ? 0 : tax)
    const payable = invoice.roundOff ? Math.round(exact / 100) * 100 : exact

    return {
        ...total,
        interState,
        lineTaxables,
        hsnRows: [...hsnRows.values()].sort((a, b) => a.hsn.localeCompare(b.hsn) || a.gstRate - b.gstRate),
        tax,
        roundOff: payable - exact,
        payable,
    }
}
