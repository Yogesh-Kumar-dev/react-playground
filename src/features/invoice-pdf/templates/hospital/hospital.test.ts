import { expect, it } from 'vitest'
import { sample } from './sample'
import { hospitalSchema, type HospitalBill } from './schema'
import { calculateHospital } from './totals'

const approved = (amount: number): HospitalBill => ({ ...sample, insurer: { ...sample.insurer, approved: amount } })

it('accepts the sample', () => {
    expect(hospitalSchema.safeParse(sample).success).toBe(true)
})

it('adds up departments, then splits the bill', () => {
    expect(calculateHospital(sample)).toEqual({
        subtotals: [2_280_000, 8_100_000, 1_195_000, 2_082_475, 240_000],
        gross: 13_897_475,
        discount: 277_950,
        net: 13_619_525,
        insurerShare: 11_000_000,
        patientShare: 2_619_525,
        advance: 2_000_000,
        balance: 619_525,
    })
})

it('caps the insurer at the bill and refunds the advance', () => {
    const { insurerShare, net, patientShare, balance } = calculateHospital(approved(9_999_999))
    expect(insurerShare).toBe(net)
    expect(patientShare).toBe(0)
    expect(balance).toBe(-2_000_000)
})

it('needs an insurer name once an amount is approved', () => {
    const unnamed = { ...sample, insurer: { ...sample.insurer, name: '' } }
    expect(hospitalSchema.safeParse(unnamed).error?.issues.map((issue) => issue.path.join('.'))).toEqual(['insurer.name'])
})
