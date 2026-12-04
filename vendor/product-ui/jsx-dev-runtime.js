/**
 * LOCAL STAND-IN jsx-dev-runtime for @modula/product-ui (vitest/vite dev transform).
 * Delegates to the stand-in jsx runtime. Replace with the real
 * @modula/product-ui at packaging; never ship this file.
 */
import {Fragment, jsx} from './index.js'

export function jsxDEV(type, props, key) {
  return jsx(type, props, key)
}

export {Fragment}
