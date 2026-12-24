import type { FreelanceInvoice, Work } from './schema'

export const emptyWork: Work = { billing: 'hourly', title: '', details: '', hours: 1, price: 0 }

// Fictional people, companies, tax IDs and bank details.
export const sample: FreelanceInvoice = {
    seller: {
        name: 'Ishaan Verlekar',
        role: 'Product engineer',
        address: '14 Sample Lane, Indiranagar\nBengaluru, Karnataka 560038, India',
        email: 'ishaan@verlekar.example',
        gstin: '29EEEEE0000E1Z7',
    },
    buyer: { name: 'Harbourlight Studio Ltd', address: '7 Example Wharf\nBristol BS1 0AA, United Kingdom' },
    project: 'Booking app rebuild, phase 2',
    number: 'IV/26-27/031',
    date: '2026-12-18',
    dueDate: '2027-01-17',
    currency: 'GBP',
    work: [
        { billing: 'fixed', title: 'Discovery and technical plan', details: 'Two workshops, architecture notes and a delivery plan', hours: 1, price: 1200 },
        { billing: 'hourly', title: 'Booking flow', details: 'Calendar, availability rules and checkout', hours: 46.5, price: 55 },
        { billing: 'hourly', title: 'Admin dashboard', details: 'Staff rota, refunds and daily export', hours: 28, price: 55 },
        { billing: 'hourly', title: 'Accessibility fixes', details: 'Keyboard paths, focus order and contrast', hours: 9.25, price: 55 },
    ],
    depositPaid: 1500,
    exportUnderLut: true,
    lutNumber: 'AD290000000000X',
    sac: '998314',
    exchangeRate: 112.4,
    bankDetails: 'Example Bank, Indiranagar branch\nAccount 0000 0000 0000\nSWIFT EXMPINBB000\nPurpose code P0802',
    note: 'Thank you for the smooth handover on the payments work.',
}
