import { useId, type HTMLInputTypeAttribute, type ReactNode } from 'react'
import { Controller, get, useController, useFormContext, useFormState } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

/** Forms get these through fieldsFor(), which limits "name" to paths that exist. */
export interface FieldProps {
    name: string
    label: string
    className?: string
}

function useFieldError(name: string) {
    const { errors } = useFormState({ name })
    return get(errors, name)?.message as string | undefined
}

function Field({ id, label, error, className, children }: { id: string; label: string; error?: string; className?: string; children: ReactNode }) {
    return (
        <div className={cn('min-w-0 space-y-1.5', className)}>
            <Label htmlFor={id}>{label}</Label>
            {children}
            {error ? <p id={`${id}-error`} className="text-xs text-destructive">{error}</p> : null}
        </div>
    )
}

const describedBy = (id: string, error?: string) => ({
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
})

// Controlled, not register(): React Compiler caches what register() returns, so after a
// form reset the inputs would keep their old text and ignore new edits.
export function TextField({ name, label, className, type = 'text' }: FieldProps & { type?: HTMLInputTypeAttribute }) {
    const id = useId()
    const { control } = useFormContext()
    const { field } = useController({ name, control })
    const error = useFieldError(name)
    const isNumber = type === 'number'

    return (
        <Field id={id} label={label} error={error} className={className}>
            <Input
                {...field}
                id={id}
                type={type}
                step={isNumber ? 'any' : undefined}
                min={isNumber ? 0 : undefined}
                // The browser draws the date icon, and picks its colour from color-scheme.
                className="tabular-nums dark:scheme-dark"
                // An empty number input is stored as NaN, which the schemas reject.
                value={Number.isNaN(field.value) ? '' : field.value}
                onChange={(event) => field.onChange(isNumber ? event.target.valueAsNumber : event.target.value)}
                {...describedBy(id, error)}
            />
        </Field>
    )
}

export function TextareaField({ name, label, className }: FieldProps) {
    const id = useId()
    const { control } = useFormContext()
    const { field } = useController({ name, control })
    const error = useFieldError(name)

    return (
        <Field id={id} label={label} error={error} className={className}>
            <Textarea {...field} id={id} {...describedBy(id, error)} />
        </Field>
    )
}

export interface Option<T extends string | number> {
    value: T
    label: string
}

export function SelectField<T extends string | number>({ name, label, className, options }: FieldProps & { options: Option<T>[] }) {
    const id = useId()
    const { control } = useFormContext()
    const error = useFieldError(name)

    return (
        <Field id={id} label={label} error={error} className={className}>
            <Controller
                name={name}
                control={control}
                render={({ field }) => (
                    <Select items={options} value={field.value as T} onValueChange={field.onChange}>
                        <SelectTrigger id={id} ref={field.ref} onBlur={field.onBlur} className="w-full" {...describedBy(id, error)}>
                            <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                            {options.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            />
        </Field>
    )
}

export function SwitchField({ name, label, className }: FieldProps) {
    const id = useId()
    const { control } = useFormContext()

    return (
        <div className={cn('flex items-center gap-2', className)}>
            <Controller
                name={name}
                control={control}
                render={({ field }) => (
                    <Switch id={id} ref={field.ref} checked={field.value === true} onCheckedChange={field.onChange} onBlur={field.onBlur} />
                )}
            />
            <Label htmlFor={id}>{label}</Label>
        </div>
    )
}
