import { currencyOptions } from '../../components/options'
import { fieldsFor } from '../../components/fields-for'
import { Repeater } from '../../components/Repeater'
import { Section } from '../../components/Section'
import { emptySeatChange, emptyTier } from './sample'
import type { SaasInvoice } from './schema'

const { TextField, TextareaField, SelectField } = fieldsFor<SaasInvoice>()

export function SaasForm() {
    return (
        <>
            <Section title="Invoice details">
                <TextField name="number" label="Invoice number" />
                <SelectField name="currency" label="Currency" options={currencyOptions} />
                <TextField name="date" label="Issued" type="date" />
                <TextField name="dueDate" label="Due date" type="date" />
                <TextField name="periodStart" label="Period start" type="date" />
                <TextField name="periodEnd" label="Period end" type="date" />
                <TextField name="customerId" label="Customer ID (optional)" />
                <TextField name="poNumber" label="PO number (optional)" />
            </Section>

            <Section title="From">
                <TextField name="seller.name" label="Name" />
                <TextField name="seller.email" label="Billing email" type="email" />
                <TextareaField name="seller.address" label="Address" className="sm:col-span-2" />
            </Section>

            <Section title="Billed to">
                <TextField name="buyer.name" label="Name" className="sm:col-span-2" />
                <TextareaField name="buyer.address" label="Address" className="sm:col-span-2" />
            </Section>

            <Section title="Plan">
                <TextField name="plan.name" label="Plan name" />
                <TextField name="plan.seats" label="Seats" type="number" />
                <TextField name="plan.price" label="Price per seat" type="number" />
                <TextField name="plan.discount" label="Discount %" type="number" />
            </Section>

            <Section title="Seats added mid-cycle" className="sm:grid-cols-1">
                <p className="text-sm text-muted-foreground">Charged at the plan price for the days used.</p>
                <Repeater name="seatChanges" label="Change" emptyValue={emptySeatChange} min={0} max={10}>
                    {(i) => (
                        <div className="grid grid-cols-3 gap-3">
                            <TextField name={`seatChanges.${i}.description`} label="Description" className="col-span-3" />
                            <TextField name={`seatChanges.${i}.seats`} label="Seats" type="number" />
                            <TextField name={`seatChanges.${i}.days`} label="Days used" type="number" />
                            <TextField name={`seatChanges.${i}.daysInPeriod`} label="Days in period" type="number" />
                        </div>
                    )}
                </Repeater>
            </Section>

            <Section title="Metered usage">
                <TextField name="usage.name" label="What is metered" className="sm:col-span-2" />
                <TextField name="usage.quantity" label="Quantity used" type="number" />
                <TextField name="usage.unit" label="Unit" />
                <div className="sm:col-span-2">
                    <p className="mb-3 text-sm text-muted-foreground">Tiers fill in order. The last tier covers everything left.</p>
                    <Repeater name="usage.tiers" label="Tier" emptyValue={emptyTier} max={6}>
                        {(i) => (
                            <div className="grid grid-cols-2 gap-3">
                                <TextField name={`usage.tiers.${i}.size`} label="Units in this tier" type="number" />
                                <TextField name={`usage.tiers.${i}.price`} label="Price per unit" type="number" />
                            </div>
                        )}
                    </Repeater>
                </div>
            </Section>

            <Section title="Tax, credit and payment">
                <TextField name="taxLabel" label="Tax label" />
                <TextField name="taxRate" label="Tax %" type="number" />
                <TextField name="credit" label="Account credit" type="number" />
                <TextField name="creditNote" label="Credit reference (optional)" />
                <TextField name="paymentUrl" label="Payment link (optional)" type="url" className="sm:col-span-2" />
                <TextareaField name="bankDetails" label="Bank details (optional)" className="sm:col-span-2" />
            </Section>
        </>
    )
}
