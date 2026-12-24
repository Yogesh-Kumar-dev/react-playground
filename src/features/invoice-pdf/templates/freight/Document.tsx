import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { amountInWords, formatDate, formatPaise, formatQuantity, formatRupees } from '../../lib/format'
import { stateName, stateTaxLabel } from '../../lib/states'
import { PLEX_CONDENSED } from '../../pdf/fonts'
import { AmountRow, Cells, PageFooter, type Column } from '../../pdf/parts'
import type { FreightInvoice } from './schema'
import { calculateFreight, type RunningTotals } from './totals'

const INK = '#1c1a17'
const MUTED = '#5a554b'
const BRAND = '#b34a0a'
const RULE = '#dedad1'

// Rows and the page 1 header have fixed heights, because planPages() counts rows per page.
const ROW_HEIGHT = 19.5
const HEADER_HEIGHT = 224

const s = StyleSheet.create({
    page: { fontFamily: PLEX_CONDENSED, fontSize: 9.75, color: INK, paddingTop: 27, paddingHorizontal: 30, paddingBottom: 42 },
    body: { fontSize: 9.75, lineHeight: 1.35 },
    between: { flexDirection: 'row', justifyContent: 'space-between', gap: 20 },
    bold: { fontWeight: 700 },
    label: { fontSize: 9, color: MUTED },
    header: { height: HEADER_HEIGHT, overflow: 'hidden' },
    title: { fontSize: 21, lineHeight: 1.2, fontWeight: 700 },
    seller: { fontSize: 15, lineHeight: 1.3, fontWeight: 700, color: BRAND },
    facts: { width: 260, flexDirection: 'row', flexWrap: 'wrap' },
    fact: { width: '33.3%', marginBottom: 5, paddingRight: 6 },
    band: { position: 'absolute', left: 0, right: 0, bottom: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: INK, color: '#ffffff', paddingVertical: 8, paddingHorizontal: 12 },
    bandValue: { fontSize: 15, lineHeight: 1.3, fontWeight: 700 },
    row: { flexDirection: 'row', alignItems: 'center', height: ROW_HEIGHT, fontSize: 9, borderBottomWidth: 0.75, borderBottomColor: RULE },
    headRow: { borderTopWidth: 2, borderTopColor: INK, borderBottomColor: INK, fontWeight: 700 },
    totalRow: { borderBottomWidth: 2, borderBottomColor: INK, fontWeight: 700 },
    broughtRow: { backgroundColor: '#f0ede6', fontWeight: 700 },
    left: { width: 270, gap: 10 },
    right: { width: 235, gap: 4 },
    notice: { borderWidth: 1.5, borderColor: BRAND, paddingVertical: 6, paddingHorizontal: 9 },
    payable: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: INK, color: '#ffffff', fontWeight: 700, paddingVertical: 7, paddingHorizontal: 9, marginTop: 3 },
    half: { flexGrow: 1, flexBasis: 0 },
    signature: { width: 175, borderTopWidth: 0.75, borderTopColor: INK, paddingTop: 3 },
})

const columnsFor = (fuelPercent: number): Column[] => [
    { label: '#', width: '4%' },
    { label: 'Date', width: '7%' },
    { label: 'LR no.', width: '8%' },
    { label: 'Route', width: '21%' },
    { label: 'Pkgs', width: '6%', right: true },
    { label: 'Kg', width: '8%', right: true },
    { label: 'Rate', width: '6%', right: true },
    { label: 'Freight', width: '11%', right: true },
    { label: `Fuel ${fuelPercent}%`, width: '9%', right: true },
    { label: 'Other', width: '8%', right: true },
    { label: 'Total', width: '12%', right: true },
]

const shortDate = (iso: string) => formatDate(iso).replace(/ \d{4}$/, '')

const totalValues = (label: string, totals: RunningTotals) => [
    '', '', '', label,
    formatQuantity(totals.packages),
    formatQuantity(totals.weight),
    '',
    formatPaise(totals.freight),
    formatPaise(totals.fuel),
    formatPaise(totals.other),
    formatPaise(totals.total),
]

function Fact({ label, value }: { label: string; value: string }) {
    return (
        <View style={s.fact}>
            <Text style={s.label}>{label}</Text>
            <Text style={[s.bold, { maxLines: 1, textOverflow: 'ellipsis' }]}>{value}</Text>
        </View>
    )
}

export function FreightDocument({ data }: { data: FreightInvoice }) {
    const { seller, buyer, bank } = data
    const { pages, totals, interState, half, igst, tax, payable } = calculateFreight(data)
    const columns = columnsFor(data.fuelPercent)
    const stateLabel = stateTaxLabel(data.placeOfSupply)
    const hasBank = bank.name || bank.account || bank.ifsc

    return (
        <Document title={`Freight invoice ${data.number}`} author={seller.name}>
            {pages.map((page, pageIndex) => {
                const isLast = pageIndex === pages.length - 1
                return (
                    <Page key={pageIndex} size="A4" style={s.page}>
                        <View style={s.body}>
                            {pageIndex === 0 ? (
                                <View style={s.header}>
                                    <View style={s.between}>
                                        <View style={{ width: 330 }}>
                                            <Text style={s.seller}>{seller.name}</Text>
                                            <Text style={{ maxLines: 2 }}>{seller.address}</Text>
                                            <Text>GSTIN {seller.gstin}   PAN {seller.gstin.slice(2, 12)}</Text>
                                        </View>
                                        <View style={{ alignItems: 'flex-end', textAlign: 'right' }}>
                                            <Text style={s.title}>Freight invoice</Text>
                                            <Text style={{ fontWeight: 600 }}>{data.number}</Text>
                                        </View>
                                    </View>
                                    <View style={[s.between, { marginTop: 14 }]}>
                                        <View style={{ width: 255 }}>
                                            <Text style={s.label}>Bill to</Text>
                                            <Text style={{ fontSize: 11, lineHeight: 1.3, fontWeight: 700, maxLines: 1, textOverflow: 'ellipsis' }}>{buyer.name}</Text>
                                            <Text style={{ maxLines: 3 }}>{buyer.address}</Text>
                                            <Text>GSTIN {buyer.gstin}</Text>
                                        </View>
                                        <View style={s.facts}>
                                            <Fact label="Invoice date" value={formatDate(data.date)} />
                                            <Fact label="Due date" value={formatDate(data.dueDate)} />
                                            <Fact label="Contract" value={data.contract || '–'} />
                                            <Fact label="Period" value={`${shortDate(data.periodStart)} – ${shortDate(data.periodEnd)}`} />
                                            <Fact label="SAC" value={data.sac} />
                                            <Fact label="Place of supply" value={`${stateName(data.placeOfSupply)} (${data.placeOfSupply})`} />
                                        </View>
                                    </View>
                                    <View style={s.band}>
                                        <View>
                                            <Text style={{ fontSize: 9 }}>Shipments</Text>
                                            <Text style={s.bandValue}>{formatQuantity(data.shipments.length)}</Text>
                                        </View>
                                        <View>
                                            <Text style={{ fontSize: 9 }}>Packages</Text>
                                            <Text style={s.bandValue}>{formatQuantity(totals.packages)}</Text>
                                        </View>
                                        <View>
                                            <Text style={{ fontSize: 9 }}>Charged weight</Text>
                                            <Text style={s.bandValue}>{formatQuantity(totals.weight)} kg</Text>
                                        </View>
                                        <View style={{ alignItems: 'flex-end', textAlign: 'right' }}>
                                            <Text style={{ fontSize: 9 }}>Amount payable</Text>
                                            <Text style={[s.bandValue, { fontSize: 18 }]}>₹{formatPaise(payable)}</Text>
                                        </View>
                                    </View>
                                </View>
                            ) : (
                                <View style={[s.between, { marginBottom: 12 }]}>
                                    <Text style={{ fontWeight: 700 }}>{seller.name}</Text>
                                    <Text>Freight invoice {data.number}, {formatDate(data.date)}</Text>
                                </View>
                            )}

                            <View style={[s.row, s.headRow]}>
                                <Cells columns={columns} padding={3} values={columns.map((c) => c.label)} />
                            </View>
                            {pageIndex > 0 ? (
                                <View style={[s.row, s.broughtRow]}>
                                    <Cells columns={columns} padding={3} values={totalValues('Brought forward', page.broughtForward)} />
                                </View>
                            ) : null}
                            {page.rows.map((row, i) => (
                                <View key={i} style={s.row}>
                                    <Cells
                                        columns={columns}
                                        padding={3}
                                        values={[
                                            String(page.firstIndex + i + 1),
                                            shortDate(row.date),
                                            row.lr,
                                            <Text key="route" style={{ maxLines: 1, textOverflow: 'ellipsis' }}>{row.from} to {row.to}</Text>,
                                            formatQuantity(row.packages),
                                            formatQuantity(row.weight),
                                            formatRupees(row.rate),
                                            formatPaise(row.freight),
                                            formatPaise(row.fuel),
                                            row.otherAmount ? formatPaise(row.otherAmount) : '–',
                                            formatPaise(row.total),
                                        ]}
                                    />
                                </View>
                            ))}
                            <View style={[s.row, s.totalRow]}>
                                <Cells columns={columns} padding={3} values={totalValues(isLast ? 'Invoice total' : 'Carried forward', page.carriedForward)} />
                            </View>

                            {isLast ? (
                                <View style={{ marginTop: 16, gap: 14 }}>
                                    <View style={s.between}>
                                        <View style={s.left}>
                                            <View>
                                                <Text style={s.label}>Amount in words</Text>
                                                <Text style={{ fontWeight: 600 }}>{amountInWords(payable)}</Text>
                                            </View>
                                            {data.reverseCharge && tax > 0 ? (
                                                <View style={s.notice}>
                                                    <Text style={s.bold}>GST payable by recipient: reverse charge</Text>
                                                    <Text>
                                                        Tax of ₹{formatPaise(tax)} at {data.gstRate}% is not included in the amount payable. The recipient pays it directly.
                                                    </Text>
                                                </View>
                                            ) : null}
                                        </View>
                                        <View style={s.right}>
                                            <AmountRow label="Freight" amount={formatPaise(totals.freight)} />
                                            <AmountRow label={`Fuel surcharge, ${data.fuelPercent}%`} amount={formatPaise(totals.fuel)} />
                                            <AmountRow label="Detention, loading and handling" amount={formatPaise(totals.other)} />
                                            {data.reverseCharge ? null : interState ? (
                                                <AmountRow label={`IGST, ${data.gstRate}%`} amount={formatPaise(igst)} />
                                            ) : (
                                                <>
                                                    <AmountRow label={`CGST, ${data.gstRate / 2}%`} amount={formatPaise(half)} />
                                                    <AmountRow label={`${stateLabel}, ${data.gstRate / 2}%`} amount={formatPaise(half)} />
                                                </>
                                            )}
                                            <View style={s.payable}>
                                                <Text style={{ fontSize: 10.5 }}>Amount payable</Text>
                                                <Text style={{ fontSize: 15, lineHeight: 1.2 }}>₹{formatPaise(payable)}</Text>
                                            </View>
                                        </View>
                                    </View>
                                    <View style={s.between}>
                                        <View style={s.half}>
                                            {hasBank ? (
                                                <>
                                                    <Text style={s.bold}>Pay by NEFT or RTGS</Text>
                                                    {bank.name ? <Text>{bank.name}</Text> : null}
                                                    {bank.account ? <Text>A/c {bank.account}</Text> : null}
                                                    {bank.ifsc ? <Text>IFSC {bank.ifsc}</Text> : null}
                                                </>
                                            ) : null}
                                        </View>
                                        <View style={s.half}>
                                            {data.terms ? (
                                                <>
                                                    <Text style={s.bold}>Terms</Text>
                                                    <Text style={{ maxLines: 5 }}>{data.terms}</Text>
                                                </>
                                            ) : null}
                                        </View>
                                    </View>
                                    <View style={[s.between, { marginTop: 24 }]}>
                                        <Text style={s.signature}>Checked by</Text>
                                        <View style={[s.signature, { alignItems: 'flex-end', textAlign: 'right' }]}>
                                            <Text>For {seller.name}</Text>
                                            <Text style={s.bold}>Authorised signatory</Text>
                                        </View>
                                    </View>
                                </View>
                            ) : null}
                        </View>
                        <PageFooter number={data.number} inset={30} color={MUTED} rule="#cfcabf" />
                    </Page>
                )
            })}
        </Document>
    )
}
