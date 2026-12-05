/**
 * The Builder frontend, composed.
 *
 * One `defineFrontend` call, exactly like Vault Notes' `frontend/index.tsx`:
 * the entry screen, the routes, the screens, the actions, the navigation,
 * the settings, the capabilities, the platform requirements and the
 * accessibility declaration. The screen components live in
 * `frontend/screens/`; the data registries they are built from live in
 * `frontend/app/` (routes, screens, actions, navigation) so the build
 * script can import the data without importing TSX.
 */
import {defineFrontend, type FrontendDefinition} from '@modula/product-ui'

export type {FrontendDefinition} from '@modula/product-ui'
import {BUILDER_ENTRY_SCREEN, BUILDER_ROUTES} from './routes.js'
import {BUILDER_SCREENS} from './screens.js'
import {BUILDER_ACTIONS} from './actions.js'
import {BUILDER_NAVIGATION} from './navigation.js'
import {HomeScreen} from '../screens/HomeScreen.js'
import {BuilderScreen} from '../screens/BuilderScreen.js'
import {BuilderChatScreen} from '../screens/BuilderChatScreen.js'
import {PackagesScreen} from '../screens/PackagesScreen.js'
import {ReviewsScreen} from '../screens/ReviewsScreen.js'
import {ReviewDetailScreen} from '../screens/ReviewDetailScreen.js'
import {SubmissionsScreen} from '../screens/SubmissionsScreen.js'
import {SubmissionDetailScreen} from '../screens/SubmissionDetailScreen.js'
import {NewSubmissionScreen} from '../screens/NewSubmissionScreen.js'
import {EnrolmentScreen} from '../screens/EnrolmentScreen.js'
import {PublishersScreen} from '../screens/PublishersScreen.js'
import {ReleasesScreen} from '../screens/ReleasesScreen.js'
import {ResourcesScreen} from '../screens/ResourcesScreen.js'
import {SettingsScreen} from '../screens/SettingsScreen.js'

export const BUILDER_SCREEN_COMPONENTS = {
  home: HomeScreen,
  builder: BuilderScreen,
  'builder-chat': BuilderChatScreen,
  packages: PackagesScreen,
  reviews: ReviewsScreen,
  'review-detail': ReviewDetailScreen,
  submissions: SubmissionsScreen,
  'submission-detail': SubmissionDetailScreen,
  'new-submission': NewSubmissionScreen,
  enrolment: EnrolmentScreen,
  publishers: PublishersScreen,
  releases: ReleasesScreen,
  resources: ResourcesScreen,
  settings: SettingsScreen,
} as const

export const builderFrontend: FrontendDefinition = defineFrontend({
  mode: 'declarative',
  entry: BUILDER_ENTRY_SCREEN,
  hostRuntime: {name: 'modula-host', minimumVersion: '1.1.0'},
  routes: BUILDER_ROUTES,
  screens: BUILDER_SCREENS.reduce<Record<string, unknown>>((acc, screen) => {
    acc[screen.id] = {
      id: screen.id,
      title: screen.title,
      description: screen.description,
      path: screen.path,
      states: screen.states,
      component: BUILDER_SCREEN_COMPONENTS[screen.id as keyof typeof BUILDER_SCREEN_COMPONENTS],
    }
    return acc
  }, {}),
  actions: BUILDER_ACTIONS,
  navigation: BUILDER_NAVIGATION,
  settings: {
    id: 'digital.modula.builder.settings.main',
    schemaRef: 'schemas/builder-settings.v1.schema.json',
    scope: 'installation',
    title: 'Builder settings',
  },
  capabilities: {
    supportsAi: false,
    supportsApis: false,
    supportsHooks: false,
    supportsJobs: false,
    supportsSearch: false,
    supportsServices: false,
    supportsStorage: true,
    supportsWidgets: true,
    version: '2.0.0',
  },
  platformRequirements: {
    platforms: ['server', 'web', 'ios', 'android'],
    minimumGreenfieldVersion: '0.1.0',
    minimumModulaHostVersion: '1.1.0',
    protocolVersions: ['greenfield.v1', 'modula-module-standard.v1'],
  },
  accessibility: {
    language: 'en-GB',
    textDirection: 'ltr',
    supportsVoiceOver: true,
    supportsDynamicType: true,
  },
})
