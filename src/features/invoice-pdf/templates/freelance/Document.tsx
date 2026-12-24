import { Document, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { formatDate, formatMoney, formatQuantity } from '../../lib/format'
import { toMinor } from '../../lib/money'
import { PLEX_SANS, PLEX_SERIF } from '../../pdf/fonts'
import { AmountRow, PageFooter } from '../../pdf/parts'
import type { FreelanceInvoice } from './schema'
import { calculateFreelance } from './totals'

const INK = '#1d1a2b'
const MUTED = '#5f5b70'
const BRAND = '#4a3aa7'
const RULE = '#dcd9e6'

// The left column holds labels, so every section starts on the same line.
const GUTTER = 118

const s = StyleSheet.create({
    page: { fontFamily: PLEX_SANS, fontSize: 9.5, color: INK, paddingTop: 48, paddingHorizontal: 52, paddingBottom: 50 },
    body: { fontSize: 9.5, lineHeight: 1.5 },
    name: { fontFamily: PLEX_SERIF, fontSize: 25, lineHeight: 1.2, fontWeight: 600 },
    muted: { color: MUTED },
    semibold: { fontWeight: 600 },
    section: { flexDirection: 'row', paddingVertical: 12, borderTopWidth: 0.75, borderTopColor: RULE },
    label: { width: GUTTER, color: MUTED },
    content: { flexGrow: 1, flexBasis: 0 },
    project: { fontFamily: PLEX_SERIF, fontSize: 15, lineHeight: 1.35 },
    work: { flexDirection: 'row', paddingVertical: 8, borderTopWidth: 0.75, borderTopColor: RULE },
    time: { width: GUTTER, paddingRight: 12, color: MUTED },
    amount: { width: 86, textAlign: 'right' },
    totals: { marginLeft: 250, paddingTop: 10, gap: 4, borderTopWidth: 0.75, borderTopColor: INK },
    due: { fontFamily: PLEX_SERIF, fontSize: 17, lineHeight: 1.3, fontWeight: 600, color: BRAND, marginTop: 4 },
})

export function FreelanceDocument({ data }: { data: FreelanceInvoice }) {
    const { seller, buyer, currency } = data
    const totals = calculateFreelance(data)
    const money = (minor: number) => formatMoney(minor, currency)

    return (
        <Document title={`Invoice ${data.number}`} author={seller.name}>
            <Page size="A4" style={s.page}>
                <View style={s.body}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 }}>
                        <View>
                            <Text style={s.name}>{seller.name}</Text>
                            {seller.role ? <Text style={s.muted}>{seller.role}</Text> : null}
                        </View>
                        <View style={{ alignItems: 'flex-end', textAlign: 'right' }}>
                            <Text>{seller.address}</Text>
                            <Link src={`mailto:${seller.email}`} style={{ color: BRAND, textDecoration: 'none' }}>{seller.email}</Link>
                            {seller.gstin ? <Text>GSTIN {seller.gstin}</Text> : null}
                        </View>
                    </View>

                    <View style={s.section}>
                        <Text style={s.label}>Project</Text>
                        <Text style={[s.content, s.project]}>{data.project}</Text>
                    </View>
                    <View style={s.section}>
                        <Text style={s.label}>For</Text>
                        <View style={s.content}>
                            <Text style={s.semibold}>{buyer.name}</Text>
                            <Text>{buyer.address}</Text>
                        </View>
                        <View style={{ width: 170 }}>
                            <AmountRow label={data.exportUnderLut ? 'Export invoice' : 'Invoice'} amount={data.number} />
                            <AmountRow label="Issued" amount={formatDate(data.date)} />
                            <AmountRow label="Due" amount={formatDate(data.dueDate)} />
                            {data.sac ? <AmountRow label="SAC" amount={data.sac} /> : null}
                        </View>
                    </View>

                    {data.work.map((work, i) => (
                        <View key={i} style={[s.work, i === 0 ? { borderTopColor: INK } : {}]} wrap={false}>
                            <Text style={s.time}>
                                {work.billing === 'fixed' ? 'Fixed fee' : `${formatQuantity(work.hours)} h at ${money(toMinor(work.price))}`}
                            </Text>
                            <View style={s.content}>
                                <Text style={s.semibold}>{work.title}</Text>
                                {work.details ? <Text style={s.muted}>{work.details}</Text> : null}
                            </View>
                            <Text style={s.amount}>{money(totals.amounts[i])}</Text>
                        </View>
                    ))}

                    <View style={s.totals} wrap={false}>
                        <AmountRow label="Total" amount={money(totals.total)} />
                        {data.exportUnderLut ? <AmountRow label="IGST, zero-rated export" amount={money(0)} /> : null}
                        {totals.deposit ? <AmountRow label="Deposit paid" amount={money(-totals.deposit)} /> : null}
                        <View style={s.due}>
                            <AmountRow label="Due" amount={money(totals.due)} />
                        </View>
                        {totals.rupeeTotal !== null ? (
                            <Text style={[s.muted, { textAlign: 'right', fontSize: 9 }]}>
                                Total equals {formatMoney(totals.rupeeTotal, 'INR')} at ₹{data.exchangeRate} per {currency}
                            </Text>
                        ) : null}
                    </View>

                    <View style={{ marginTop: 28 }} wrap={false}>
                        {data.bankDetails ? (
                            <View style={s.section}>
                                <Text style={s.label}>Pay to</Text>
                                <Text style={s.content}>{data.bankDetails}</Text>
                            </View>
                        ) : null}
                        {data.exportUnderLut ? (
                            <View style={s.section}>
                                <Text style={s.label}>Export declaration</Text>
                                <Text style={s.content}>
                                    Supply meant for export under bond or letter of undertaking without payment of integrated tax. LUT {data.lutNumber}.
                                </Text>
                            </View>
                        ) : null}
                        {data.note ? (
                            <View style={s.section}>
                                <Text style={s.label}>Note</Text>
                                <Text style={s.content}>{data.note}</Text>
                            </View>
                        ) : null}
                    </View>
                </View>
                <PageFooter number={data.number} inset={52} color={MUTED} rule={RULE} />
            </Page>
        </Document>
    )
}
