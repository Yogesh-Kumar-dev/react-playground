import { redirect, type LoaderFunctionArgs } from 'react-router-dom'
import { templates } from './registry'

export async function templateLoader({ params }: LoaderFunctionArgs) {
    const entry = templates.find(({ key }) => key === params.templateKey)
    if (!entry) return redirect('/invoice-pdf')
    return { entry, template: await entry.load() }
}
