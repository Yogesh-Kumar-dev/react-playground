import type { FieldValues } from 'react-hook-form'
import type { InvoiceTemplate } from './types'

export async function renderTemplate(template: InvoiceTemplate, data: FieldValues) {
    const [Document, { renderToBlob }] = await Promise.all([template.loadDocument(), import('./pdf/render')])
    return renderToBlob(Document, data)
}
