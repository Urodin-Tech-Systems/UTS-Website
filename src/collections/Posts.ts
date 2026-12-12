import { makeContentCollection } from './contentCollection'

/** News, announcements and insights (SRS §9.1). Authorship is `createdBy`. */
export const Posts = makeContentCollection({ slug: 'posts', pluralLabel: 'Posts' })
