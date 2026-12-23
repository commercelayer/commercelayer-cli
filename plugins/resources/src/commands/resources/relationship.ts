import { clApi, clColor, clOutput, clText } from '@commercelayer/cli-core'
import type { CommerceLayerClient, QueryPageSize, QueryParamsList } from '@commercelayer/sdk'
import Command, { Args, cliux, FLAG_LOAD_PARAMS, FLAG_SAVE_PARAMS } from '../../base'
import { mergeCommandParams } from '../../commands'
import { addRequestReader, isRequestInterrupted } from '../../lang'
import ResourcesList from './list'


const OPERATION = 'relationship'


export default class ResourcesRelationship extends Command {

  static description = 'fetch a resource relationship'

  static aliases = [OPERATION, 'resources:rel', 'res:rel', 'res:relationship', 'relationship']

  static hidden = true

  static examples = [
    '$ commercelayer resources:relationship customers <customerId> customer_group',
    '$ clayer res:relationship customers <customerId> orders',
    '$ cl res:rel customers <customerId> orders -w status_eq=pending',
    '$ cl relationship customers <customerId> <customerRelationship>'
  ]

  static flags = {
    ...ResourcesList.flags
  }

  static args = {
    ...Command.args,
    id: Args.string({ name: 'id', description: 'id of the resource to retrieve', required: true }),
    relationship: Args.string({ name: 'relationship', description: 'name of the relationship field', required: true })
  }


  async run(): Promise<any> {

    const { args, flags } = await this.parse(ResourcesRelationship)

    const { res: resName, id } = this.checkResourceId(args.resource, args.id)
    const resource = this.checkResource(resName, { singular: true })

    const relationship = args.relationship
    const multiRel = this.isRelationship1N(relationship)
    const showHeaders = flags.headers || flags['headers-only']


    const cl = this.initCommerceLayer(flags)

    const resSdk: any = cl[resource.api as keyof CommerceLayerClient]
    this.checkRelationship(resSdk, relationship)

    // Load saved args
    const loadParams = flags[FLAG_LOAD_PARAMS]
    const saveCmd = flags[FLAG_SAVE_PARAMS]
    if (saveCmd) this.checkAlias(saveCmd, resource.api, OPERATION, this.config)


    // Include flags
    const include: string[] = this.includeFlag(flags.include, undefined, flags['force-include'])
    // Fields flags
    const fields = this.fieldsFlag(flags.fields, resource.api)
    // Where flags
    const wheres = this.whereFlag(flags.where)
    // Sort flags
    const sort = this.sortFlag(flags.sort)

    const page = flags.page
    const perPage = flags.pageSize

    const rawReader = flags.raw ? cl.addRawResponseReader({ headers: showHeaders }) : undefined
    const reqReader = flags.doc ? addRequestReader(cl) : undefined

    const params: QueryParamsList = {}

    try {

      if (include && (include.length > 0)) params.include = include
      if (fields && (Object.keys(fields).length > 0)) params.fields = fields
      if (wheres && (Object.keys(wheres).length > 0)) params.filters = wheres
      if (sort && (Object.keys(sort).length > 0)) params.sort = sort
      if (perPage && (perPage > 0)) params.pageSize = perPage as QueryPageSize
      if (page && (page > 0)) params.pageNumber = page


      // Load saved command arguments
      if (loadParams) {
        const savedParams = this.loadParams(loadParams, resource.api, OPERATION)
        if (savedParams) mergeCommandParams(params, savedParams)
      }


      if (!flags.doc && multiRel) cliux.action.start(`Fetching ${resource.api.replace(/_/g, ' ')}.${relationship} for id ${id}`)

      const res = await resSdk[relationship](id, params)
      if (multiRel) cliux.action.stop()

      const out = (flags.raw && rawReader) ? rawReader.rawResponse : (multiRel ? [...res] : res)

      if (out && flags.extract) {
        const ext = this.extractFlag(flags.extract)
        if (Array.isArray(out)) out.forEach(o => { this.extractObjectFields(ext, o) })
        else this.extractObjectFields(ext, out)
      }

      if (!out || (out.length === 0)) this.log(clColor.italic(`\nRelationship ${clColor.api.resource(`${resName}.${relationship}`)} is empty\n`))
      else {
        this.printHeaders(rawReader?.headers, flags)
        this.printOutput(out, flags)
        if (multiRel && !flags['headers-only']) this.log(`\nRecords: ${clColor.blueBright(out.length)} of ${clOutput.formatCount(res.meta.recordCount, clApi.isRecordCountEstimated(res.meta))} | Page: ${clColor.blueBright(String(flags.page || 1))} of ${clOutput.formatCount(res.meta.pageCount, clApi.isRecordCountEstimated(res.meta))}\n`)
        if (flags.save || flags['save-path']) await this.saveOutput(out, flags)
      }


      // Save command arguments
      if (saveCmd) this.saveParams(saveCmd, { type: resource.type, id }, OPERATION, params)


      return out

    } catch (error) {
      if (isRequestInterrupted(error) && reqReader) {
        await this.showLiveDocumentation(reqReader.request, params, flags)
        cl.removeInterceptor('request', reqReader.id)
      } else this.printError(error, flags, args)
    }

  }


  private checkRelationship(sdk: any, name: string): boolean {
    if (!sdk[name]) this.error(`Relationship not available for resource ${clColor.api.resource(sdk.type())}: ${clColor.msg.error(name)}`)
    return true
  }

  private isRelationship1N(name: string): boolean {
    return (name === clText.pluralize(name))
  }

}
