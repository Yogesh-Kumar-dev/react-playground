import type { ComponentProps, ReactElement } from 'react'
import type { FieldPath, FieldValues } from 'react-hook-form'
import { SelectField, SwitchField, TextareaField, TextField, type FieldProps, type Option } from './fields'

type Typed<Props, T extends FieldValues> = (props: Omit<Props, 'name'> & { name: FieldPath<T> }) => ReactElement

/** The shared fields, typed so that a wrong field name in a form is a compile error. */
export const fieldsFor = <T extends FieldValues>() => ({
    TextField: TextField as Typed<ComponentProps<typeof TextField>, T>,
    TextareaField: TextareaField as Typed<FieldProps, T>,
    SwitchField: SwitchField as Typed<FieldProps, T>,
    SelectField: SelectField as <V extends string | number>(
        props: Omit<FieldProps, 'name'> & { name: FieldPath<T>; options: Option<V>[] },
    ) => ReactElement,
})
