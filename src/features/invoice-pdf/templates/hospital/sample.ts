import type { Department, HospitalBill } from './schema'

export const emptyCharge: Department['charges'][number] = { description: '', quantity: 1, rate: 0 }
export const emptyDepartment: Department = { name: '', charges: [emptyCharge] }

// A fictional hospital, patient and insurer.
export const sample: HospitalBill = {
    hospital: {
        name: 'Neelgiri Care Hospital',
        address: '21 Example Ring Road, Jayanagar\nBengaluru, Karnataka 560041',
        registration: 'KPME-SAMPLE-0000',
        phone: '080 5550 0123',
    },
    patient: { name: 'Ananya Deshmane', id: 'NCH-204518', admissionNo: 'IP-26-11874', ward: 'Semi-private, 3B', doctor: 'Dr. Rohit Sample, Orthopaedics' },
    number: 'FB-26-09342',
    date: '2026-12-19',
    admittedOn: '2026-12-15',
    dischargedOn: '2026-12-19',
    departments: [
        {
            name: 'Room and nursing',
            charges: [
                { description: 'Semi-private room, per day', quantity: 4, rate: 4500 },
                { description: 'Nursing care, per day', quantity: 4, rate: 1200 },
            ],
        },
        {
            name: 'Surgery',
            charges: [
                { description: 'Surgeon fee, knee arthroscopy', quantity: 1, rate: 45000 },
                { description: 'Anaesthetist fee', quantity: 1, rate: 13500 },
                { description: 'Operating theatre, per hour', quantity: 2.5, rate: 9000 },
            ],
        },
        {
            name: 'Diagnostics',
            charges: [
                { description: 'MRI, right knee', quantity: 1, rate: 8500 },
                { description: 'X-ray, two views', quantity: 2, rate: 650 },
                { description: 'Blood panel before surgery', quantity: 1, rate: 2150 },
            ],
        },
        {
            name: 'Pharmacy and consumables',
            charges: [
                { description: 'Medicines, as per pharmacy record', quantity: 1, rate: 6384.75 },
                { description: 'Surgical consumables', quantity: 1, rate: 11240 },
                { description: 'Knee brace', quantity: 1, rate: 3200 },
            ],
        },
        {
            name: 'Physiotherapy',
            charges: [{ description: 'Bedside session', quantity: 3, rate: 800 }],
        },
    ],
    discountPercent: 2,
    insurer: { name: 'Example Health Assurance', claimNo: 'CLM-7710-2288', approved: 110000 },
    advancePaid: 20000,
    note: 'Amounts the insurer did not approve are payable by the patient. Ask the billing desk for the itemised pharmacy record.',
}
