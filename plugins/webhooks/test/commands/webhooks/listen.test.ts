import { runCommand } from '@oclif/test'
import { expect } from 'chai'
import { AUTH, api, eventCallback, list, useMockedApi } from '../../helpers'

describe('webhooks:listen', () => {
  useMockedApi()

  it('shows every event once, from the oldest, also when they are more than a page', async function () {
    this.timeout(20000)
    // Created now: the command stops 5 seconds (the minimum) after the last event
    const events = Array.from({ length: 27 }, (_, i) => eventCallback(`eVt${i}.`, { created_at: new Date().toISOString() }))
    const page = (n: number, data: unknown[]) =>
      api()
        .get('/api/event_callbacks')
        .query((q) => q['page[number]'] === String(n) && q.sort === 'created_at' && 'filter[q][created_at_gteq]' in q)
        .reply(200, list(data))
    page(1, events.slice(0, 25))
    page(2, events.slice(25))
    // The next polls find the same events again, and one that became visible late
    page(1, [eventCallback('lAte.', { created_at: new Date().toISOString() }), ...events.slice(20)])
    api().persist().get('/api/event_callbacks').query(true).reply(200, list([]))
    const ctx = await runCommand(['webhooks:listen', 'wHk1', ...AUTH, '-t', '5'])
    if (ctx.error) throw ctx.error
    const shown = [...ctx.stdout.matchAll(/(eVt\d+|lAte)\./g)].map((m) => m[1])
    expect(shown).to.deep.equal([...events.map((e) => e.id.replace('.', '')), 'lAte'])
  })
})
