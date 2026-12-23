import { CLCommand, clColor, clFilter, type KeyValRel, type KeyValString } from '@commercelayer/cli-core'
import * as cliux from '@commercelayer/cli-ux'
import type { ApiVersion } from '@commercelayer/sdk'
import commercelayer, { type CommerceLayerClient, CommerceLayerStatic } from '@commercelayer/sdk'
import type { Interfaces } from '@oclif/core'
import { Args, Flags } from '@oclif/core'

type CommandError = Interfaces.CommandError


export default abstract class extends CLCommand {

  // oclif collects the static properties of a command up to the first class
  // without any (cacheCommand): without its own, the manifest would miss them
  static baseFlags = {
    ...CLCommand.baseFlags
  }


  // -- CUSTOM METHODS -- //


  protected includeFlag(flag: string[] | undefined, relationships?: KeyValRel, force?: boolean): string[] {

    const values: string[] = []

    if (flag) {
      const flagValues = flag.map(f => f.split(',').map(t => t.trim()))
      flagValues.forEach(a => { values.push(...a) })
      if (values.some(f => f.split('.').length > 3) && !force) this.error('Can be only included resources within the 3rd level of depth')
    }

    if (relationships) {
      Object.keys(relationships).forEach(r => {
        if (!values.includes(r)) values.push(r)
      })
    }

    return values

  }


  protected whereFlag(flag: string[] | undefined): KeyValString {
    return clFilter.parseAll(flag)
  }


  protected commercelayerInit(flags: any): CommerceLayerClient {
    return commercelayer(this.clientOptions<ApiVersion>(flags))
  }


  protected cleanupStatus(status?: string): string {
    if (!status) return ''
    switch (status.toLowerCase()) {
      case 'completed': return clColor.msg.success(status)
      case 'interrupted': return clColor.msg.error(status)
      // case 'pending':
      // case 'in_progress':
      default: return status
    }
  }


  protected handleError(error: CommandError, flags?: any, id?: string): void {
    if (CommerceLayerStatic.isApiError(error)) this.handleApiError(error, { resource: 'cleanup', id, flags })
    else throw error
  }

}


export { Args, cliux, Flags }
