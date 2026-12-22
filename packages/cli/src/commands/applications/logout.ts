import { clApplication, clColor, clToken } from '@commercelayer/cli-core'
import Command, { cliux, Flags } from '../../base'
import { isTokenRevocable } from '../../common'
import clicfg, { ConfigParams, configFileExists, currentApplication, deleteConfigFile, deleteTokenFile, readConfigFile, readTokenFile, tokenFileExists } from '../../config'


export default class ApplicationsLogout extends Command {

  static description = 'remove an application from CLI local configuration'

  static aliases = ['app:logout', 'app:remove', 'applications:remove', 'logout']

  static flags = {
    revoke: Flags.boolean({
      char: 'r',
      description: 'revoke current access token'
    }),
    force: Flags.boolean({
      char: 'F',
      description: 'force application removal without user confirmation',
      hidden: true
    })
  }


  async run(): Promise<any> {

    const { flags } = await this.parse(ApplicationsLogout)

    const app = this.appFilterEnabled(flags) ? await this.findApplication(flags) : currentApplication()

    if (app && configFileExists(this.config, app)) {

      this.log()
      const ok = flags.force || await cliux.ux.confirm(`>> Do you really want to remove application ${clColor.api.application(app.name)} of ${clColor.api.organization(app.organization)} from CLI configuration? ${clColor.dim('[Yy/Nn]')}`)

      if (ok) {

        if (tokenFileExists(this.config, app)) {

          // Revoke current access token
          if (flags.revoke) {
            const configData = readConfigFile(this.config, app)
            const tokenData = readTokenFile(this.config, app)
            if (isTokenRevocable(configData, tokenData.accessToken)) {
              await clToken.revokeAccessToken(configData, tokenData.accessToken)
              this.log('\nCurrent access token has been revoked')
            } else this.log(`\n${clColor.italic('The access token of a sales channel without a customer cannot be revoked: it expires on its own')}`)
          }

          deleteTokenFile(this.config, app)
          if (clApplication.appKeyMatch(app, currentApplication())) clicfg.delete(ConfigParams.currentApplication)

        }

        deleteConfigFile(this.config, app)

        this.log(`\n${clColor.msg.success('Successfully')} removed application ${clColor.api.application(app.name)}`)

      }

      this.log()

    } else this.error('Unable to find application to logout', {
      suggestions: [`Execute command ${clColor.cli.command(`${this.config.bin} applications`)} to get a list of all the available active applications`],
    })

  }

}
