import { expect, it } from 'vitest'
import { sample } from './sample'
import { freelanceSchema } from './schema'
import { calculateFreelance } from './totals'

const errorPaths = (invoice: unknown) => freelanceSchema.safeParse(invoice).error?.issues.map((issue) => issue.path.join('.')) ?? []

it('accepts the sample', () => {
    expect(errorPaths(sample)).toEqual([])
})

it('adds hourly and fixed work, then takes off the deposit', () => {
    expect(calculateFreelance(sample)).toMatchObject({
        amounts: [120_000, 255_750, 154_000, 50_875],
        total: 580_625,
        deposit: 150_000,
        due: 430_625,
        rupeeTotal: 65_262_250,
    })
})

it('ignores the hours on fixed fees', () => {
    const work = [{ ...sample.work[0], hours: 99 }]
    expect(calculateFreelance({ ...sample, work }).total).toBe(120_000)
})

it('hides the rupee equivalent when billing in rupees or without a rate', () => {
    expect(calculateFreelance({ ...sample, currency: 'INR' }).rupeeTotal).toBeNull()
    expect(calculateFreelance({ ...sample, exchangeRate: 0 }).rupeeTotal).toBeNull()
})

it('needs a GSTIN and an LUT number for an export under LUT', () => {
    const incomplete = { ...sample, lutNumber: '', seller: { ...sample.seller, gstin: '' } }
    expect(errorPaths(incomplete)).toEqual(['seller.gstin', 'lutNumber'])
    expect(errorPaths({ ...incomplete, exportUnderLut: false })).toEqual([])
})
