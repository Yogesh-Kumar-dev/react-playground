import { useFormContext, useWatch } from 'react-hook-form'
import { fieldsFor } from '../../components/fields-for'
import { Repeater } from '../../components/Repeater'
import { Section } from '../../components/Section'
import { formatPaise } from '../../lib/format'
import { emptyCharge, emptyDepartment } from './sample'
import { departmentSchema, MAX_CHARGES, MAX_DEPARTMENTS, type HospitalBill } from './schema'
import { departmentTotal } from './totals'

const { TextField, TextareaField } = fieldsFor<HospitalBill>()
const charges = departmentSchema.pick({ charges: true })

function DepartmentTotal({ index }: { index: number }) {
    const { control } = useFormContext<HospitalBill>()
    const department = charges.safeParse(useWatch({ control, name: `departments.${index}` }))
    return department.success ? `₹${formatPaise(departmentTotal(department.data))}` : '–'
}

export function HospitalForm() {
    return (
        <>
            <Section title="Patient and stay">
                <TextField name="patient.name" label="Patient name" />
                <TextField name="patient.id" label="Patient ID" />
                <TextField name="patient.admissionNo" label="Admission number" />
                <TextField name="patient.ward" label="Ward (optional)" />
                <TextField name="admittedOn" label="Admitted" type="date" />
                <TextField name="dischargedOn" label="Discharged" type="date" />
                <TextField name="patient.doctor" label="Doctor (optional)" className="sm:col-span-2" />
            </Section>

            <Section title="Charges by department" className="sm:grid-cols-1">
                <Repeater
                    name="departments"
                    label="Department"
                    emptyValue={emptyDepartment}
                    max={MAX_DEPARTMENTS}
                    renderAside={(d) => <DepartmentTotal index={d} />}
                >
                    {(d) => (
                        <div className="space-y-4">
                            <TextField name={`departments.${d}.name`} label="Name" />
                            <Repeater name={`departments.${d}.charges`} label="Charge" emptyValue={emptyCharge} max={MAX_CHARGES}>
                                {(c) => (
                                    <div className="grid grid-cols-2 gap-3">
                                        <TextField name={`departments.${d}.charges.${c}.description`} label="Description" className="col-span-2" />
                                        <TextField name={`departments.${d}.charges.${c}.quantity`} label="Quantity" type="number" />
                                        <TextField name={`departments.${d}.charges.${c}.rate`} label="Rate (₹)" type="number" />
                                    </div>
                                )}
                            </Repeater>
                        </div>
                    )}
                </Repeater>
            </Section>

            <Section title="Insurance and payment">
                <TextField name="insurer.name" label="Insurer (optional)" />
                <TextField name="insurer.claimNo" label="Claim number (optional)" />
                <TextField name="insurer.approved" label="Approved amount (₹)" type="number" />
                <TextField name="advancePaid" label="Advance paid (₹)" type="number" />
                <TextField name="discountPercent" label="Hospital discount %" type="number" />
            </Section>

            <Section title="Bill and hospital">
                <TextField name="number" label="Bill number" />
                <TextField name="date" label="Bill date" type="date" />
                <TextField name="hospital.name" label="Hospital name" className="sm:col-span-2" />
                <TextareaField name="hospital.address" label="Address" className="sm:col-span-2" />
                <TextField name="hospital.registration" label="Registration (optional)" />
                <TextField name="hospital.phone" label="Phone (optional)" />
                <TextareaField name="note" label="Note (optional)" className="sm:col-span-2" />
            </Section>
        </>
    )
}
