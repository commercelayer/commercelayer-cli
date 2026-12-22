import { type AppInfo, type AppKey, clApplication, clColor, clCommand, clToken } from '@commercelayer/cli-core'
import * as cliux from '@commercelayer/cli-ux'
import type { Hook} from '@oclif/core'
import { newAccessToken } from '../../commands/applications/token'
import { isTokenRevocable } from '../../common'
import { ConfigParams, configFileExists, configParam, readConfigFile, readTokenFile, tokenFileExists } from '../../config'



const excludedTopics: string[] = ['applications', 'config', 'plugins', 'util', 'autocomplete', 'token', 'cli']
const exludedCommands: string[] = [
	'plugins',
	'imports:types',
	'exports:types',
	'resources',
	'resources:doc',
	'resources:filters',
	'seeder:check',
	'webhooks:topics',
	'autocomplete',
	'applications',
	'cleanups:types',
	'links:resources'
]


const isCommandExcluded = (cmd: string): boolean => {
	if (exludedCommands.includes(cmd)) return true
	const comPos = cmd.indexOf(':')
	return (comPos >= 0) && excludedTopics.includes(cmd.substring(0, comPos))
}



// eslint-disable-next-line complexity
const hook: Hook<'prerun'> = async function (opts) {

	// Only for test purpouses to avoid an error of undefined object
	if (!opts.Command || !opts.argv) return

	// Check excluded topics and commands
	if (isCommandExcluded(opts.Command.id)) return
	
	const keyFlag = clCommand.findLongStringFlag(opts.argv, 'appkey')

	const app: AppKey = {
		key: keyFlag?.value || '',
		mode: 'test', // execMode(flags.live),
	}

	let configData: AppInfo | undefined

	// No appkey passed io command line, looking for saved current application
	if (!clApplication.appKeyValid(app)) {
		const current = configParam(ConfigParams.currentApplication)
		if (current !== undefined) Object.assign(app, current)
		if (!clApplication.appKeyValid(app)) return
	}

	// Check if config file exists and load application data
	if (configFileExists(this.config, app)) configData = readConfigFile(this.config, app)
	else this.error('Unable to find configuration file for application')

	if (!configData) return

	// If present remove application key flag option (needed only to load application info)
	if (keyFlag) opts.argv.splice(keyFlag.index, keyFlag.single? 1 : 2)

	// If config file exists check application type
	const typeCheck = configParam(ConfigParams.applicationTypeCheck)
	if (typeCheck) {
		if (!typeCheck.includes(configData.kind))
			this.error(`The application (${clColor.api.application(configData.key)}) has an invalid type: ${clColor.msg.error(configData.kind)}, while the only accepted type are ${clColor.api.kind(typeCheck.join(','))}\nPlease use a correct one or access the online organization's dashboard and create a new valid application`)
	}


	// Check command flags
	const _flags = clCommand.allFlags(opts.Command)

	// Whether the user has passed a flag, in any form: --name value, --name=value, -c value, -cvalue
	const passed = (name: string): boolean => {
		const char = _flags[name]?.char
		return opts.argv.some(arg => (arg === `--${name}`) || arg.startsWith(`--${name}=`) || (char && arg.startsWith(`-${char}`)))
	}

	// Add to command line args application info read from config file, unless passed by the user.
	// At the end: in the middle they would split the values of a flag that accepts many (-n one two)
	const addFlag = (name: string, value?: string): void => {
		if (_flags[name] && value && !passed(name)) opts.argv.push(`--${name}=${value}`)
	}

	addFlag('organization', configData.slug)
	addFlag('domain', configData.domain)
	addFlag('api-version', configData.apiVersion)

	// If command requires clientId and clientSecret (or scope) add them to the command line arguments
	addFlag('clientId', configData.clientId)
	addFlag('clientSecret', configData.clientSecret)

	if (_flags.scope && !passed('scope')) opts.argv.push(...clApplication.arrayScope(configData.scope).map(s => `--scope=${s}`))


	if (_flags.accessToken && !passed('accessToken')) { // accessToken not passed in comman line but required by the command

		let tokenData = null
		let refresh = false

		if (tokenFileExists(opts.config, app)) {
			tokenData = readTokenFile(opts.config, app)
			if (clToken.isAccessTokenExpiring(tokenData)) {
				cliux.action.start('Refreshing access token ...')
				refresh = true
				// If not overridden by saved current application, load configuration data
				if (!configData) configData = readConfigFile(this.config, app)
				// A guest token of a sales channel cannot be revoked: it expires on its own
				if (isTokenRevocable(configData, tokenData.accessToken)) await clToken.revokeAccessToken(configData, tokenData.accessToken).catch(err => {
					this.log(`Error revoking old access token: ${err.message}`)
				})	// no matter if token revoke fails
				tokenData = null
			}
		}

		if (tokenData === null) {
			const token = await newAccessToken(this.config, app, true).catch(() => {
				if (refresh) cliux.action.stop(clColor.msg.error('Error'))
			})
			if (token) tokenData = token
			if (refresh) cliux.action.stop()
		}

		if (!tokenData?.accessToken) this.error('Unable to refresh application access token')

		opts.argv.push('--accessToken=' + String(tokenData?.accessToken))

	}

}

export default hook
