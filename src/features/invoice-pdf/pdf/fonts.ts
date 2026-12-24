import { Font } from '@react-pdf/renderer'
import interRegular from './fonts/Inter-Regular.woff?url'
import interSemibold from './fonts/Inter-SemiBold.woff?url'
import plexCondensedBold from './fonts/IBMPlexSansCondensed-Bold.woff?url'
import plexCondensedRegular from './fonts/IBMPlexSansCondensed-Regular.woff?url'
import plexCondensedSemibold from './fonts/IBMPlexSansCondensed-SemiBold.woff?url'
import plexSansRegular from './fonts/IBMPlexSans-Regular.woff?url'
import plexSansSemibold from './fonts/IBMPlexSans-SemiBold.woff?url'
import plexSerifRegular from './fonts/IBMPlexSerif-Regular.woff?url'
import plexSerifSemibold from './fonts/IBMPlexSerif-SemiBold.woff?url'
import sourceBold from './fonts/SourceSans3-Bold.woff?url'
import sourceRegular from './fonts/SourceSans3-Regular.woff?url'
import sourceSemibold from './fonts/SourceSans3-Semibold.woff?url'

export const SOURCE_SANS = 'Source Sans 3'
export const INTER = 'Inter'
export const PLEX_CONDENSED = 'IBM Plex Sans Condensed'
export const PLEX_SANS = 'IBM Plex Sans'
export const PLEX_SERIF = 'IBM Plex Serif'

// react-pdf's built-in Helvetica has no ₹ glyph, so the templates ship their own fonts.
// Registering is cheap: a file is only fetched when a document uses it.
Font.register({
    family: SOURCE_SANS,
    fonts: [
        { src: sourceRegular, fontWeight: 400 },
        { src: sourceSemibold, fontWeight: 600 },
        { src: sourceBold, fontWeight: 700 },
    ],
})
Font.register({
    family: INTER,
    fonts: [
        { src: interRegular, fontWeight: 400 },
        { src: interSemibold, fontWeight: 600 },
    ],
})
Font.register({
    family: PLEX_CONDENSED,
    fonts: [
        { src: plexCondensedRegular, fontWeight: 400 },
        { src: plexCondensedSemibold, fontWeight: 600 },
        { src: plexCondensedBold, fontWeight: 700 },
    ],
})
Font.register({
    family: PLEX_SANS,
    fonts: [
        { src: plexSansRegular, fontWeight: 400 },
        { src: plexSansSemibold, fontWeight: 600 },
    ],
})
Font.register({
    family: PLEX_SERIF,
    fonts: [
        { src: plexSerifRegular, fontWeight: 400 },
        { src: plexSerifSemibold, fontWeight: 600 },
    ],
})

// Wrap whole words. Hyphenating company names and part numbers looks like a typo.
Font.registerHyphenationCallback((word) => [word])
