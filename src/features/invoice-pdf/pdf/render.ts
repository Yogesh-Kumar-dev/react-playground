import { createElement, type ReactElement } from 'react'
import { pdf, type DocumentProps } from '@react-pdf/renderer'
import type { DocumentComponent } from '../types'

export function renderToBlob<T>(Component: DocumentComponent<T>, data: T) {
    // pdf() is typed for <Document> itself, but it also accepts a component that returns one.
    return pdf(createElement(Component, { data }) as ReactElement<DocumentProps>).toBlob()
}
