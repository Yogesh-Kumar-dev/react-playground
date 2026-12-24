import { Link } from 'react-router-dom'
import { templates } from './registry'

export default function InvoiceTemplatesPage() {
    return (
        <div className="space-y-6 p-4 lg:p-6">
            <div>
                <h1 className="text-2xl font-bold">Invoice PDF</h1>
                <p className="text-muted-foreground">Pick a template, edit the details and download the PDF. Everything happens in your browser.</p>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {templates.map(({ key, name, description, features, thumbnail }) => (
                    <li key={key}>
                        <Link
                            to={`/invoice-pdf/${key}`}
                            className="group flex h-full flex-col overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 outline-none hover:ring-foreground/30 focus-visible:ring-3 focus-visible:ring-ring"
                        >
                            <div className="h-64 overflow-hidden border-b bg-muted px-6 pt-6">
                                <img src={thumbnail} alt="" width={744} height={1052} className="w-full rounded-t-sm transition-transform group-hover:-translate-y-1 motion-reduce:transition-none" />
                            </div>
                            <div className="space-y-2 p-4">
                                <h2 className="font-medium">{name}</h2>
                                <p className="text-sm text-muted-foreground">{description}</p>
                                <p className="text-xs text-muted-foreground">{features.join(' · ')}</p>
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    )
}
