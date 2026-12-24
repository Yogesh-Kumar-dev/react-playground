import { describe, expect, it } from 'vitest'
import { sample } from './sample'
import { gstSchema } from './schema'
import { calculateTotals } from './totals'

const errorPaths = (invoice: unknown) => gstSchema.safeParse(invoice).error?.issues.map((issue) => issue.path.join('.')) ?? []

describe('totals', () => {
    it('matches the approved design', () => {
        expect(calculateTotals(sample)).toMatchObject({
            interState: false,
            taxable: 62_024_200,
            cgst: 3_827_880,
            sgst: 3_827_880,
            igst: 0,
            roundOff: 40,
            payable: 69_680_000,
        })
    })

    it('charges IGST when the place of supply is another state', () => {
        expect(calculateTotals({ ...sample, placeOfSupply: '36' })).toMatchObject({ interState: true, cgst: 0, sgst: 0, igst: 7_655_760 })
    })

    it('leaves the tax out of the payable amount under reverse charge', () => {
        const totals = calculateTotals({ ...sample, reverseCharge: true })
        expect(totals.payable).toBe(totals.taxable)
        expect(totals.tax).toBe(7_655_760)
    })

    it('rounds tax on each line, so the lines always add up to the total', () => {
        // 9% of ₹10.05 is 90.45 paise. Three lines give 3 × 90, not 271 from the sum.
        const line = { ...sample.lines[0], quantity: 1, rate: 10.05, discount: 0, gstRate: 18 }
        expect(calculateTotals({ ...sample, lines: [line, line, line] }).cgst).toBe(270)
    })

    it('groups the HSN summary by code and rate', () => {
        const { hsnRows, taxable, tax } = calculateTotals(sample)
        expect(hsnRows.map((row) => row.hsn)).toEqual(['853620', '853690', '853710', '854143', '854449'])
        expect(hsnRows.reduce((total, row) => total + row.taxable, 0)).toBe(taxable)
        expect(hsnRows.reduce((total, row) => total + row.cgst + row.sgst, 0)).toBe(tax)

        const sameCodeTwoRates = [sample.lines[0], { ...sample.lines[0], gstRate: 5 }]
        expect(calculateTotals({ ...sample, lines: sameCodeTwoRates }).hsnRows).toHaveLength(2)
    })
})

describe('validation', () => {
    it('accepts the sample', () => {
        expect(errorPaths(sample)).toEqual([])
    })

    it('rejects a GSTIN from another state', () => {
        expect(errorPaths({ ...sample, seller: { ...sample.seller, state: '27' } })).toEqual(['seller.gstin'])
    })

    it('rejects invoice numbers over 16 characters', () => {
        expect(errorPaths({ ...sample, number: 'KSG/26-27/0041821' })).toEqual(['number'])
    })

    it('rejects a due date before the invoice date', () => {
        expect(errorPaths({ ...sample, dueDate: '2026-12-23' })).toEqual(['dueDate'])
    })

    it('needs delivery details only when they differ from the buyer', () => {
        const noDelivery = { ...sample, shipTo: { name: '', address: '' } }
        expect(errorPaths(noDelivery)).toEqual(['shipTo.name', 'shipTo.address'])
        expect(errorPaths({ ...noDelivery, shipToBuyer: true })).toEqual([])
    })

    it('rejects an empty number input, which arrives as NaN', () => {
        expect(errorPaths({ ...sample, lines: [{ ...sample.lines[0], quantity: Number.NaN }] })).toEqual(['lines.0.quantity'])
    })
})
