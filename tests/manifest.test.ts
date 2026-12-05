/**
 * Manifest tests — the canonical manifest, the authoring manifest and the
 * product manifest agree, and the manifest follows the current schema.
 * (The full ported-registry validation lives in
 * scripts/validate-manifest.mjs; these tests assert the properties the
 * module itself depends on.)
 */
import {readFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {describe, expect, it} from 'vitest'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(join(ROOT, 'module.manifest.json'), 'utf8'))
const authoring = JSON.parse(readFileSync(join(ROOT, 'modula.module.json'), 'utf8'))
const product = JSON.parse(readFileSync(join(ROOT, 'modula.product.json'), 'utf8'))

describe('Builder module manifest', () => {
  it('is the Builder module, v2 / Standard 2.1.0', () => {
    expect(manifest.moduleId).toBe('digital.modula.builder')
    expect(manifest.version).toBe('1.0.0')
    expect(manifest.manifestVersion).toBe(2)
    expect(manifest.standardVersion).toBe('2.1.0')
  })

  it('has sectionVersions covering exactly the 45 Standard 2.0 sections', () => {
    expect(Object.keys(manifest.sectionVersions)).toHaveLength(45)
    expect(Object.values(manifest.sectionVersions).every((version) => version === '2.1.0')).toBe(true)
  })

  it('declares 10 routes, 9 functions, 1 settings contribution and 1 widget', () => {
    expect(manifest.contributions.routes).toHaveLength(10)
    expect(manifest.contributions.functions).toHaveLength(9)
    expect(manifest.contributions.settings).toHaveLength(1)
    expect(manifest.contributions.widgets).toHaveLength(1)
  })

  it('has every contribution id under the module id, unique', () => {
    const ids: string[] = []
    for (const group of ['routes', 'functions', 'settings', 'widgets']) {
      for (const item of manifest.contributions[group]) ids.push(item.id)
    }
    expect(ids.every((id) => id.startsWith('digital.modula.builder.'))).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has every route under /module/digital.modula.builder', () => {
    for (const route of manifest.contributions.routes) {
      expect(route.path.startsWith('/module/digital.modula.builder')).toBe(true)
    }
  })

  it('has the review-approve function whose input requires the security attestation', () => {
    const approve = authoring.contributions.functions.find((fn: {functionId: string}) => fn.functionId === 'review-approve')
    expect(approve).toBeDefined()
    expect(approve.inputSchema.required).toContain('securityReviewed')
    expect(approve.inputSchema.properties.securityReviewed.type).toBe('boolean')
  })

  it('has the authoring manifest functions matching the canonical manifest', () => {
    const canonical = new Set(manifest.contributions.functions.map((fn: {id: string}) => fn.id))
    const authored = new Set(authoring.contributions.functions.map((fn: {id: string}) => fn.id))
    expect([...canonical].sort()).toEqual([...authored].sort())
  })

  it('has the product manifest agreeing on id, version and description', () => {
    expect(product.identity.id).toBe(manifest.moduleId)
    expect(product.identity.version).toBe(manifest.version)
    expect(product.identity.description).toBe(manifest.description)
  })

  it('has the description covering every contribution type and the security review', () => {
    expect(manifest.description).toContain('games')
    expect(manifest.description).toContain('plugins')
    expect(manifest.description).toContain('extensions')
    expect(manifest.description).toContain('panels')
    expect(manifest.description).toContain('security review')
  })

  it('has settings defaults for the type filter and the draft record', () => {
    expect(manifest.extensions.settingsDefaults.reviewQueueTypeFilter).toBe('all')
    expect(manifest.extensions.settingsDefaults.myDraftIds).toEqual([])
    expect(manifest.extensions.settingsDefaults.myDraftMeta).toEqual({})
  })

  it('has the lifecycle declarative and the extension product for a module', () => {
    expect(manifest.lifecycle.executionMode).toBe('declarative')
    expect(manifest.extensionProduct.kind).toBe('module')
    expect(manifest.extensionProduct.targets).toEqual([])
    expect(manifest.extensionProduct.contributions).toEqual([])
    expect(manifest.extensionProduct.retention.metadataNamespace).toBe('digital.modula.builder')
  })
})
