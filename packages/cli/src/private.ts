/**
 * What the CLI saves on disk (applications, tokens, command history, last
 * results) is readable by its user only, and the history and the results
 * never contain secrets.
 */
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { clCommand } from '@commercelayer/cli-core'
import type { Command } from '@oclif/core'


const MASK = '***'
const JWT = /eyJ[\w-]+\.[\w-]+\.[\w-]*/g
/** The flags whose value is a secret */
const SECRET_FLAGS = ['accessToken', 'clientSecret', 'password', 'shared']
/** A secret field of a result, or attribute of a command (-a password=…) */
const SECRET_FIELD = /(token|secret|password)$/i
const SECRET_ATTRIBUTE = /^((?:-\w|--[\w-]+=)?\w*(?:token|secret|password)=).+/is


/** Creates a folder only its user can read, or makes an existing one so */
export const privateDir = (dir: string): void => {
	if (!existsSync(dir)) mkdirSync(dir, { recursive: true, mode: 0o700 })
	chmodSync(dir, 0o700)
}


/** Writes a file only its user can read (the mode option applies to new files only) */
export const writePrivateFile = (file: string, data: string, options: { append?: boolean } = {}): void => {
	if (existsSync(file)) chmodSync(file, 0o600)
	writeFileSync(file, data, { mode: 0o600, flag: options.append ? 'a' : 'w' })
}


/** The arguments of a command, without the values of its secret flags */
export const maskArgs = (argv: string[], command: Command.Class): string[] => {

	const flags = clCommand.allFlags(command)
	const secrets = SECRET_FLAGS.flatMap(name => [`--${name}`, ...(flags[name]?.char ? [`-${flags[name].char}`] : [])])

	return argv.map((arg, i) => {
		if (secrets.includes(argv[i - 1])) return MASK
		const flag = secrets.find(s => s.startsWith('--') ? arg.startsWith(`${s}=`) : (arg.startsWith(s) && (arg.length > s.length)))
		if (flag) return flag.startsWith('--') ? `${flag}=${MASK}` : `${flag}${MASK}`
		return arg.replace(SECRET_ATTRIBUTE, `$1${MASK}`).replace(JWT, MASK)
	})

}


/** The result of a command in JSON format, without its secret fields */
export const maskResult = (result: unknown): string => {
	return JSON.stringify(result, (key, value) => {
		if (typeof value !== 'string') return value
		return (value && SECRET_FIELD.test(key)) ? MASK : value.replace(JWT, MASK)
	}, 4)
}


/** A line of the command history: `> command arguments` */
const maskHistoryLine = (line: string): string => {
	const masked = line
		.replace(new RegExp(`(--(?:${SECRET_FLAGS.join('|')})[= ])\\S+`, 'g'), `$1${MASK}`)
		.replace(JWT, MASK)
	// The commands with short secret flags: -s (client secret), -p (password), -S (shared secret)
	if (/^> (applications:login|token:get|token:revoke) /.test(line)) return masked.replace(/( -[sp][= ]?)\S+/g, `$1${MASK}`)
	if (/^> applications:token /.test(line)) return masked.replace(/( -S[= ]?)\S+/g, `$1${MASK}`)
	return masked
}


/**
 * Removes the secrets that an older CLI saved in the history and in the last
 * results. Once: a marker file tells that it is done.
 */
export const maskSavedSecrets = (commandsDir: string, resultsDir: string): void => {

	const marker = join(commandsDir, '.masked')
	if (existsSync(marker)) return

	const rewrite = (dir: string, suffix: string, mask: (text: string) => string): void => {
		if (!existsSync(dir)) return
		for (const name of readdirSync(dir).filter(f => f.endsWith(suffix))) {
			const file = join(dir, name)
			writePrivateFile(file, mask(readFileSync(file, 'utf8')))
		}
	}

	rewrite(commandsDir, '_command.list', text => text.split('\n').map(maskHistoryLine).join('\n'))
	rewrite(resultsDir, '.last.json', text => {
		try {
			return maskResult(JSON.parse(text))
		} catch {
			return ''	// Not a valid result: nothing to keep
		}
	})

	writePrivateFile(marker, '')

}
