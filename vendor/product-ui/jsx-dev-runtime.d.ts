/**
 * LOCAL STAND-IN jsx-dev-runtime types for @modula/product-ui.
 * Replace with the real @modula/product-ui at packaging; never ship this file.
 */
import type {DeclarativeNode} from './index.js'

export declare function jsxDEV(
  type: unknown,
  props: Record<string, unknown>,
  key?: unknown,
  isStaticChildren?: boolean,
  __source?: unknown,
  __self?: unknown,
): DeclarativeNode
export declare const Fragment: string

declare global {
  namespace JSX {
    interface Element extends DeclarativeNode {}
    interface IntrinsicAttributes {
      key?: string | number
    }
    interface IntrinsicElements {
      [elem: string]: Record<string, unknown> & {children?: DeclarativeNode | DeclarativeNode[] | string | number | boolean | null | undefined}
    }
  }
}
