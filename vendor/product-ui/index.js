/**
 * LOCAL STAND-IN runtime for @modula/product-ui.
 *
 * The real product-ui is a compiler + runtime: it takes the declarative
 * frontend source and emits one deterministic artifact that ModuleHost
 * renders. This stand-in does the smallest honest thing instead: it
 * constructs the same declarations as plain data, so the module's
 * registries, tests and build script can run locally without the compiler.
 *
 * It does NOT compile, enforce the bounded language, or render. Replace
 * it with the real @modula/product-ui at packaging; never ship this file.
 */

export function defineFrontend(config) {
  return {kind: 'frontend', ...config}
}

export function route(path, screenId, options) {
  return {path, screenId, presentation: options?.presentation ?? 'push'}
}

function node(type, props, children) {
  return {type, props: props ?? {}, children: children ?? []}
}

export function Stack(props, ...children) {
  return node('Stack', props, children)
}
export function Row(props, ...children) {
  return node('Row', props, children)
}
export function Section(props, ...children) {
  return node('Section', props, children)
}
export function Text(props, ...children) {
  return node('Text', props, children)
}
export function Button(props, ...children) {
  return node('Button', props, children)
}
export function List(props, ...children) {
  return node('List', props, children)
}
export function Detail(props, ...children) {
  return node('Detail', props, children)
}
export function Form(props, ...children) {
  return node('Form', props, children)
}
export function Field(props, ...children) {
  return node('Field', props, children)
}
export function SearchBar(props, ...children) {
  return node('SearchBar', props, children)
}
export function Tabs(props, ...children) {
  return node('Tabs', props, children)
}
export function Menu(props, ...children) {
  return node('Menu', props, children)
}
export function EmptyState(props, ...children) {
  return node('EmptyState', props, children)
}
export function ErrorState(props, ...children) {
  return node('ErrorState', props, children)
}
export function LoadingState(props, ...children) {
  return node('LoadingState', props, children)
}

/** Minimal JSX runtime so `jsx: react-jsx` output is importable locally. */
export function jsx(type, props, key) {
  if (typeof type === 'function') return type(props ?? {}, ...(props?.children ? [props.children].flat() : []))
  const {children, ...rest} = props ?? {}
  return node(typeof type === 'string' ? type : 'Component', rest, children === undefined ? [] : [children].flat())
}

export function jsxs(type, props, key) {
  return jsx(type, props, key)
}

export const Fragment = 'Fragment'
