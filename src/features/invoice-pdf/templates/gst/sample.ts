import type { GstInvoice, GstLine } from './schema'

export const emptyLine: GstLine = {
    description: '',
    details: '',
    hsn: '',
    quantity: 1,
    unit: 'NOS',
    rate: 0,
    discount: 0,
    gstRate: 18,
}

// Fictional companies, tax IDs and bank details.
export const sample: GstInvoice = {
    seller: {
        name: 'Kaverika Switchgear Private Limited',
        address: 'Plot 47, Peenya Industrial Area, Phase II\nBengaluru, Karnataka 560058',
        state: '29',
        gstin: '29AAAAA0000A1Z5',
        contact: 'billing@kaverika.example   080 5550 0147',
    },
    buyer: {
        name: 'Malnad Agro Processing LLP',
        address: '212 Hebbal Industrial Estate\nMysuru, Karnataka 570016',
        state: '29',
        gstin: '29BBBBB0000B1Z3',
    },
    shipToBuyer: false,
    shipTo: {
        name: 'Malnad Agro, Cold Storage Unit 3',
        address: 'Survey 88, Tarihal Road\nHubballi, Karnataka 580026',
    },
    number: 'KSG/26-27/004182',
    date: '2026-12-24',
    dueDate: '2027-01-23',
    placeOfSupply: '29',
    reverseCharge: false,
    poNumber: 'PO-7730',
    ewayBill: '1000 0000 0000',
    vehicle: 'KA 00 AA 0000',
    lines: [
        { description: 'MCCB, 4-pole, 250 A', details: '36 kA, thermal magnetic release', hsn: '853620', quantity: 12, unit: 'NOS', rate: 8450, discount: 5, gstRate: 18 },
        { description: 'MCB, single pole, 32 A', details: 'C-curve, 10 kA', hsn: '853620', quantity: 120, unit: 'NOS', rate: 312.5, discount: 10, gstRate: 18 },
        { description: 'LT distribution panel, 8-way', details: 'Serials LP-26-1107, LP-26-1108', hsn: '853710', quantity: 2, unit: 'NOS', rate: 68900, discount: 0, gstRate: 18 },
        { description: 'Armoured aluminium cable', details: '4-core, 16 sq mm, 1 drum', hsn: '854449', quantity: 500, unit: 'MTR', rate: 164, discount: 4, gstRate: 18 },
        { description: 'Solar PV module, 540 Wp', details: 'Mono PERC, 144 half-cut cells', hsn: '854143', quantity: 30, unit: 'NOS', rate: 9180, discount: 2, gstRate: 5 },
        { description: 'Copper cable lugs, 16 sq mm', details: 'Tinned, pack of 100', hsn: '853690', quantity: 200, unit: 'NOS', rate: 18.75, discount: 0, gstRate: 18 },
    ],
    roundOff: true,
    bank: { name: 'Example Bank, Peenya branch', account: '0000 0000 0000', ifsc: 'EXMP0000000' },
    terms: 'Goods remain our property until paid in full. Report shortages or transit damage within 3 days of delivery. Subject to Bengaluru jurisdiction.',
}
