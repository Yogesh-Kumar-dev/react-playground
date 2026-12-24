import { useFormContext, useWatch } from 'react-hook-form'
import { fieldsFor } from '../../components/fields-for'
import { percentOptions, stateOptions } from '../../components/options'
import { Repeater } from '../../components/Repeater'
import { Section } from '../../components/Section'
import { formatPaise } from '../../lib/format'
import { emptyLine } from './sample'
import { GST_RATES, lineSchema, MAX_LINES, UNITS, type GstInvoice } from './schema'
import { lineTaxable } from './totals'

const { TextField, TextareaField, SelectField, SwitchField } = fieldsFor<GstInvoice>()

const unitOptions = UNITS.map((unit) => ({ value: unit, label: unit }))
const rateOptions = percentOptions(GST_RATES)
const pricedFields = lineSchema.pick({ quantity: true, rate: true, discount: true })

function LineAmount({ index }: { index: number }) {
    const { control } = useFormContext<GstInvoice>()
    const line = pricedFields.safeParse(useWatch({ control, name: `lines.${index}` }))
    return line.success ? `₹${formatPaise(lineTaxable(line.data))}` : '–'
}

export function GstForm() {
    const { control } = useFormContext<GstInvoice>()
    const [shipToBuyer, sellerState, placeOfSupply] = useWatch({
        control,
        name: ['shipToBuyer', 'seller.state', 'placeOfSupply'],
    })

    return (
        <>
            <Section title="Seller">
                <TextField name="seller.name" label="Name" className="sm:col-span-2" />
                <TextareaField name="seller.address" label="Address" className="sm:col-span-2" />
                <SelectField name="seller.state" label="State" options={stateOptions} />
                <TextField name="seller.gstin" label="GSTIN" />
                <TextField name="seller.contact" label="Contact (optional)" className="sm:col-span-2" />
            </Section>

            <Section title="Buyer">
                <TextField name="buyer.name" label="Name" className="sm:col-span-2" />
                <TextareaField name="buyer.address" label="Address" className="sm:col-span-2" />
                <SelectField name="buyer.state" label="State" options={stateOptions} />
                <TextField name="buyer.gstin" label="GSTIN (if registered)" />
                <SwitchField name="shipToBuyer" label="Deliver to the same address" className="sm:col-span-2" />
                {shipToBuyer ? null : (
                    <>
                        <TextField name="shipTo.name" label="Delivery name" className="sm:col-span-2" />
                        <TextareaField name="shipTo.address" label="Delivery address" className="sm:col-span-2" />
                    </>
                )}
            </Section>

            <Section title="Invoice details">
                <TextField name="number" label="Invoice number" />
                <div>
                    <SelectField name="placeOfSupply" label="Place of supply" options={stateOptions} />
                    <p className="mt-1.5 text-xs text-muted-foreground">
                        {sellerState === placeOfSupply ? 'Same state as the seller: CGST and state tax' : 'Different state from the seller: IGST'}
                    </p>
                </div>
                <TextField name="date" label="Invoice date" type="date" />
                <TextField name="dueDate" label="Due date" type="date" />
                <TextField name="poNumber" label="Buyer PO (optional)" />
                <TextField name="ewayBill" label="E-way bill (optional)" />
                <TextField name="vehicle" label="Vehicle (optional)" />
                <SwitchField name="reverseCharge" label="Reverse charge applies" className="sm:self-end sm:pb-1.5" />
            </Section>

            <Section title="Items" className="sm:grid-cols-1">
                <Repeater name="lines" label="Item" emptyValue={emptyLine} max={MAX_LINES} renderAside={(i) => <LineAmount index={i} />}>
                    {(i) => (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                            <TextField name={`lines.${i}.description`} label="Description" className="col-span-2 sm:col-span-3" />
                            <TextField name={`lines.${i}.details`} label="Details (optional)" className="col-span-2 sm:col-span-3" />
                            <TextField name={`lines.${i}.hsn`} label="HSN/SAC" />
                            <TextField name={`lines.${i}.quantity`} label="Quantity" type="number" />
                            <SelectField name={`lines.${i}.unit`} label="Unit" options={unitOptions} />
                            <TextField name={`lines.${i}.rate`} label="Rate (₹)" type="number" />
                            <TextField name={`lines.${i}.discount`} label="Discount %" type="number" />
                            <SelectField name={`lines.${i}.gstRate`} label="GST" options={rateOptions} />
                        </div>
                    )}
                </Repeater>
            </Section>

            <Section title="Payment and terms">
                <TextField name="bank.name" label="Bank and branch (optional)" className="sm:col-span-2" />
                <TextField name="bank.account" label="Account number (optional)" />
                <TextField name="bank.ifsc" label="IFSC (optional)" />
                <TextareaField name="terms" label="Terms (optional)" className="sm:col-span-2" />
                <SwitchField name="roundOff" label="Round the total to the nearest rupee" className="sm:col-span-2" />
            </Section>
        </>
    )
}
