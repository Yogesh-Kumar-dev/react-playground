import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Download, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { FormProvider, useForm, type FieldValues } from 'react-hook-form'
import { Link, useLoaderData } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { PdfPreview } from './components/PdfPreview'
import { pdfFileName } from './lib/format'
import type { TemplateEntry } from './registry'
import { renderTemplate } from './render-template'
import type { InvoiceTemplate } from './types'

interface LoaderData {
    entry: TemplateEntry
    template: InvoiceTemplate
}

async function download(template: InvoiceTemplate, data: FieldValues) {
    const url = URL.createObjectURL(await renderTemplate(template, data))
    const link = document.createElement('a')
    link.href = url
    link.download = pdfFileName(template.number(data))
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function TemplateEditor({ entry, template }: LoaderData) {
    const methods = useForm({
        resolver: zodResolver(template.schema),
        defaultValues: template.sample,
        mode: 'onTouched',
    })
    const { handleSubmit, reset, formState: { isSubmitting } } = methods
    const [message, setMessage] = useState('')
    const { Form } = template

    const onDownload = handleSubmit(
        async (data) => {
            setMessage('')
            try {
                await download(template, data)
            } catch (error) {
                console.error('Invoice download failed', error)
                setMessage('The PDF could not be made. Check the console for details.')
            }
        },
        () => setMessage('Some fields need fixing before you can download.'),
    )

    return (
        <FormProvider {...methods}>
            <form onSubmit={onDownload} noValidate className="space-y-4 p-4 lg:p-6">
                <Link to="/invoice-pdf" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                    <ArrowLeft className="size-4" /> All templates
                </Link>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold">{entry.name}</h1>
                        <p className="text-muted-foreground">{entry.description}</p>
                    </div>
                    <div className="flex gap-2">
                        <Button type="button" variant="outline" onClick={() => { reset(template.sample); setMessage('') }}>
                            <RotateCcw /> Reset to sample
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            <Download /> Download PDF
                        </Button>
                    </div>
                </div>
                {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}

                <div className="grid items-start gap-6 xl:grid-cols-2">
                    <div className="min-w-0 space-y-4">
                        <Form />
                    </div>
                    <div className="h-[80svh] xl:sticky xl:top-4 xl:h-[calc(100svh-2rem)]">
                        <PdfPreview template={template} />
                    </div>
                </div>
            </form>
        </FormProvider>
    )
}

export default function TemplateEditorPage() {
    const data = useLoaderData<LoaderData>()
    // A new key gives each template a fresh form.
    return <TemplateEditor key={data.entry.key} {...data} />
}
