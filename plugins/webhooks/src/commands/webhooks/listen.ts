/* eslint-disable no-await-in-loop */

import { clColor, clConfig, clOutput, clUtil } from '@commercelayer/cli-core'
import type { EventCallback, QueryPageSize } from '@commercelayer/sdk'
import { BaseIdCommand, cliux, Flags } from '../../base'
import { responseCodeColor } from './event'


const MAX_LISTEN_TIME = 60 * 2	// 2 minutes
const MIN_LISTEN_TIME = 5
const PAGE_SIZE = clConfig.api.page_max_size as QueryPageSize
const LOOK_BACK = 5000	// msec


export default class WebhooksListen extends BaseIdCommand {

	static description = 'listen a webhook for outgoing callbacks'

	static aliases = ['wh:listen']

	static examples = [
		'$ commercelayer webhooks:listen <webhook-id>',
		'$ cl wh:listen <webhook-id>'
	]

	static flags = {
		time: Flags.integer({
			char: 't',
			description: 'waiting time for the first event',
			required: false,
			default: MAX_LISTEN_TIME,
		})
	}

	static args = {
		...BaseIdCommand.args
  }


	async run(): Promise<any> {

		const { args, flags } = await this.parse(WebhooksListen)

		const id = args.id
		const listenTime = Math.max(MIN_LISTEN_TIME, flags.time)

		const cl = this.commercelayerInit(flags)

		const start = new Date()
		const shown = new Set<string>()
		let lastEvent = start
		let elapsedWithoutEvents = 0

		this.log(`Listening webhook ${clColor.api.id(id)}...`)
		cliux.action.start('Waiting for next event callback')

		try {

			do {

				// An event can become visible later than a more recent one: look back a little, and skip those already shown
				const since = new Date(Math.max(start.getTime(), lastEvent.getTime() - LOOK_BACK))

				let pageNumber = 1
				let events: EventCallback[]
				do {
					events = await cl.event_callbacks.list({
						filters: {
							webhook_id_eq: id,
							created_at_gteq: since.toISOString(),
						},
						sort: ['created_at'],
						pageSize: PAGE_SIZE,
						pageNumber: pageNumber++,
					})
					for (const event of events) {
						if (shown.has(event.id)) continue
						shown.add(event.id)
						this.log(eventMessage(event))
						const createdAt = new Date(event.created_at)
						if (createdAt > lastEvent) lastEvent = createdAt
					}
				} while (events.length === PAGE_SIZE)

				await clUtil.sleep(1000)
				elapsedWithoutEvents = Math.floor((Date.now() - lastEvent.getTime()) / 1000)

			}
			while (elapsedWithoutEvents < listenTime)

			cliux.action.stop('timed out')
			this.log(`\nNo events received in the last ${clColor.bold(String(listenTime))} seconds\n`)

		} catch (error) {
			if (cl.isApiError(error) && [401, 404].includes(error.status || 0)) {
        if (error.status === 401) this.error('The current access token has expired')
        else
        if (error.status === 404) this.error(`Unable to find webhook${id ? ` with id ${clColor.msg.error(id)}` : ''}`)
      } else this.error(clOutput.formatError(error, flags))
		}

	}

}


const eventMessage = (e: EventCallback): string => {
	const tstamp = e.created_at.replace('T', ' ').replace('Z', '')
	// const ok = (!Number.isNaN(e.response_code)) && (Number(e.response_code) < 300)
	const arrow = clColor.cyanBright('-->')
	const code = responseCodeColor(e.response_code, e.response_message)
	const msg = `${arrow}    ${tstamp}    ${e.id}    ${code}`
	return msg
}
