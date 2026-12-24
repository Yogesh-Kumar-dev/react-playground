import { useFormContext, useWatch } from 'react-hook-form'
import { fieldsFor } from '../../components/fields-for'
import { currencyOptions } from '../../components/options'
import { Repeater } from '../../components/Repeater'
import { Section } from '../../components/Section'
import { formatMoney } from '../../lib/format'
import { emptyWork } from './sample'
import { MAX_WORK, workSchema, type FreelanceInvoice } from './schema'
import { workAmount } from './totals'

const { TextField, TextareaField, SelectField, SwitchField } = fieldsFor<FreelanceInvoice>()
const billingOptions = [
    { value: 'hourly', label: 'Hourly' },
    { value: 'fixed', label: 'Fixed fee' },
]

function WorkAmount({ index }: { index: number }) {
    const { control } = useFormContext<FreelanceInvoice>()
    const [values, currency] = useWatch({ control, name: [`work.${index}`, 'currency'] })
    const work = workSchema.safeParse(values)
    return work.success ? formatMoney(workAmount(work.data), currency) : '–'
}

function WorkFields({ index }: { index: number }) {
    const { control } = useFormContext<FreelanceInvoice>()
    const isHourly = useWatch({ control, name: `work.${index}.billing` }) === 'hourly'

    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <TextField name={`work.${index}.title`} label="Title" className="col-span-full" />
            <TextareaField name={`work.${index}.details`} label="Details (optional)" className="col-span-full" />
            <SelectField name={`work.${index}.billing`} label="Billing" options={billingOptions} />
            {isHourly ? <TextField name={`work.${index}.hours`} label="Hours" type="number" /> : null}
            <TextField name={`work.${index}.price`} label={isHourly ? 'Hourly rate' : 'Fee'} type="number" />
        </div>
    )
}

export function FreelanceForm() {
    const { control } = useFormContext<FreelanceInvoice>()
    const exportUnderLut = useWatch({ control, name: 'exportUnderLut' })

    return (
        <>
            <Section title="Project">
                <TextField name="project" label="Project" className="sm:col-span-2" />
                <TextField name="number" label="Invoice number" />
                <SelectField name="currency" label="Currency" options={currencyOptions} />
                <TextField name="date" label="Invoice date" type="date" />
                <TextField name="dueDate" label="Due date" type="date" />
            </Section>

            <Section title="Work" className="sm:grid-cols-1">
                <Repeater name="work" label="Item" emptyValue={emptyWork} max={MAX_WORK} renderAside={(i) => <WorkAmount index={i} />}>
                    {(i) => <WorkFields index={i} />}
                </Repeater>
            </Section>

            <Section title="You">
                <TextField name="seller.name" label="Name" />
                <TextField name="seller.role" label="Role (optional)" />
                <TextareaField name="seller.address" label="Address" className="sm:col-span-2" />
                <TextField name="seller.email" label="Email" type="email" />
                <TextField name="seller.gstin" label="GSTIN (if registered)" />
            </Section>

            <Section title="Client">
                <TextField name="buyer.name" label="Name" className="sm:col-span-2" />
                <TextareaField name="buyer.address" label="Address" className="sm:col-span-2" />
            </Section>

            <Section title="Export and payment">
                <SwitchField name="exportUnderLut" label="Export under LUT, without IGST" className="sm:col-span-2" />
                {exportUnderLut ? <TextField name="lutNumber" label="LUT number" /> : null}
                <TextField name="sac" label="SAC (optional)" />
                <TextField name="depositPaid" label="Deposit already paid" type="number" />
                <TextField name="exchangeRate" label="Rupees per unit of currency (0 hides it)" type="number" />
                <TextareaField name="bankDetails" label="Bank details (optional)" className="sm:col-span-2" />
                <TextareaField name="note" label="Note (optional)" className="sm:col-span-2" />
            </Section>
        </>
    )
}
