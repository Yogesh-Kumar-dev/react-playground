import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { get, useFieldArray, useFormContext, useFormState } from 'react-hook-form'
import { Button } from '@/components/ui/button'

interface RepeaterProps {
    name: string
    /** Singular and capitalised, such as "Item". */
    label: string
    emptyValue: object
    max: number
    min?: number
    pageSize?: number
    /** Shown beside the heading, usually the calculated amount. */
    renderAside?: (index: number) => ReactNode
    children: (index: number) => ReactNode
}

/** A list of field groups that can be added to and removed from. Long lists show one page at a time. */
export function Repeater({ name, label, emptyValue, max, min = 1, pageSize = 10, renderAside, children }: RepeaterProps) {
    const { control } = useFormContext()
    const { errors } = useFormState({ control, name })
    const { fields, append, remove } = useFieldArray({ control, name })
    const [requestedPage, setPage] = useState(0)

    const lastPage = Math.max(0, Math.ceil(fields.length / pageSize) - 1)
    const page = Math.min(requestedPage, lastPage)
    const start = page * pageSize
    const noun = label.toLowerCase()

    const listErrors = get(errors, name)
    const listError: string | undefined = listErrors?.root?.message ?? listErrors?.message
    const hiddenError = fields.findIndex((_, i) => (i < start || i >= start + pageSize) && listErrors?.[i])

    return (
        <div className="space-y-4">
            {fields.slice(start, start + pageSize).map((field, offset) => {
                const index = start + offset
                return (
                    <fieldset key={field.id} className="rounded-lg border p-3">
                        <legend className="sr-only">{label} {index + 1}</legend>
                        <div className="mb-3 flex items-center justify-between gap-2">
                            <span className="font-medium">{label} {index + 1}</span>
                            <div className="flex items-center gap-2 tabular-nums">
                                {renderAside?.(index)}
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Remove ${noun} ${index + 1}`}
                                    disabled={fields.length <= min}
                                    onClick={() => remove(index)}
                                >
                                    <Trash2 />
                                </Button>
                            </div>
                        </div>
                        {children(index)}
                    </fieldset>
                )
            })}
            {listError ? <p className="text-xs text-destructive">{listError}</p> : null}
            {hiddenError >= 0 ? (
                <Button type="button" variant="destructive" onClick={() => setPage(Math.floor(hiddenError / pageSize))}>
                    {label} {hiddenError + 1} needs fixing
                </Button>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                    type="button"
                    variant="outline"
                    disabled={fields.length >= max}
                    onClick={() => {
                        append(structuredClone(emptyValue), { shouldFocus: false })
                        setPage(Math.floor(fields.length / pageSize))
                    }}
                >
                    <Plus /> Add {noun}
                </Button>
                {lastPage > 0 ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Button type="button" variant="outline" size="icon" aria-label={`Previous ${noun}s`} disabled={page === 0} onClick={() => setPage(page - 1)}>
                            <ChevronLeft />
                        </Button>
                        {start + 1}–{Math.min(start + pageSize, fields.length)} of {fields.length}
                        <Button type="button" variant="outline" size="icon" aria-label={`Next ${noun}s`} disabled={page === lastPage} onClick={() => setPage(page + 1)}>
                            <ChevronRight />
                        </Button>
                    </div>
                ) : null}
            </div>
        </div>
    )
}
