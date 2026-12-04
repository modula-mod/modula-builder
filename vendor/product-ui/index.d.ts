/**
 * LOCAL STAND-IN types for @modula/product-ui.
 *
 * Mirrors the surface the Builder module actually uses, as verified in
 * Vault Notes (`frontend/index.tsx`, `frontend/app/routes.ts`):
 * `defineFrontend` and `route`, plus the declarative component vocabulary
 * from the product-ui support matrix (stack/row/section, collection,
 * detail, forms, search, tabs, menus, state screens).
 *
 * This is a stand-in, not the real API. The real @modula/product-ui is
 * the compiler + runtime; its exact component props are authoritative at
 * packaging. This file exists so the module typechecks and builds locally.
 * Do not ship it.
 */

export type DeclarativeNode = {
  type: string
  props: Record<string, unknown>
  children: DeclarativeNode[]
}

/** A child of a declarative element: text, a number, a nested node, a
 *  conditional (`false` from `{cond && <X />}`), or nothing. The stub's
 *  components accept all of these, like a real JSX runtime does. */
export type DeclarativeChild =
  | string
  | number
  | boolean
  | null
  | undefined
  | DeclarativeNode
  | DeclarativeChild[]

export type ScreenState = 'loading' | 'empty' | 'error' | 'permissionDenied' | 'offline' | 'unavailable'

export type RouteDeclaration = {
  path: string
  screenId: string
  presentation: 'push' | 'sheet'
}

export type FrontendConfig = {
  mode: 'declarative'
  entry: string
  hostRuntime: unknown
  routes: RouteDeclaration[]
  screens: Record<string, unknown>
  actions: unknown
  navigation: unknown
  settings: unknown
  capabilities: unknown
  platformRequirements: unknown
  accessibility: unknown
}

export type FrontendDefinition = {kind: 'frontend'} & FrontendConfig

export declare function defineFrontend(config: FrontendConfig): FrontendDefinition

export declare function route(
  path: string,
  screenId: string,
  options?: {presentation?: 'push' | 'sheet'},
): RouteDeclaration

export type ComponentProps = Record<string, unknown> & {
  children?: DeclarativeChild | DeclarativeChild[]
}

export type ButtonProps = {
  title?: string
  onPress?: (() => void) | undefined
}

export type FieldProps = {
  label?: string
  value?: string
  onChange?: ((value: string) => void) | undefined
  placeholder?: string
}

export declare function Stack(props: ComponentProps): DeclarativeNode
export declare function Row(props: ComponentProps): DeclarativeNode
export declare function Section(props: ComponentProps): DeclarativeNode
export declare function Text(props: ComponentProps): DeclarativeNode
export declare function Button(props: ButtonProps): DeclarativeNode
export declare function List(props: ComponentProps): DeclarativeNode
export declare function Detail(props: ComponentProps): DeclarativeNode
export declare function Form(props: ComponentProps): DeclarativeNode
export declare function Field(props: FieldProps): DeclarativeNode
export declare function SearchBar(props: ComponentProps): DeclarativeNode
export declare function Tabs(props: ComponentProps): DeclarativeNode
export declare function Menu(props: ComponentProps): DeclarativeNode
export declare function EmptyState(props: ComponentProps): DeclarativeNode
export declare function ErrorState(props: ComponentProps): DeclarativeNode
export declare function LoadingState(props: ComponentProps): DeclarativeNode

export declare function jsx(type: unknown, props: Record<string, unknown>, key?: unknown): DeclarativeNode
export declare function jsxs(type: unknown, props: Record<string, unknown>, key?: unknown): DeclarativeNode
export declare const Fragment: string

declare global {
  namespace JSX {
    interface Element extends DeclarativeNode {}
    interface IntrinsicAttributes {
      key?: string | number
    }
    interface IntrinsicElements {
      [elem: string]: ComponentProps
    }
  }
}
