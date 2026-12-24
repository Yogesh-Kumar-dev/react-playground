import { Font, renderToBuffer } from '@react-pdf/renderer'
import { describe, expect, it, vi } from 'vitest'
import { FreightDocument } from './Document'
import { sample, sampleShipments } from './sample'
import { freightSchema, type FreightInvoice } from './schema'
import { calculateFreight } from './totals'

// The app loads fonts by URL. Here they are read from disk, with the same family name.
vi.mock('../../pdf/fonts', () => {
    const file = (name: string) => decodeURIComponent(new URL(`../../pdf/fonts/${name}.woff`, import.meta.url).pathname)
    Font.register({
        family: 'IBM Plex Sans Condensed',
        fonts: [
            { src: file('IBMPlexSansCondensed-Regular'), fontWeight: 400 },
            { src: file('IBMPlexSansCondensed-SemiBold'), fontWeight: 600 },
            { src: file('IBMPlexSansCondensed-Bold'), fontWeight: 700 },
        ],
    })
    return { PLEX_CONDENSED: 'IBM Plex Sans Condensed' }
})

const withRows = (count: number): FreightInvoice => ({ ...sample, shipments: sampleShipments(count) })

describe('totals', () => {
    it('matches the approved design, with tax rounded on each shipment', () => {
        const { totals, tax, payable, pages } = calculateFreight(sample)
        expect(totals).toEqual({ packages: 3359, weight: 120_810, freight: 51_412_450, fuel: 4_112_996, other: 920_000, total: 56_445_446 })
        expect(tax).toBe(2_822_284)
        expect(payable).toBe(56_445_446)
        expect(pages.map((page) => page.rows.length)).toEqual([25, 34, 5])
    })

    it('adds the tax when the transporter charges it', () => {
        expect(calculateFreight({ ...sample, reverseCharge: false }).payable).toBe(59_267_730)
    })

    it('charges IGST when the place of supply is another state', () => {
        const { half, igst } = calculateFreight({ ...sample, placeOfSupply: '33' })
        expect(half).toBe(0)
        expect(igst).toBeGreaterThan(0)
    })
})

describe('page plan', () => {
    // Every length up to 100, then the longest allowed.
    it.each([...Array.from({ length: 100 }, (_, i) => i + 1), 300])('%i rows', (count) => {
        const { pages, totals } = calculateFreight(withRows(count))

        expect(pages.flatMap((page) => page.rows.map((row) => row.lr))).toEqual(sampleShipments(count).map((row) => row.lr))
        pages.forEach((page, i) => {
            expect(page.rows.length).toBeGreaterThan(0)
            expect(page.firstIndex).toBe(pages.slice(0, i).reduce((rows, previous) => rows + previous.rows.length, 0))
            expect(page.carriedForward.total).toBe(page.broughtForward.total + page.rows.reduce((total, row) => total + row.total, 0))
            if (i > 0) expect(page.broughtForward).toEqual(pages[i - 1].carriedForward)
        })
        expect(pages[pages.length - 1].carriedForward).toEqual(totals)
    })
})

/** The longest text and widest numbers the form allows, to use up as much space as possible. */
function fullest(count: number): FreightInvoice {
    const address = Array(5).fill('Long address line for a warehouse').join('\n')
    return {
        ...sample,
        seller: { ...sample.seller, name: 'Transporter '.repeat(5).trim(), address },
        buyer: { ...sample.buyer, name: 'Customer '.repeat(8).trim(), address },
        terms: 'Terms '.repeat(39).trim(),
        shipments: sampleShipments(count).map((row) => ({
            ...row,
            from: 'A long place of origin',
            to: 'A long destination name',
            weight: 39_999.5,
            rate: 99.99,
            other: 99_999,
        })),
    }
}

// planPages() assumes row and header heights. These render the PDF to prove that they still hold.
describe('rendered PDF', () => {
    // 1 to 60 covers every way of ending on page 1 or page 2.
    const fullestCounts = [...Array.from({ length: 60 }, (_, i) => i + 1), 300]
    it.each([
        ...[1, 64, 300].map((count) => ['sample', count] as const),
        ...fullestCounts.map((count) => ['fullest', count] as const),
    ])(
        '%s invoice with %i rows has the planned number of pages',
        async (kind, count) => {
            const invoice = kind === 'sample' ? withRows(count) : fullest(count)
            expect(freightSchema.safeParse(invoice).error?.issues).toBeUndefined()

            const pdf = (await renderToBuffer(FreightDocument({ data: invoice }))).toString('latin1')
            expect(pdf.match(/\/Type \/Page\b(?!s)/g)).toHaveLength(calculateFreight(invoice).pages.length)
        },
        30_000,
    )
})
