/**
 * Navigation (data).
 *
 * The programme's top-level sections, in the order the home screen shows
 * them. The host renders the navigation; this is the module's declaration
 * of it. The review queue is second, right after home — it is where an
 * admin spends most of their time, and the security review lives there.
 */
import {BUILDER_PATHS} from '../lib/routes.js'

export type NavigationItem = {
  id: string
  title: string
  path: string
}

export const BUILDER_NAVIGATION: {kind: 'tabs'; items: NavigationItem[]} = {
  kind: 'tabs',
  items: [
    {id: 'home', title: 'Builder', path: BUILDER_PATHS.home},
    {id: 'builder', title: 'Build', path: BUILDER_PATHS.builder},
    {id: 'packages', title: 'Packages', path: BUILDER_PATHS.packages},
    {id: 'reviews', title: 'Review queue', path: BUILDER_PATHS.reviews},
    {id: 'submissions', title: 'Submissions', path: BUILDER_PATHS.submissions},
    {id: 'enrolment', title: 'Enrolment', path: BUILDER_PATHS.enrolment},
    {id: 'publishers', title: 'Publishers', path: BUILDER_PATHS.publishers},
    {id: 'releases', title: 'Releases', path: BUILDER_PATHS.releases},
    {id: 'resources', title: 'Resources', path: BUILDER_PATHS.resources},
    {id: 'settings', title: 'Settings', path: BUILDER_PATHS.settings},
  ],
}
