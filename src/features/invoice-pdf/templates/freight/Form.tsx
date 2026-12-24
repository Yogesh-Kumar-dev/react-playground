import { useFormContext, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { fieldsFor } from '../../components/fields-for'
import { percentOptions, stateOptions } from '../../components/options'
import { Repeater } from '../../components/Repeater'
import { Section } from '../../components/Section'
import { formatPaise } from '../../lib/format'
import { emptyShipment, sampleShipments } from './sample'
import { FREIGHT_GST_RATES, MAX_SHIPMENTS, shipmentSchema, type FreightInvoice } from './schema'
import { shipmentRow } from './totals'

const { TextField, TextareaField, SelectField, SwitchField } = fieldsFor<FreightInvoice>()
const rateOptions = percentOptions(FREIGHT_GST_RATES)

function ShipmentTotal({ index }: { index: number }) {
    const { control } = useFormContext<FreightInvoice>()
    const [values, fuelPercent] = useWatch({ control, name: [`shipments.${index}`, 'fuelPercent'] })
    const shipment = shipmentSchema.safeParse(values)
    return shipment.success && fuelPercent >= 0 ? `₹${formatPaise(shipmentRow(shipment.data, fuelPercent).total)}` : '–'
}

export function FreightForm() {
    const { setValue } = useFormContext<FreightInvoice>()

    return (
        <>
            <Section title="Shipments" className="sm:grid-cols-1">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-muted-foreground">Try page breaks with</span>
                    {[1, 25, 64, 300].map((count) => (
                        <Button
                            key={count}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setValue('shipments', sampleShipments(count), { shouldValidate: true })}
                        >
                            {count} {count === 1 ? 'row' : 'rows'}
                        </Button>
                    ))}
                </div>
                <Repeater
                    name="shipments"
                    label="Shipment"
                    emptyValue={emptyShipment}
                    max={MAX_SHIPMENTS}
                    pageSize={5}
                    renderAside={(i) => <ShipmentTotal index={i} />}
                >
                    {(i) => (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <TextField name={`shipments.${i}.date`} label="Date" type="date" />
                            <TextField name={`shipments.${i}.lr`} label="LR number" />
                            <TextField name={`shipments.${i}.from`} label="From" />
                            <TextField name={`shipments.${i}.to`} label="To" />
                            <TextField name={`shipments.${i}.packages`} label="Packages" type="number" />
                            <TextField name={`shipments.${i}.weight`} label="Weight (kg)" type="number" />
                            <TextField name={`shipments.${i}.rate`} label="Rate (₹/kg)" type="number" />
                            <TextField name={`shipments.${i}.other`} label="Other (₹)" type="number" />
                        </div>
                    )}
                </Repeater>
            </Section>

            <Section title="Charges and tax">
                <TextField name="fuelPercent" label="Fuel surcharge %" type="number" />
                <SelectField name="gstRate" label="GST" options={rateOptions} />
                <SelectField name="placeOfSupply" label="Place of supply" options={stateOptions} />
                <TextField name="sac" label="SAC" />
                <SwitchField name="reverseCharge" label="Reverse charge: the customer pays the GST" className="sm:col-span-2" />
            </Section>

            <Section title="Invoice details">
                <TextField name="number" label="Invoice number" />
                <TextField name="contract" label="Contract (optional)" />
                <TextField name="date" label="Invoice date" type="date" />
                <TextField name="dueDate" label="Due date" type="date" />
                <TextField name="periodStart" label="Period start" type="date" />
                <TextField name="periodEnd" label="Period end" type="date" />
            </Section>

            <Section title="Transporter">
                <TextField name="seller.name" label="Name" className="sm:col-span-2" />
                <TextareaField name="seller.address" label="Address" className="sm:col-span-2" />
                <SelectField name="seller.state" label="State" options={stateOptions} />
                <TextField name="seller.gstin" label="GSTIN" />
            </Section>

            <Section title="Customer">
                <TextField name="buyer.name" label="Name" className="sm:col-span-2" />
                <TextareaField name="buyer.address" label="Address" className="sm:col-span-2" />
                <SelectField name="buyer.state" label="State" options={stateOptions} />
                <TextField name="buyer.gstin" label="GSTIN" />
            </Section>

            <Section title="Payment and terms">
                <TextField name="bank.name" label="Bank and branch (optional)" className="sm:col-span-2" />
                <TextField name="bank.account" label="Account number (optional)" />
                <TextField name="bank.ifsc" label="IFSC (optional)" />
                <TextareaField name="terms" label="Terms (optional)" className="sm:col-span-2" />
            </Section>
        </>
    )
}
