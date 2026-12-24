import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { amountInWords, formatDate, formatPaise, formatQuantity, formatRupees } from '../../lib/format'
import { stateName, stateTaxLabel } from '../../lib/states'
import { SOURCE_SANS } from '../../pdf/fonts'
import { AmountRow, Cells, PageFooter, type Column } from '../../pdf/parts'
import type { GstInvoice } from './schema'
import { calculateTotals, type GstTotals } from './totals'

const INK = '#16212e'
const MUTED = '#4b5a67'
const BRAND = '#12425c'
const RULE = '#d3dbe1'

const s = StyleSheet.create({
    page: { fontFamily: SOURCE_SANS, fontSize: 9.4, color: INK, paddingTop: 24, paddingHorizontal: 30, paddingBottom: 42 },
    // Not on the Page, where a lineHeight makes react-pdf drop the fixed footer. fontSize
    // is repeated because lineHeight resolves against the size set on the same element.
    body: { fontSize: 9.4, lineHeight: 1.3 },
    label: { fontSize: 9, color: MUTED },
    strong: { fontWeight: 700 },
    semibold: { fontWeight: 600 },
    title: { fontSize: 21, lineHeight: 1.1, fontWeight: 700, color: BRAND },
    titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 8 },
    sellerName: { fontSize: 12, lineHeight: 1.3, fontWeight: 700 },
    meta: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, paddingTop: 8, paddingBottom: 2, borderTopWidth: 1.5, borderTopColor: BRAND, borderBottomWidth: 0.75, borderBottomColor: '#b9c5ce' },
    metaItem: { width: '25%', paddingRight: 8, marginBottom: 6 },
    parties: { flexDirection: 'row', gap: 18, marginVertical: 8 },
    party: { flexGrow: 1, flexBasis: 0 },
    partyName: { fontSize: 10.5, lineHeight: 1.3, fontWeight: 700 },
    row: { flexDirection: 'row', fontSize: 9, borderBottomWidth: 0.75, borderBottomColor: RULE, paddingVertical: 3 },
    headRow: { flexDirection: 'row', fontSize: 9, paddingVertical: 4, backgroundColor: BRAND, color: '#ffffff', fontWeight: 600 },
    summary: { flexDirection: 'row', justifyContent: 'space-between', gap: 24, marginTop: 10 },
    notes: { flexGrow: 1, flexBasis: 0, gap: 7 },
    totals: { width: 218, gap: 2 },
    payable: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, paddingVertical: 6, paddingHorizontal: 8, backgroundColor: BRAND, color: '#ffffff', fontWeight: 700 },
    hsn: { marginTop: 10 },
    hsnHead: { flexDirection: 'row', fontSize: 9, paddingVertical: 3, backgroundColor: '#e8eef2', fontWeight: 600 },
    hsnRow: { flexDirection: 'row', fontSize: 9, paddingVertical: 2, borderBottomWidth: 0.75, borderBottomColor: RULE },
    hsnTotal: { flexDirection: 'row', fontSize: 9, paddingVertical: 3, borderTopWidth: 0.75, borderTopColor: BRAND, fontWeight: 700 },
    closing: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, marginTop: 8 },
    terms: { flexGrow: 1, flexBasis: 0, fontSize: 9, color: '#3a4855' },
    signature: { width: 190, textAlign: 'right' },
    signatureLine: { borderTopWidth: 0.75, borderTopColor: INK, marginTop: 20, paddingTop: 2, fontWeight: 600 },
})

const LINE_COLUMNS: Column[] = [
    { label: '#', width: '5%' },
    { label: 'Description', width: '33%' },
    { label: 'HSN', width: '10%' },
    { label: 'Qty', width: '12%', right: true },
    { label: 'Rate (₹)', width: '12%', right: true },
    { label: 'Disc.', width: '7%', right: true },
    { label: 'Taxable (₹)', width: '14%', right: true },
    { label: 'GST', width: '7%', right: true },
]

function Meta({ label, children }: { label: string; children: string }) {
    return (
        <View style={s.metaItem}>
            <Text style={s.label}>{label}</Text>
            <Text style={s.semibold}>{children}</Text>
        </View>
    )
}

function Party({ label, name, address, gstin }: { label: string; name: string; address: string; gstin?: string }) {
    return (
        <View style={s.party}>
            <Text style={s.label}>{label}</Text>
            <Text style={s.partyName}>{name}</Text>
            <Text>{address}</Text>
            {gstin ? <Text>GSTIN <Text style={s.strong}>{gstin}</Text></Text> : null}
        </View>
    )
}

function HsnSummary({ totals, stateLabel }: { totals: GstTotals; stateLabel: string }) {
    const { interState } = totals
    const columns: Column[] = interState
        ? [
            { label: 'HSN', width: '22%' },
            { label: 'Taxable (₹)', width: '30%', right: true },
            { label: 'IGST rate', width: '18%', right: true },
            { label: 'IGST (₹)', width: '30%', right: true },
        ]
        : [
            { label: 'HSN', width: '14%' },
            { label: 'Taxable (₹)', width: '19%', right: true },
            { label: 'CGST rate', width: '12%', right: true },
            { label: 'CGST (₹)', width: '15%', right: true },
            { label: `${stateLabel} rate`, width: '12%', right: true },
            { label: `${stateLabel} (₹)`, width: '14%', right: true },
            { label: 'Tax (₹)', width: '14%', right: true },
        ]

    return (
        // Short summaries stay in one piece. Longer ones split and repeat their header.
        <View style={s.hsn} wrap={totals.hsnRows.length > 25}>
            <View fixed>
                <Text style={[s.semibold, { fontSize: 10, marginBottom: 3 }]}>Tax summary by HSN</Text>
                <View style={s.hsnHead}>
                    <Cells columns={columns} values={columns.map((c) => c.label)} />
                </View>
            </View>
            {totals.hsnRows.map((row) => (
                <View key={`${row.hsn}|${row.gstRate}`} style={s.hsnRow} wrap={false}>
                    <Cells
                        columns={columns}
                        values={
                            interState
                                ? [row.hsn, formatPaise(row.taxable), `${row.gstRate}%`, formatPaise(row.igst)]
                                : [
                                    row.hsn,
                                    formatPaise(row.taxable),
                                    `${row.gstRate / 2}%`,
                                    formatPaise(row.cgst),
                                    `${row.gstRate / 2}%`,
                                    formatPaise(row.sgst),
                                    formatPaise(row.cgst + row.sgst),
                                ]
                        }
                    />
                </View>
            ))}
            <View style={s.hsnTotal} wrap={false}>
                <Cells
                    columns={columns}
                    values={
                        interState
                            ? ['Total', formatPaise(totals.taxable), '', formatPaise(totals.igst)]
                            : ['Total', formatPaise(totals.taxable), '', formatPaise(totals.cgst), '', formatPaise(totals.sgst), formatPaise(totals.tax)]
                    }
                />
            </View>
        </View>
    )
}

export function GstDocument({ data: invoice }: { data: GstInvoice }) {
    const totals = calculateTotals(invoice)
    const { seller, buyer, shipTo, bank } = invoice
    const stateLabel = stateTaxLabel(invoice.placeOfSupply)
    const hasBank = bank.name || bank.account || bank.ifsc

    return (
        <Document title={`Invoice ${invoice.number}`} author={seller.name}>
            <Page size="A4" style={s.page}>
                <View style={s.body}>
                    <View style={s.titleRow}>
                        <Text style={s.title}>Tax invoice</Text>
                        <Text style={s.label}>Original for recipient</Text>
                    </View>
                    <Text style={s.sellerName}>{seller.name}</Text>
                    <Text>{seller.address}</Text>
                    <Text>
                        GSTIN <Text style={s.strong}>{seller.gstin}</Text>   PAN <Text style={s.strong}>{seller.gstin.slice(2, 12)}</Text>
                    </Text>
                    {seller.contact ? <Text>{seller.contact}</Text> : null}

                    <View style={s.meta}>
                        <Meta label="Invoice no.">{invoice.number}</Meta>
                        <Meta label="Invoice date">{formatDate(invoice.date)}</Meta>
                        <Meta label="Due date">{formatDate(invoice.dueDate)}</Meta>
                        <Meta label="Place of supply">{`${stateName(invoice.placeOfSupply)} (${invoice.placeOfSupply})`}</Meta>
                        <Meta label="Reverse charge">{invoice.reverseCharge ? 'Yes' : 'No'}</Meta>
                        {invoice.poNumber ? <Meta label="Buyer PO">{invoice.poNumber}</Meta> : null}
                        {invoice.ewayBill ? <Meta label="E-way bill">{invoice.ewayBill}</Meta> : null}
                        {invoice.vehicle ? <Meta label="Vehicle">{invoice.vehicle}</Meta> : null}
                    </View>

                    <View style={s.parties}>
                        <Party label="Bill to" name={buyer.name} address={buyer.address} gstin={buyer.gstin} />
                        <Party
                            label="Ship to"
                            name={invoice.shipToBuyer ? buyer.name : shipTo.name}
                            address={invoice.shipToBuyer ? buyer.address : shipTo.address}
                        />
                    </View>

                    <View>
                        {/* "fixed" repeats the header on every page this table spans. */}
                        <View style={s.headRow} fixed>
                            <Cells columns={LINE_COLUMNS} values={LINE_COLUMNS.map((c) => c.label)} />
                        </View>
                        {invoice.lines.map((line, i) => (
                            <View key={i} style={s.row} wrap={false}>
                                <Cells
                                    columns={LINE_COLUMNS}
                                    values={[
                                        String(i + 1),
                                        <View key="description">
                                            <Text style={s.semibold}>{line.description}</Text>
                                            {line.details ? <Text style={{ color: MUTED }}>{line.details}</Text> : null}
                                        </View>,
                                        line.hsn,
                                        `${formatQuantity(line.quantity)} ${line.unit}`,
                                        formatRupees(line.rate),
                                        `${line.discount}%`,
                                        formatPaise(totals.lineTaxables[i]),
                                        `${line.gstRate}%`,
                                    ]}
                                />
                            </View>
                        ))}
                    </View>

                    <View style={s.summary} wrap={false}>
                        <View style={s.notes}>
                            <View>
                                <Text style={s.label}>Amount in words</Text>
                                <Text style={s.semibold}>{amountInWords(totals.payable)}</Text>
                            </View>
                            {hasBank ? (
                                <View>
                                    <Text style={s.label}>Pay by NEFT or RTGS</Text>
                                    {bank.name ? <Text>{bank.name}</Text> : null}
                                    {bank.account ? <Text>A/c <Text style={s.strong}>{bank.account}</Text></Text> : null}
                                    {bank.ifsc ? <Text>IFSC <Text style={s.strong}>{bank.ifsc}</Text></Text> : null}
                                </View>
                            ) : null}
                            {invoice.reverseCharge ? (
                                <Text style={s.semibold}>
                                    {`Tax of ₹${formatPaise(totals.tax)} is payable by the recipient under reverse charge and is not included in the total.`}
                                </Text>
                            ) : null}
                        </View>
                        <View style={s.totals}>
                            <AmountRow label="Taxable value" amount={formatPaise(totals.taxable)} />
                            {invoice.reverseCharge ? null : totals.interState ? (
                                <AmountRow label="IGST" amount={formatPaise(totals.igst)} />
                            ) : (
                                <>
                                    <AmountRow label="CGST" amount={formatPaise(totals.cgst)} />
                                    <AmountRow label={stateLabel} amount={formatPaise(totals.sgst)} />
                                </>
                            )}
                            {invoice.roundOff ? <AmountRow label="Round off" amount={formatPaise(totals.roundOff)} /> : null}
                            <View style={s.payable}>
                                <Text style={{ fontSize: 10.5 }}>Total payable</Text>
                                <Text style={{ fontSize: 15, lineHeight: 1.2 }}>₹{formatPaise(totals.payable)}</Text>
                            </View>
                        </View>
                    </View>

                    <HsnSummary totals={totals} stateLabel={stateLabel} />

                    <View style={s.closing} wrap={false}>
                        <Text style={s.terms}>{invoice.terms}</Text>
                        <View style={s.signature}>
                            <Text>For {seller.name}</Text>
                            <Text style={s.signatureLine}>Authorised signatory</Text>
                        </View>
                    </View>
                </View>

                <PageFooter number={invoice.number} inset={30} color={MUTED} rule="#b9c5ce" />
            </Page>
        </Document>
    )
}
