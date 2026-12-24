import { defineTemplate } from '../../types'
import { HospitalForm } from './Form'
import { sample } from './sample'
import { hospitalSchema } from './schema'

export default defineTemplate({
    schema: hospitalSchema,
    sample,
    Form: HospitalForm,
    loadDocument: () => import('./Document').then((m) => m.HospitalDocument),
    number: (data) => data.number,
})
