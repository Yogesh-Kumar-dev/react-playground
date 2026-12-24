import { ExternalLink } from 'lucide-react'
import { useMemo } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { buttonVariants } from '@/components/ui/button'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import type { InvoiceTemplate } from '../types'
import { useTemplatePdf } from '../use-template-pdf'

export function PdfPreview({ template }: { template: InvoiceTemplate }) {
    const { control } = useFormContext()
    const values = useDebouncedValue(useWatch({ control }))
    const data = useMemo(() => template.schema.safeParse(values).data ?? null, [template, values])
    const { url, failed, rendering } = useTemplatePdf(template, data)

    let status = 'Up to date'
    if (!data) status = url ? 'Showing the last valid version. Fix the form to update it.' : 'Complete the form to see the PDF.'
    else if (rendering) status = 'Updating…'
    else if (failed) status = 'The PDF could not be made. Check the console for details.'

    return (
        <div className="flex h-full flex-col gap-2">
            <div className="flex min-h-8 items-center justify-between gap-2">
                <p role="status" className="text-sm text-muted-foreground">{status}</p>
                {url ? (
                    <a href={url} target="_blank" rel="noreferrer" className={buttonVariants({ variant: 'outline' })}>
                        <ExternalLink /> Open
                    </a>
                ) : null}
            </div>
            {url ? (
                <iframe title="Invoice PDF preview" src={`${url}#toolbar=0&navpanes=0&view=FitH`} className="min-h-0 w-full flex-1 rounded-lg border bg-muted" />
            ) : (
                <div className="flex-1 rounded-lg border bg-muted" />
            )}
        </div>
    )
}
