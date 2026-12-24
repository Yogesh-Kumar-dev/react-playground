const rupees = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const quantity = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 })

export const formatPaise = (paise: number) => rupees.format(paise / 100)
export const formatRupees = (value: number) => rupees.format(value)
export const formatQuantity = (value: number) => quantity.format(value)

/** Formats minor units with a currency symbol, such as "$1,015.98" or "−$25.00". */
export function formatMoney(minor: number, currency: string) {
    const locale = currency === 'INR' ? 'en-IN' : 'en-US'
    const text = new Intl.NumberFormat(locale, { style: 'currency', currency }).format(Math.abs(minor) / 100)
    return minor < 0 ? `−${text}` : text
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Formats "2026-12-24" as "24 Dec 2026" without going through a time zone. */
export function formatDate(iso: string) {
    const [year, month, day] = iso.split('-').map(Number)
    return `${day} ${MONTHS[month - 1]} ${year}`
}

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)

const ONES = [
    '', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
]
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

const SCALES: [number, string][] = [
    [10_000_000, 'crore'],
    [100_000, 'lakh'],
    [1000, 'thousand'],
    [100, 'hundred'],
]

function numberInWords(n: number): string {
    for (const [size, name] of SCALES) {
        if (n >= size) {
            const rest = n % size
            return `${numberInWords(Math.floor(n / size))} ${name}${rest ? ` ${numberInWords(rest)}` : ''}`
        }
    }
    if (n < 20) return ONES[n]
    return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '')
}

export function amountInWords(paise: number) {
    const whole = Math.floor(paise / 100)
    const part = paise % 100
    const words = `Rupees ${whole ? numberInWords(whole) : 'zero'}`
    return `${words}${part ? ` and ${numberInWords(part)} paise` : ''} only`
}

/** Invoice numbers can contain "/", which isn't allowed in file names. */
export const pdfFileName = (number: string) => `${number.replace(/[^A-Za-z0-9]+/g, '-')}.pdf`
