import { type AppAuth, type AppInfo, clColor, clOutput, clToken } from '@commercelayer/cli-core'
import inquirer from 'inquirer'


const printScope = (scope: string | string[] | undefined): string => {
	if (scope) {
		if (Array.isArray(scope)) {
			if (scope.length === 0) return ''
			return scope[0] + ((scope.length > 1) ? ` ${clColor.italic.dim('+' + String(scope.length - 1))}` : '')
		}
		return scope
	}
	return ''
}


const promptApplication = async (apps: AppInfo[], fields?: string[]): Promise<any> => {

	const appMaxLength = clOutput.maxLength(apps, 'name') + 2
	const details = fields || ['organization', 'kind', 'mode', 'alias'/*, 'api' */]

	const answers = await inquirer.prompt([{
		type: 'select',
		name: 'application',
		message: 'Select an application to switch to:',
		choices: apps.map(a => {
			return { name: `${a.name.padEnd(appMaxLength, ' ')} [ ${details.map(d => {
				return String(a[d as keyof AppInfo]).padEnd(clOutput.maxLength(apps, d))
			}).join(' | ')} ]${(a.scope && a.scope.length > 0) ? ` (${printScope(a.scope)})` : ''}`, value: a }
		}),
		loop: false,
		pageSize: 10,
	}])

	return answers.application

}



/**
 * Whether the API lets the application revoke its token: without a client
 * secret (a sales channel) only the tokens of a customer or a user can be
 * revoked, the guest tokens expire on their own (403 unauthorized_client)
 */
const isTokenRevocable = (app: AppAuth, accessToken: string): boolean => {
	if (app.clientSecret) return true
	try {
		const info = clToken.decodeAccessToken(accessToken)
		return Boolean(info.owner || info.user)
	} catch {
		return true	// not a JWT: the API decides
	}
}



export { isTokenRevocable, printScope, promptApplication }
