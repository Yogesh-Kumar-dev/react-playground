import type { InvoiceTemplate } from './types'
import freelance from './thumbnails/freelance.webp'
import freight from './thumbnails/freight.webp'
import gst from './thumbnails/gst.webp'
import hospital from './thumbnails/hospital.webp'
import saas from './thumbnails/saas.webp'

export interface TemplateEntry {
    key: string
    name: string
    description: string
    features: string[]
    /** Page 1 of the sample PDF. Recreate it when the design changes. */
    thumbnail: string
    load: () => Promise<InvoiceTemplate>
}

export const templates: TemplateEntry[] = [
    {
        key: 'gst',
        name: 'GST tax invoice',
        description: 'Goods sold between Indian businesses, with tax worked out from the place of supply.',
        features: ['CGST, SGST and IGST', 'HSN summary', 'Amount in words'],
        thumbnail: gst,
        load: () => import('./templates/gst').then((m) => m.default),
    },
    {
        key: 'saas',
        name: 'SaaS subscription',
        description: 'A monthly software bill with seats, mid-cycle changes and metered usage.',
        features: ['Proration', 'Tiered usage', 'Account credit'],
        thumbnail: saas,
        load: () => import('./templates/saas').then((m) => m.default),
    },
    {
        key: 'freight',
        name: 'Freight invoice',
        description: 'Many shipments on one bill, with running totals carried from page to page.',
        features: ['Up to 300 rows', 'Carried-forward totals', 'Reverse charge'],
        thumbnail: freight,
        load: () => import('./templates/freight').then((m) => m.default),
    },
    {
        key: 'freelance',
        name: 'Freelance export',
        description: 'Services billed to an overseas client by milestone, in their currency.',
        features: ['Hourly and fixed fees', 'Zero-rated export', 'Rupee equivalent'],
        thumbnail: freelance,
        load: () => import('./templates/freelance').then((m) => m.default),
    },
    {
        key: 'hospital',
        name: 'Hospital bill',
        description: 'Charges grouped by department, split between the insurer and the patient.',
        features: ['Department subtotals', 'Insurance split', 'Refund or balance'],
        thumbnail: hospital,
        load: () => import('./templates/hospital').then((m) => m.default),
    },
]
