import { Args, BaseQueryCommand } from '../../base'
import GetCommand from './get'
import ListCommand from './list'
import RelationshipCommand from './relationship'
import RetrieveCommand from './retrieve'


export default class ResourcesFetch extends BaseQueryCommand {

  static description = 'retrieve a resource or list a set of resources'

  static aliases = ['fetch', 'res:fetch', 'rf']

  static examples = [
    '$ commercelayer resources:fetch customers',
    '$ commercelayer res:fetch customers',
    '$ clayer res:fetch customers/<customerId>',
    '$ cl fetch customers/<customerId>/<customerRelationship>',
    '$ cl fetch customers/{customerId}/orders aBcdEkYWx'
  ]

  static strict = false

  static flags = {
    ...RetrieveCommand.flags,
    ...ListCommand.flags
  }

  static args = {
    ...BaseQueryCommand.args,
    path: Args.string({ name: 'path', description: 'path (or URL) of the resource(s) to fetch', required: true }),
    id: Args.string({ name: 'id', description: 'resource id', required: false })
  }


  async run(): Promise<any> {

    const { args } = await this.parse(ResourcesFetch)

    const path = this.fixPath(args.path, args)
    const id = args.id

    // The commands below read the arguments again: give them the cleaned path
    const argv = [...this.argv]
    const pathIdx = argv.indexOf(args.path)
    // The id has replaced the placeholder, or is not needed by a relationship
    const pathNodes = path.split('/')
    const idx = id ? argv.indexOf(id, pathIdx + 1) : -1
    if ((idx > -1) && ((pathNodes.length > 2) || args.path.includes('{'))) argv.splice(idx, 1)

    // If no relationship is defined then run retrieve/list command
    if (pathNodes.length < 3) {
      argv.splice(pathIdx, 1, path)
      return await GetCommand.run(argv, this.config)
    }

    argv.splice(pathIdx, 1, ...pathNodes)
    return await RelationshipCommand.run(argv, this.config)

  }


  private fixPath(path: string, args: any, _flags?: any): string {

    // Remove base URL
    if (path.startsWith('http')) path = path.substring(path.indexOf('/api/') + 4)
    // Remove the API version (/2026-05/customers)
    path = path.replace(/^\/?\d{4}-\d{2}\//, '')
    // Remove 'relationships' sub-path (usually part of 'self' link)
    if (path.includes('/relationships/')) path = path.replace('/relationships', '')
    // Remove leading slash
    if (path.startsWith('/')) path = path.substring(1)
    // Replace {resourceId} placeholder with actual resource id
    if (args.id) path = path.replace(/\{.*\}/g, args.id as string)

    return path

  }

}
