/**
 * Schema download and snapshots.
 *
 * `generate` downloads the schema, reduces it with the plugin's `extract`
 * and writes the snapshot; `generate-local` only reads the snapshot. The
 * code is always generated from the snapshot, so both produce the same
 * output from the same data, and CI can regenerate offline to check drift.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import type { Schema } from './config'

export type Snapshot<T = unknown> = {
  /** Where and which schema version the data was extracted from */
  source: {
    url: string
    version: string
    /** The API versions the public resources describe, the latest one last */
    apiVersions?: string[]
  }
  data: T
}

export const openApiUrl = (domain: string, apiVersion?: string): string => {
  const suffix = apiVersion ? `_${apiVersion.replace(/\./g, '-')}` : ''
  return `https://data.${domain}/schemas/openapi${suffix}.json`
}

export const publicResourcesUrl = (domain: string): string => `https://core.${domain}/api/public/resources`

/** The URL of the schema of a plugin. The public resources have no versions to choose from */
export const schemaUrl = (schema: Schema, domain: string, apiVersion?: string): string => {
  if (schema.kind === 'openapi') return openApiUrl(domain, apiVersion)
  if (apiVersion) console.log(`>> --api-version ${apiVersion} ignored: the public resources are always the latest`)
  return publicResourcesUrl(domain)
}

export const downloadSchema = async (url: string): Promise<any> => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Unable to download ${url}: ${response.status} ${response.statusText}`)
  return response.json()
}

/** The API versions of the public resources, the latest one last */
const publicApiVersions = (publicResources: any): string[] =>
  [...new Set<string>(publicResources.data.flatMap((r: any) => r.attributes.versions ?? []))].sort()

export const writeSnapshot = (schema: Schema, url: string, document: any): Snapshot => {
  const snapshot: Snapshot = { source: { url, version: document.info?.version ?? document.meta?.version ?? 'unknown', ...(schema.kind === 'public-resources' ? { apiVersions: publicApiVersions(document) } : {}) }, data: schema.extract(document) }
  writeFileSync(schema.snapshot, `${JSON.stringify(snapshot, null, 2)}\n`, { encoding: 'utf-8' })
  return snapshot
}

export const readSnapshot = (schema: Schema): Snapshot => JSON.parse(readFileSync(schema.snapshot, { encoding: 'utf-8' }))

/** The attribute types a trigger command can send: a boolean trigger is sent as true, the others need a value */
const TRIGGER_TYPES = ['boolean', 'string', 'integer'] as const
export type TriggerType = (typeof TRIGGER_TYPES)[number]
export type Trigger = {
  action: string
  trigger: string
  type: TriggerType
  description: string
  /** Only for a trigger the latest API version doesn't have: the version that removed it, and the ones that have it */
  deprecated?: { since: string; versions: string[] }
}

/**
 * Trigger attributes (`_action`) that an update of each resource accepts,
 * keyed by resource name, in schema order. Resources without triggers are
 * left out, and so are the triggers whose value can't be passed on a command
 * line (e.g. an object): they are logged.
 *
 * A trigger is deprecated when its own `versions` lack the latest one. The
 * resources of the previous versions (e.g. captures) are not: the latest
 * version still serves them, triggers included.
 */
export const extractTriggers = (publicResources: any): Record<string, Trigger[]> => {
  const apiVersions = publicApiVersions(publicResources)
  const resources: Record<string, Trigger[]> = {}
  for (const { id, attributes } of publicResources.data) {
    if (!attributes.actions.includes('update')) continue
    const triggers: Trigger[] = []
    for (const [attribute, field] of Object.entries<any>(attributes.fields)) {
      if (!attribute.startsWith('_') || !field.updatable) continue
      if (!TRIGGER_TYPES.includes(field.type)) {
        console.log(`>> Skipped ${id}.${attribute}: a trigger of type ${field.type} has no command`)
        continue
      }
      const trigger: Trigger = { action: attribute.substring(1), trigger: attribute, type: field.type, description: field.desc }
      const versions: string[] = [...(field.versions ?? apiVersions)].sort()
      const since = apiVersions.find((v) => v > versions[versions.length - 1])
      if (since) trigger.deprecated = { since, versions }
      triggers.push(trigger)
    }
    if (triggers.length > 0) resources[id] = triggers
  }
  return resources
}
