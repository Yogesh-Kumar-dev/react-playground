import { defineTemplate } from '../../types'
import { FreightForm } from './Form'
import { sample } from './sample'
import { freightSchema } from './schema'

export default defineTemplate({
    schema: freightSchema,
    sample,
    Form: FreightForm,
    loadDocument: () => import('./Document').then((m) => m.FreightDocument),
    number: (data) => data.number,
})
