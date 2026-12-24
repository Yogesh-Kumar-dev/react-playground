import { multiply, percentOf, sum, toMinor } from '../../lib/money'
import type { Department, HospitalBill } from './schema'

export const departmentTotal = ({ charges }: Pick<Department, 'charges'>) =>
    sum(charges.map((charge) => multiply(charge.quantity, charge.rate)))

export function calculateHospital({ departments, discountPercent, insurer, advancePaid }: HospitalBill) {
    const subtotals = departments.map(departmentTotal)
    const gross = sum(subtotals)
    const discount = percentOf(gross, discountPercent)
    const net = gross - discount
    // An insurer never pays more than the bill, however much it approved.
    const insurerShare = Math.min(toMinor(insurer.approved), net)
    const patientShare = net - insurerShare
    const advance = toMinor(advancePaid)

    return {
        subtotals,
        gross,
        discount,
        net,
        insurerShare,
        patientShare,
        advance,
        /** Positive: the patient owes this. Negative: the hospital refunds it. */
        balance: patientShare - advance,
    }
}
