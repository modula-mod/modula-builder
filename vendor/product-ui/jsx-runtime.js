/**
 * LOCAL STAND-IN jsx-runtime for @modula/product-ui.
 * Re-exports the JSX runtime from the stand-in's main module. Replace
 * with the real @modula/product-ui at packaging; never ship this file.
 */
export {jsx, jsxs, Fragment} from './index.js'
