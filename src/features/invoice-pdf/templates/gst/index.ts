import { defineTemplate } from '../../types'
import { GstForm } from './Form'
import { sample } from './sample'
import { gstSchema } from './schema'

export default defineTemplate({
    schema: gstSchema,
    sample,
    Form: GstForm,
    loadDocument: () => import('./Document').then((m) => m.GstDocument),
    number: (data) => data.number,
})
