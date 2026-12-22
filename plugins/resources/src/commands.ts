import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { clColor, clOutput, type KeyValArray, type KeyValSort } from '@commercelayer/cli-core'
import type { QueryParams, QueryParamsList } from '@commercelayer/sdk'
import type { Config } from '@oclif/core'


const COMMANDS_DIR = 'commands'


type ResourceOperation = 'retrieve' | 'list' | 'create' | 'update' | 'delete' | 'relationship'

type CommandParams = {
  alias: string
  command: string
  resource: string
  id?: string
  operation: ResourceOperation
  argv: string[]
  params: QueryParams
  saved_at: string
}


export type { CommandParams, ResourceOperation }


const checkAlias = (alias: string): boolean => {

  const match = alias.match(/^[a-z0-9_-]*$/)
  if ((match === null) || (match.length > 1)) throw new Error(`Invalid alias: ${clColor.msg.error(alias)}. Accepted characters are ${clColor.cli.value('[a-z0-9_-]')}`)

  const ml = 15
  const al = match[0]
  if (al.length > ml) throw new Error(`Alias must have a max length of ${clColor.yellowBright(String(ml))} characters`)

  return true

}

const commandFileName = (resource: string, alias: string, operation: ResourceOperation): string => {
  return `${resource}.${operation}.${alias}.json`
}

const commandSaveDir = (config: Config): string => {
  return join(config.configDir, COMMANDS_DIR)
}


const readCommandArgs = (config: Config, resource?: string, operation?: ResourceOperation): CommandParams[] => {
  const saveDir = commandSaveDir(config)
  if (!existsSync(saveDir)) return []
  const cmdParams = readdirSync(saveDir)
    .filter(f => f.endsWith('.json'))
    .filter(f => (!resource || f.startsWith(resource)))
    .filter(f => (!operation || f.includes(`.${operation}.`)))
    .map(f => {
      const json = readFileSync(join(saveDir, f), { encoding: 'utf-8' })
      return JSON.parse(json)
    })
  return cmdParams
}


const saveCommandData = (alias: string, config: Config, params: CommandParams): void => {

  checkAlias(alias)

  const saveDir = commandSaveDir(config)
  const fileName = commandFileName(params.resource, alias, params.operation)

  if (!existsSync(saveDir)) mkdirSync(saveDir, { recursive: true })

  writeFileSync(join(saveDir, fileName), clOutput.printJSON(params))

}


const loadCommandData = (alias: string, config: Config, resource: string, operation: ResourceOperation): CommandParams | undefined => {

  const saveDir = commandSaveDir(config)
  const fileName = commandFileName(resource, alias, operation)

  try {
    const cmdData = readFileSync(join(saveDir, fileName), { encoding: 'utf-8' })
    return cmdData ? JSON.parse(cmdData) : undefined
  } catch (_error) {
    return undefined
  }

}


const aliasExists = (alias: string, config: Config, resource: string, operation: ResourceOperation): boolean => {
  const saveDir = commandSaveDir(config)
  const fileName = commandFileName(resource, alias, operation)
  return existsSync(join(saveDir, fileName))
}


const deleteArgsFile = (alias: string, config: Config, resource: string, operation: ResourceOperation): void => {
  const saveDir = commandSaveDir(config)
  const fileName = commandFileName(resource, alias, operation)
  unlinkSync(join(saveDir, fileName))
}



export { aliasExists, checkAlias, deleteArgsFile, loadCommandData, readCommandArgs, saveCommandData }



/**
 * Adds the saved arguments to those of the command. Includes and fields are
 * joined; a filter, sort or page of the command replaces the saved one
 */
export const mergeCommandParams = (params: QueryParams, saved: QueryParams): void => {

  const include = [...new Set([...(saved.include || []), ...(params.include || [])])]

  const fields: KeyValArray = {}
  for (const source of [saved.fields, params.fields]) {
    for (const [type, names] of Object.entries((source || {}) as KeyValArray)) fields[type] = [...new Set([...(fields[type] || []), ...names])]
  }

  const sl = saved as QueryParamsList
  const pl = params as QueryParamsList

  // The sort fields of the command come first: the first one is the main order
  const sort: KeyValSort = { ...(pl.sort as KeyValSort) }
  for (const [field, direction] of Object.entries((sl.sort || {}) as KeyValSort)) sort[field] ??= direction

  const filters = { ...sl.filters, ...pl.filters }

  const pageSize = pl.pageSize || sl.pageSize

  const pageNumber = pl.pageNumber || sl.pageNumber

  Object.assign(params, {
    include,
    fields,
    filters,
    sort,
    pageNumber,
    pageSize,
  })

  // Remove empty params
  Object.entries(params).forEach(([p, v]) => {
    if (v && (typeof v === 'object') && (Object.keys(v as object).length === 0)) params[p as keyof QueryParams] = undefined
  })

}
