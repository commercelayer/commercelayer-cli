import { clColor, clCommand, clToken } from '@commercelayer/cli-core'
import type { Hook } from '@oclif/core'



/**
 * The kinds of application enabled in each plugin, by the first part of the id
 * of its commands. The plugins that are not here are not checked: links,
 * metrics (it has its own check) and triggers (its ids start with the resource).
 */
const applicationsCheck: Record<string, string[] | undefined> = {
  resources: ['integration', 'sales_channel'],
  seeder: ['integration'],
  imports: ['integration'],
  webhooks: ['integration'],
  orders: ['integration', 'sales_channel'],
  checkout: ['sales_channel'],
  token: ['integration'],
  microstore: ['sales_channel'],
  exports: ['integration'],
  cleanups: ['integration'],
  tags: ['integration', 'sales_channel'],
  provisioning: ['user']
}



const hook: Hook<'prerun'> = async function (opts) {

  // Only for test purpouses to avoid an error of undefined object
  if (!opts.Command || !opts.argv) return

  const accessToken = clCommand.findLongStringFlag(opts.argv, 'accessToken')

  if (accessToken) {

    const tokenInfo = clToken.decodeAccessToken(accessToken.value)

    const appKind = tokenInfo.application.kind
    const plugin = opts.Command.id.split(':')[0]
    const enabledApps = applicationsCheck[plugin]

    if ((tokenInfo.scope === 'provisioning-api') && (plugin !== 'provisioning'))
      this.error(`${clColor.yellowBright('Provisioning')} applications can be used only to run ${clColor.cli.plugin('provisioning')} plugin commands`)

    if (enabledApps && !enabledApps.includes(appKind))
      this.error(`Wrong application kind: ${clColor.msg.error(appKind)}. Only these kinds of applications are enabled to use the ${clColor.cli.plugin(plugin)} plugin: ${enabledApps.map(a => clColor.yellowBright(a)).join(', ')}`)

  }

}



export default hook
