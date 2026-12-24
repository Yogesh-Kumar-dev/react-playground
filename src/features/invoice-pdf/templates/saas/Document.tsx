import type { ReactNode } from 'react'
import { Document, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { formatDate, formatMoney, formatQuantity } from '../../lib/format'
import { toMinor } from '../../lib/money'
import { INTER } from '../../pdf/fonts'
import { AmountRow, Cells, PageFooter, type Column } from '../../pdf/parts'
import type { SaasInvoice } from './schema'
import { calculateSaas } from './totals'

const INK = '#18211d'
const MUTED = '#56615c'
const BRAND = '#0b6245'
const RULE = '#e2e6e4'

const s = StyleSheet.create({
    page: { fontFamily: INTER, fontSize: 9.5, color: INK, paddingTop: 42, paddingHorizontal: 48, paddingBottom: 48 },
    body: { fontSize: 9.5, lineHeight: 1.45 },
    row: { flexDirection: 'row' },
    between: { flexDirection: 'row', justifyContent: 'space-between' },
    semibold: { fontWeight: 600 },
    muted: { color: MUTED },
    label: { fontSize: 9, color: MUTED, marginBottom: 2 },
    due: { fontSize: 31, lineHeight: 1.2, fontWeight: 600, letterSpacing: -0.8 },
    pay: { backgroundColor: BRAND, color: '#ffffff', fontWeight: 600, fontSize: 10.5, lineHeight: 1.3, paddingVertical: 9, paddingHorizontal: 16, borderRadius: 4, textDecoration: 'none' },
    columns: { flexDirection: 'row', gap: 18, marginTop: 22, marginBottom: 22 },
    column: { flexGrow: 1, flexBasis: 0 },
    head: { flexDirection: 'row', fontSize: 9, color: MUTED, paddingBottom: 5, borderBottomWidth: 0.75, borderBottomColor: INK },
    item: { flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 0.75, borderBottomColor: RULE },
    summary: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 14 },
    usage: { width: 235, backgroundColor: '#f1f5f3', borderRadius: 4, padding: 12, fontSize: 9 },
    usageHead: { flexDirection: 'row', color: MUTED, paddingVertical: 3, borderBottomWidth: 0.75, borderBottomColor: INK },
    usageRow: { flexDirection: 'row', paddingVertical: 3 },
    totals: { width: 220, gap: 5 },
    subTotal: { borderTopWidth: 0.75, borderTopColor: RULE, paddingTop: 5 },
    grandTotal: { borderTopWidth: 0.75, borderTopColor: INK, paddingTop: 7, fontSize: 12, lineHeight: 1.3, fontWeight: 600 },
    help: { flexDirection: 'row', gap: 30, marginTop: 34, paddingTop: 14, borderTopWidth: 0.75, borderTopColor: RULE },
    link: { color: BRAND },
})

const COLUMNS: Column[] = [
    { label: 'Item', width: '52%' },
    { label: 'Quantity', width: '16%', right: true },
    { label: 'Unit price', width: '15%', right: true },
    { label: 'Amount', width: '17%', right: true },
]

const TIER_COLUMNS: Column[] = [
    { label: 'Tier', width: '42%' },
    { label: 'Unit price', width: '28%', right: true },
    { label: 'Amount', width: '30%', right: true },
]

function Item({ title, note, values }: { title: string; note: string; values: ReactNode[] }) {
    return (
        <View style={s.item} wrap={false}>
            <Cells
                columns={COLUMNS}
                padding={0}
                values={[
                    <View key="item">
                        <Text style={s.semibold}>{title}</Text>
                        <Text style={s.muted}>{note}</Text>
                    </View>,
                    ...values,
                ]}
            />
        </View>
    )
}

export function SaasDocument({ data }: { data: SaasInvoice }) {
    const { seller, buyer, plan, seatChanges, usage, currency } = data
    const totals = calculateSaas(data)
    const money = (minor: number) => formatMoney(minor, currency)

    return (
        <Document title={`Invoice ${data.number}`} author={seller.name}>
            <Page size="A4" style={s.page}>
                <View style={s.body}>
                    <View style={[s.between, { marginBottom: 24 }]}>
                        <Text style={{ fontSize: 13, lineHeight: 1.3, fontWeight: 600, color: BRAND }}>{seller.name}</Text>
                        <Text style={s.muted}>Invoice {data.number}</Text>
                    </View>

                    <View style={[s.between, { alignItems: 'flex-end' }]}>
                        <View>
                            <Text style={s.due}>{money(totals.due)} due</Text>
                            <Text style={{ fontSize: 11, lineHeight: 1.4, marginTop: 3 }}>Pay by {formatDate(data.dueDate)}</Text>
                        </View>
                        {data.paymentUrl && totals.due > 0 ? <Link src={data.paymentUrl} style={s.pay}>Pay online</Link> : null}
                    </View>

                    <View style={s.columns}>
                        <View style={s.column}>
                            <Text style={s.label}>From</Text>
                            <Text style={s.semibold}>{seller.name}</Text>
                            <Text>{seller.address}</Text>
                        </View>
                        <View style={s.column}>
                            <Text style={s.label}>Billed to</Text>
                            <Text style={s.semibold}>{buyer.name}</Text>
                            <Text>{buyer.address}</Text>
                        </View>
                        <View style={s.column}>
                            <Text style={s.label}>Details</Text>
                            <Text>Issued {formatDate(data.date)}</Text>
                            <Text>{formatDate(data.periodStart)} to {formatDate(data.periodEnd)}</Text>
                            {data.customerId ? <Text>Customer {data.customerId}</Text> : null}
                            {data.poNumber ? <Text>PO {data.poNumber}</Text> : null}
                        </View>
                    </View>

                    <View style={s.head}>
                        <Cells columns={COLUMNS} padding={0} values={COLUMNS.map((c) => c.label)} />
                    </View>
                    <Item
                        title={plan.name}
                        note={`Seats, ${formatDate(data.periodStart)} to ${formatDate(data.periodEnd)}`}
                        values={[formatQuantity(plan.seats), money(toMinor(plan.price)), money(totals.planAmount)]}
                    />
                    {seatChanges.map((change, i) => (
                        <Item
                            key={i}
                            title={change.description}
                            note={`${change.days} of ${change.daysInPeriod} days`}
                            values={[formatQuantity(change.seats), 'Prorated', money(totals.seatAmounts[i])]}
                        />
                    ))}
                    {usage.quantity > 0 ? (
                        <Item
                            title={usage.name}
                            note="Itemised below"
                            values={[`${formatQuantity(usage.quantity)} ${usage.unit}`, 'Tiered', money(totals.usageAmount)]}
                        />
                    ) : null}

                    <View style={s.summary} wrap={false}>
                        {usage.quantity > 0 ? (
                            <View style={s.usage}>
                                <Text style={[s.semibold, { marginBottom: 3 }]}>Usage by tier, {usage.unit}</Text>
                                <View style={s.usageHead}>
                                    <Cells columns={TIER_COLUMNS} padding={0} values={TIER_COLUMNS.map((c) => c.label)} />
                                </View>
                                {totals.tiers.filter((tier) => tier.quantity > 0).map((tier, i) => (
                                    <View key={i} style={s.usageRow}>
                                        <Cells
                                            columns={TIER_COLUMNS}
                                            padding={0}
                                            values={[
                                                `${i === 0 ? 'First' : 'Next'} ${formatQuantity(tier.quantity)}`,
                                                tier.price ? money(toMinor(tier.price)) : 'Included',
                                                money(tier.amount),
                                            ]}
                                        />
                                    </View>
                                ))}
                            </View>
                        ) : <View />}
                        <View style={s.totals}>
                            <AmountRow label="Subtotal" amount={money(totals.subtotal)} />
                            {totals.discount ? <AmountRow label={`Plan discount, ${plan.discount}%`} amount={money(-totals.discount)} /> : null}
                            <AmountRow label={`${data.taxLabel} ${data.taxRate}%`} amount={money(totals.tax)} />
                            {totals.creditUsed ? (
                                <>
                                    <View style={s.subTotal}>
                                        <AmountRow label="Total" amount={money(totals.total)} />
                                    </View>
                                    <AmountRow label={`Account credit${data.creditNote ? `, ${data.creditNote}` : ''}`} amount={money(-totals.creditUsed)} />
                                </>
                            ) : null}
                            <View style={s.grandTotal}>
                                <AmountRow label="Amount due" amount={money(totals.due)} />
                            </View>
                        </View>
                    </View>

                    <View style={s.help} wrap={false}>
                        {data.bankDetails ? (
                            <View style={s.column}>
                                <Text style={s.semibold}>Pay by bank transfer</Text>
                                <Text>{data.bankDetails}</Text>
                                <Text>Reference {data.number}</Text>
                            </View>
                        ) : null}
                        <View style={s.column}>
                            <Text style={s.semibold}>Questions about this invoice?</Text>
                            <Text>
                                Email <Link src={`mailto:${seller.email}`} style={s.link}>{seller.email}</Link> and quote the invoice number.
                            </Text>
                        </View>
                    </View>
                </View>

                <PageFooter number={data.number} inset={48} color={MUTED} rule={RULE} />
            </Page>
        </Document>
    )
}
