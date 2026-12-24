import { z } from 'zod'
import { address, isoDate, numeric, optional, positive, required } from '../../lib/validation'

export const MAX_DEPARTMENTS = 15
export const MAX_CHARGES = 60

export const chargeSchema = z.object({
    description: required('a description', 100),
    quantity: positive('a quantity', 100_000, 3),
    rate: numeric('a rate', 10_000_000, 2),
})

export const departmentSchema = z.object({
    name: required('a department', 60),
    charges: z.array(chargeSchema).min(1, 'Add at least one charge').max(MAX_CHARGES),
})

export const hospitalSchema = z
    .object({
        hospital: z.object({
            name: required('the hospital name'),
            address: address('the hospital address'),
            registration: optional(40),
            phone: optional(40),
        }),
        patient: z.object({
            name: required('the patient name'),
            id: required('a patient ID', 24),
            admissionNo: required('an admission number', 24),
            ward: optional(40),
            doctor: optional(60),
        }),
        number: required('a bill number', 24),
        date: isoDate,
        admittedOn: isoDate,
        dischargedOn: isoDate,
        departments: z.array(departmentSchema).min(1, 'Add at least one department').max(MAX_DEPARTMENTS),
        discountPercent: numeric('a discount', 100, 2),
        insurer: z.object({ name: optional(), claimNo: optional(40), approved: numeric('an approved amount', 1_000_000_000, 2) }),
        advancePaid: numeric('an advance', 1_000_000_000, 2),
        note: optional(300),
    })
    .superRefine((bill, ctx) => {
        const fail = (path: string[], message: string) => ctx.addIssue({ code: 'custom', path, message })
        if (bill.dischargedOn < bill.admittedOn) fail(['dischargedOn'], 'Must be on or after the admission')
        if (bill.date < bill.admittedOn) fail(['date'], 'Must be on or after the admission')
        if (bill.insurer.approved > 0 && !bill.insurer.name) fail(['insurer', 'name'], 'Enter the insurer')
    })

export type HospitalBill = z.infer<typeof hospitalSchema>
export type Department = z.infer<typeof departmentSchema>
