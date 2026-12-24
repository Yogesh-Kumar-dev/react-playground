import { defineTemplate } from '../../types'
import { FreelanceForm } from './Form'
import { sample } from './sample'
import { freelanceSchema } from './schema'

export default defineTemplate({
    schema: freelanceSchema,
    sample,
    Form: FreelanceForm,
    loadDocument: () => import('./Document').then((m) => m.FreelanceDocument),
    number: (data) => data.number,
})
