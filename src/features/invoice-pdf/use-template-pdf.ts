import { useEffect, useState } from 'react'
import type { FieldValues } from 'react-hook-form'
import { renderTemplate } from './render-template'
import type { InvoiceTemplate } from './types'

interface Result {
    data: FieldValues
    url?: string
    failed?: boolean
}

/**
 * Renders the template in the browser and returns an object URL for the PDF.
 * Pass null while the form is invalid to keep showing the last good PDF.
 */
export function useTemplatePdf(template: InvoiceTemplate, data: FieldValues | null) {
    const [result, setResult] = useState<Result | null>(null)

    useEffect(() => {
        if (!data) return
        // A slow render must not replace the result of a newer one.
        let stale = false
        renderTemplate(template, data)
            .then((blob) => {
                if (!stale) setResult({ data, url: URL.createObjectURL(blob) })
            })
            .catch((error: unknown) => {
                console.error('Invoice PDF failed to render', error)
                if (!stale) setResult({ data, failed: true })
            })
        return () => {
            stale = true
        }
    }, [template, data])

    const url = result?.url
    useEffect(() => {
        if (!url) return
        return () => URL.revokeObjectURL(url)
    }, [url])

    return {
        url,
        failed: result?.failed === true,
        rendering: data !== null && result?.data !== data,
    }
}
