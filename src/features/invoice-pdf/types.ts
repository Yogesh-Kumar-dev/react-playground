import type { ComponentType, ReactElement } from 'react'
import type { FieldValues } from 'react-hook-form'
import type { z } from 'zod'

/** A component that returns a react-pdf <Document>. */
export type DocumentComponent<T> = (props: { data: T }) => ReactElement

export interface InvoiceTemplate<T extends FieldValues = FieldValues> {
    schema: z.ZodType<T, T>
    sample: T
    Form: ComponentType
    /** Loads the PDF code separately, because react-pdf is large and the form can appear first. */
    loadDocument: () => Promise<DocumentComponent<T>>
    number: (data: T) => string
}

/**
 * Checks a template against its own data type, then hides that type so that the
 * editor can treat all templates alike. The editor only passes data that the
 * template's own schema has accepted.
 */
export const defineTemplate = <T extends FieldValues>(template: InvoiceTemplate<T>) =>
    template as unknown as InvoiceTemplate
