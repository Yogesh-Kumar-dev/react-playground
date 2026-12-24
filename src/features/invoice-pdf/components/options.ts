import { GST_STATES } from '../lib/states'
import { CURRENCIES } from '../lib/validation'

export const stateOptions = GST_STATES.map(({ code, name }) => ({ value: code, label: `${name} (${code})` }))
export const currencyOptions = CURRENCIES.map((code) => ({ value: code, label: code }))
export const percentOptions = (rates: number[]) => rates.map((rate) => ({ value: rate, label: `${rate}%` }))
