import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { amountInWords, daysBetween, formatDate, formatPaise, formatQuantity, formatRupees } from '../../lib/format'
import { multiply } from '../../lib/money'
import { SOURCE_SANS } from '../../pdf/fonts'
import { AmountRow, Cells, PageFooter, type Column } from '../../pdf/parts'
import type { HospitalBill } from './schema'
import { calculateHospital } from './totals'

const INK = '#1b2430'
const MUTED = '#516070'
const BRAND = '#0f5d7a'
const TINT = '#e6f1f5'
const RULE = '#d5dee4'

const s = StyleSheet.create({
    page: { fontFamily: SOURCE_SANS, fontSize: 9.5, color: INK, paddingTop: 30, paddingHorizontal: 36, paddingBottom: 46 },
    body: { fontSize: 9.5, lineHeight: 1.35 },
    between: { flexDirection: 'row', justifyContent: 'space-between' },
    bold: { fontWeight: 700 },
    semibold: { fontWeight: 600 },
    label: { fontSize: 9, color: MUTED },
    hospital: { fontSize: 16, lineHeight: 1.3, fontWeight: 700, color: BRAND },
    title: { fontSize: 13, lineHeight: 1.3, fontWeight: 700 },
    patient: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: TINT, borderRadius: 4, paddingTop: 9, paddingBottom: 3, paddingHorizontal: 12, marginTop: 14, marginBottom: 12 },
    fact: { width: '25%', paddingRight: 8, marginBottom: 6 },
    head: { flexDirection: 'row', fontSize: 9, color: MUTED, paddingBottom: 3 },
    department: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3, paddingHorizontal: 4, borderTopWidth: 1, borderTopColor: BRAND, color: BRAND, fontWeight: 700 },
    charge: { flexDirection: 'row', paddingVertical: 2 },
    split: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: BRAND },
    bar: { flexDirection: 'row', height: 9, borderRadius: 2, overflow: 'hidden', marginTop: 5, marginBottom: 5 },
    totals: { width: 235, gap: 2.5 },
    balance: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: BRAND, color: '#ffffff', borderRadius: 4, fontWeight: 700, paddingVertical: 7, paddingHorizontal: 10, marginTop: 4 },
    signature: { width: 170, borderTopWidth: 0.75, borderTopColor: INK, paddingTop: 2, textAlign: 'right' },
})

const COLUMNS: Column[] = [
    { label: 'Charge', width: '52%' },
    { label: 'Quantity', width: '14%', right: true },
    { label: 'Rate (₹)', width: '16%', right: true },
    { label: 'Amount (₹)', width: '18%', right: true },
]

function Fact({ label, value }: { label: string; value: string }) {
    return (
        <View style={s.fact}>
            <Text style={s.label}>{label}</Text>
            <Text style={s.semibold}>{value}</Text>
        </View>
    )
}

export function HospitalDocument({ data }: { data: HospitalBill }) {
    const { hospital, patient, insurer } = data
    const totals = calculateHospital(data)
    const nights = daysBetween(data.admittedOn, data.dischargedOn)
    const isRefund = totals.balance < 0

    return (
        <Document title={`Hospital bill ${data.number}`} author={hospital.name}>
            <Page size="A4" style={s.page}>
                <View style={s.body}>
                    <View style={s.between}>
                        <View>
                            <Text style={s.hospital}>{hospital.name}</Text>
                            <Text>{hospital.address}</Text>
                            {hospital.phone ? <Text>{hospital.phone}</Text> : null}
                        </View>
                        <View style={{ alignItems: 'flex-end', textAlign: 'right' }}>
                            <Text style={s.title}>Final bill</Text>
                            <Text style={s.semibold}>{data.number}</Text>
                            <Text>{formatDate(data.date)}</Text>
                            {hospital.registration ? <Text style={s.label}>Reg. {hospital.registration}</Text> : null}
                        </View>
                    </View>

                    <View style={s.patient}>
                        <Fact label="Patient" value={patient.name} />
                        <Fact label="Patient ID" value={patient.id} />
                        <Fact label="Admission no." value={patient.admissionNo} />
                        <Fact label="Length of stay" value={nights ? `${nights} ${nights === 1 ? 'night' : 'nights'}` : 'Day care'} />
                        <Fact label="Admitted" value={formatDate(data.admittedOn)} />
                        <Fact label="Discharged" value={formatDate(data.dischargedOn)} />
                        {patient.ward ? <Fact label="Ward" value={patient.ward} /> : null}
                        {patient.doctor ? <Fact label="Doctor" value={patient.doctor} /> : null}
                    </View>

                    <View>
                        <View style={s.head} fixed>
                            <Cells columns={COLUMNS} values={COLUMNS.map((c) => c.label)} />
                        </View>
                        {data.departments.map((department, d) => (
                            <View key={d} style={{ marginBottom: 6 }}>
                                {/* Keeps a department name from being left alone at the foot of a page. */}
                                <View style={s.department} minPresenceAhead={30} wrap={false}>
                                    <Text>{department.name}</Text>
                                    <Text>{formatPaise(totals.subtotals[d])}</Text>
                                </View>
                                {department.charges.map((charge, c) => (
                                    <View key={c} style={s.charge} wrap={false}>
                                        <Cells
                                            columns={COLUMNS}
                                            values={[
                                                charge.description,
                                                formatQuantity(charge.quantity),
                                                formatRupees(charge.rate),
                                                formatPaise(multiply(charge.quantity, charge.rate)),
                                            ]}
                                        />
                                    </View>
                                ))}
                            </View>
                        ))}
                    </View>

                    <View style={[s.split, s.between]} wrap={false}>
                        <View style={{ width: 250 }}>
                            <Text style={s.semibold}>Who pays</Text>
                            {totals.net > 0 ? (
                                <View style={s.bar}>
                                    <View style={{ flexGrow: totals.insurerShare / totals.net, flexBasis: 0, backgroundColor: BRAND }} />
                                    <View style={{ flexGrow: totals.patientShare / totals.net, flexBasis: 0, backgroundColor: '#e0a030' }} />
                                </View>
                            ) : null}
                            <AmountRow label={insurer.name || 'Insurer'} amount={`₹${formatPaise(totals.insurerShare)}`} />
                            <AmountRow label="Patient" amount={`₹${formatPaise(totals.patientShare)}`} />
                            {insurer.claimNo ? <Text style={[s.label, { marginTop: 3 }]}>Claim {insurer.claimNo}</Text> : null}
                        </View>
                        <View style={s.totals}>
                            <AmountRow label="Total charges" amount={formatPaise(totals.gross)} />
                            {totals.discount ? <AmountRow label={`Hospital discount, ${data.discountPercent}%`} amount={`−${formatPaise(totals.discount)}`} /> : null}
                            {totals.insurerShare ? <AmountRow label="Paid by insurer" amount={`−${formatPaise(totals.insurerShare)}`} /> : null}
                            <AmountRow label="Patient's share" amount={formatPaise(totals.patientShare)} />
                            {totals.advance ? <AmountRow label="Advance paid" amount={`−${formatPaise(totals.advance)}`} /> : null}
                            <View style={s.balance}>
                                <Text style={{ fontSize: 10.5 }}>{isRefund ? 'Refund to patient' : 'Balance to pay'}</Text>
                                <Text style={{ fontSize: 15, lineHeight: 1.2 }}>₹{formatPaise(Math.abs(totals.balance))}</Text>
                            </View>
                        </View>
                    </View>
                    <Text style={{ marginTop: 6 }}>
                        <Text style={{ color: MUTED }}>{isRefund ? 'Refund' : 'Balance'} in words: </Text>
                        {amountInWords(Math.abs(totals.balance))}
                    </Text>

                    <View style={[s.between, { alignItems: 'flex-end', marginTop: 16 }]} wrap={false}>
                        <Text style={{ width: 290, fontSize: 9, color: MUTED }}>{data.note}</Text>
                        <View style={s.signature}>
                            <Text>For {hospital.name}</Text>
                        </View>
                    </View>
                </View>
                <PageFooter number={data.number} inset={36} color={MUTED} rule={RULE} />
            </Page>
        </Document>
    )
}
