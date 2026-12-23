/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { type Command, Flags, type Interfaces } from "@oclif/core"
import config from "./config"

type FlagInput = Interfaces.FlagInput



/* Copy command flags excluding a subset */
export const commandFlags = <T extends FlagInput>(flags: T, exclude?: Array<keyof T>): T => {
	// return Object.fromEntries(Object.entries(flags).filter(([key]) => !exclude?.includes(key))) as T
	const filteredFlags: T = { ...flags }
	// eslint-disable-next-line @typescript-eslint/no-dynamic-delete
	if (exclude) for (const e of exclude) delete filteredFlags[e]
	return filteredFlags
}


/**
 * The --api-version flag of the commands that call the Core API (see clApi.apiVersion).
 * Hidden like --domain: set by CL_CLI_API_VERSION, mostly to pick the environment in development.
 */
export const apiVersionFlag = () => Flags.string({
	description: `the Core API version of the requests (default: ${config.api.default_api_version || 'unversioned'})`,
	required: false,
	hidden: true,
	env: 'CL_CLI_API_VERSION',
})


export const allFlags = (command: Command.Class): FlagInput => {
	return { ...command.flags, ...command.baseFlags }
}



export type KeyVal = Record<string, string | number | boolean | undefined | null>

export type KeyValString = Record<string, string>

export type KeyValArray = Record<string, string[]>

export type KeyValRel = Record<string, { readonly type: string; readonly id: string }>

export type KeyValObj = Record<string, any>

export type KeyValSort = Record<string, 'asc' | 'desc'>


export type ResAttributes = KeyValObj



const fixValueType = (val: string): string | number | boolean | null | undefined => {

	let v: any = val

	if (v === 'null') v = null	// null check
	// Number check: only when the text is the number itself. A postal code (00123), a phone (+39…),
	// an empty value or an ID with too many digits would become another value
	else if ((String(Number(v)) === v) && Number.isFinite(Number(v))) v = Number(v)
	else v = (v === 'true') ? true : (v === 'false') ? false : v	// boolean check

	return v

}


const findLongStringFlag = (args: string[], name: string): { value: string; index: number, single: boolean } | undefined => {

	const flag = name.startsWith('--') ? name : `--${name}`

	let value: string
	const index = args.findIndex(arg => arg.startsWith(flag))
	let single = false

	if (index > -1) {
		const val = args[index]
		if (val.includes('=')) {
			const vals = val.split('=')
			value = (vals.length === 2) ? vals[1] : ''
			single = true
		} else value = args[index + 1]
		return { value, index, single }
	}
	else return undefined

}


const fixDashedFlagValue = (argv: string[], flag: any, name?: string, parsed?: any): string[] => {

	const TEMP_PREFIX = '____'

	const name_ = flag.name || name
	const char_ = flag.char
	if (!name_ && !char_) return argv

	const n: string = name_ ? (name_.startsWith('--') ? name_ : `--${name_}`) : undefined
	const c: string = char_ ? (flag.char.startsWith('-') ? char_ : `-${char_}`) : undefined

	let cidIdx = argv.findIndex(a => {
		return ((c && a.startsWith(c)) || (n && a.startsWith(n)))
	})
	if (cidIdx < 0) return argv

	let flagKey = argv[cidIdx]
	let flagValue = ''
	let prefix = ''

	if (c && flagKey.startsWith(c)) {
		flagValue = flagKey.replace(c, '').trim()
		flagKey = c
	} else if (n && flagKey.startsWith(n)) {
		flagValue = flagKey.replace(n, '').trim()
		flagKey = n
	} else return argv

	if (flagValue.startsWith('=')) {
		flagValue = flagValue.slice(1)
		prefix = flagKey + '='
	}
	else if (!flagValue) flagValue = argv[++cidIdx]

	if (flagValue.startsWith('-') || flagValue.startsWith(TEMP_PREFIX)) {

		const val = flagValue.startsWith(`${TEMP_PREFIX}`) ? flagValue.replace(`${TEMP_PREFIX}`, '') : flagValue.replace('-', `${TEMP_PREFIX}-`)
		argv[cidIdx] = prefix + val

		if (flagValue.startsWith(TEMP_PREFIX) && parsed) {
			const nameKey = name_ ? name_.replace('--', '') : undefined
			const parsedFlag = Object.entries(parsed.flags).find(([_k, v]) => v === flagValue)
			if (parsedFlag && (!nameKey || nameKey === parsedFlag[0])) parsed.flags[parsedFlag[0]] = val
			const parsedRawFlag = Object.values(parsed.raw).find((f: any) => (f.type === 'flag') && (f.input === flagValue)) as any
			if (parsedRawFlag && (!nameKey || nameKey === parsedRawFlag.flag)) parsedRawFlag.input = val
		}

	}

	return argv

}


const checkISODateTimeValue = (value?: string): Date => {
	if (!value) throw Error('Date is empty')
	try {
		const parsed = Date.parse(value)
		if (Number.isNaN(parsed)) throw new Error('Invalid date')
		return new Date(parsed)
	} catch (_err: any) {
		throw new Error('Error parsing date: ' + value)
	}
}


export { checkISODateTimeValue, findLongStringFlag, fixDashedFlagValue, fixValueType }
