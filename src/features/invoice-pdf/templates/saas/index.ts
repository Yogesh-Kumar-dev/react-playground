import { defineTemplate } from '../../types'
import { SaasForm } from './Form'
import { sample } from './sample'
import { saasSchema } from './schema'

export default defineTemplate({
    schema: saasSchema,
    sample,
    Form: SaasForm,
    loadDocument: () => import('./Document').then((m) => m.SaasDocument),
    number: (data) => data.number,
})
