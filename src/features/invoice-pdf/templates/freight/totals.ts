import { multiply, percentOf, sum, toMinor } from '../../lib/money'
import type { FreightInvoice, Shipment } from './schema'

export interface ShipmentRow extends Shipment {
    freight: number
    fuel: number
    otherAmount: number
    total: number
}

export interface RunningTotals {
    packages: number
    weight: number
    freight: number
    fuel: number
    other: number
    total: number
}

export function shipmentRow(shipment: Shipment, fuelPercent: number): ShipmentRow {
    const freight = multiply(shipment.weight, shipment.rate)
    const fuel = percentOf(freight, fuelPercent)
    const otherAmount = toMinor(shipment.other)
    return { ...shipment, freight, fuel, otherAmount, total: freight + fuel + otherAmount }
}

const addRows = (start: RunningTotals, rows: ShipmentRow[]): RunningTotals => ({
    packages: start.packages + sum(rows.map((r) => r.packages)),
    // Weights can have decimals, so they are added in thousandths.
    weight: (Math.round(start.weight * 1000) + sum(rows.map((r) => Math.round(r.weight * 1000)))) / 1000,
    freight: start.freight + sum(rows.map((r) => r.freight)),
    fuel: start.fuel + sum(rows.map((r) => r.fuel)),
    other: start.other + sum(rows.map((r) => r.otherAmount)),
    total: start.total + sum(rows.map((r) => r.total)),
})

const ZERO: RunningTotals = { packages: 0, weight: 0, freight: 0, fuel: 0, other: 0, total: 0 }

export interface FreightPage {
    firstIndex: number
    rows: ShipmentRow[]
    broughtForward: RunningTotals
    carriedForward: RunningTotals
}

// Rows that fit on a page. These follow from the fixed row and block heights in Document.tsx.
const FIRST_PAGE_ROWS = 25
const OTHER_PAGE_ROWS = 34
const CLOSING_ROWS = 17

/**
 * Decides which rows go on which page. react-pdf can break a table by itself, but it
 * can't add up the rows it placed on each page, and the carried-forward totals need that.
 */
export function planPages(rows: ShipmentRow[]): FreightPage[] {
    const pages: FreightPage[] = []
    let next = 0
    let broughtForward = ZERO

    while (next < rows.length) {
        const capacity = pages.length === 0 ? FIRST_PAGE_ROWS : OTHER_PAGE_ROWS
        const left = rows.length - next
        const isLast = left <= capacity - CLOSING_ROWS
        // Leave at least one row for the last page, so the closing block never stands alone.
        const count = isLast ? left : Math.min(capacity, left - 1)
        const pageRows = rows.slice(next, next + count)
        const carriedForward = addRows(broughtForward, pageRows)
        pages.push({ firstIndex: next, rows: pageRows, broughtForward, carriedForward })
        broughtForward = carriedForward
        next += count
    }
    return pages
}

export function calculateFreight(invoice: FreightInvoice) {
    const rows = invoice.shipments.map((shipment) => shipmentRow(shipment, invoice.fuelPercent))
    const pages = planPages(rows)
    const interState = invoice.seller.state !== invoice.placeOfSupply
    const half = interState ? 0 : sum(rows.map((row) => percentOf(row.total, invoice.gstRate / 2)))
    const igst = interState ? sum(rows.map((row) => percentOf(row.total, invoice.gstRate))) : 0
    const tax = half * 2 + igst
    const totals = pages[pages.length - 1].carriedForward

    return { pages, totals, interState, half, igst, tax, payable: totals.total + (invoice.reverseCharge ? 0 : tax) }
}
