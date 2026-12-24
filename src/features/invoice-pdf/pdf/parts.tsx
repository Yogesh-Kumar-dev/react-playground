import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from '@react-pdf/renderer'

const s = StyleSheet.create({
    footer: { position: 'absolute', bottom: 18, flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 0.75, paddingTop: 5, fontSize: 9 },
    right: { textAlign: 'right' },
})

export interface Column {
    label: string
    width: string
    right?: boolean
}

/** One table row's cells. The caller styles the row itself. */
export function Cells({ columns, values, padding = 4 }: { columns: Column[]; values: ReactNode[]; padding?: number }) {
    return columns.map((column, i) => (
        <View key={column.label} style={[{ width: column.width, paddingHorizontal: padding }, column.right ? s.right : {}]}>
            {typeof values[i] === 'string' ? <Text>{values[i]}</Text> : values[i]}
        </View>
    ))
}

/** Label on the left, amount on the right. */
export function AmountRow({ label, amount }: { label: string; amount: string }) {
    return (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text>{label}</Text>
            <Text>{amount}</Text>
        </View>
    )
}

interface PageFooterProps {
    number: string
    /** The page's horizontal padding. */
    inset: number
    color: string
    rule: string
}

/** Place this directly in a Page that sets no lineHeight. A lineHeight there makes react-pdf drop it. */
export function PageFooter({ number, inset, color, rule }: PageFooterProps) {
    return (
        <View style={[s.footer, { left: inset, right: inset, color, borderTopColor: rule }]} fixed>
            <Text>Sample data. Not a valid tax document.</Text>
            <Text>{number}</Text>
            <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
    )
}
