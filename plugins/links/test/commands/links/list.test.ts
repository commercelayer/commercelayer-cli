import { runCommand } from '@oclif/test'
import { expect } from 'chai'
import { AUTH, api, apiError, link, list, resource, useMockedApi } from '../../helpers'

describe('links:list', () => {
  useMockedApi()

  it('lists the links, by expiration date', async () => {
    api()
      .get('/api/links')
      .query((q) => q.sort === '-expires_at,-starts_at' && q.include === 'item')
      .reply(200, list([link('lnK1'), link('lnK2', { name: 'Winter link' })], [resource('skus', 'skuId', { code: 'TSHIRT-M' })]))
    const ctx = await runCommand(['links:list', ...AUTH])
    if (ctx.error) throw ctx.error
    expect(ctx.stdout).to.contain('lnK1')
    expect(ctx.stdout).to.contain('Winter link')
  })

  it('filters by name and scope', async () => {
    api()
      .get('/api/links')
      .query((q) => q['filter[q][name_cont]'] === 'Summer' && q['filter[q][scope_cont]'] === 'market')
      .reply(200, list([link('lnK1')]))
    const ctx = await runCommand(['links:list', ...AUTH, '-n', 'Summer', '-S', 'market'])
    if (ctx.error) throw ctx.error
    expect(ctx.stdout).to.contain('lnK1')
  })

  it('says when there are no links', async () => {
    api().get('/api/links').query(true).reply(200, list([]))
    const ctx = await runCommand(['links:list', ...AUTH])
    if (ctx.error) throw ctx.error
    expect(ctx.stdout).to.contain('No links found')
  })

  it('rejects a non-positive limit', async () => {
    const ctx = await runCommand(['links:list', ...AUTH, '-l', '0'])
    expect(ctx.error?.message).to.match(/Limit must be a positive integer/)
  })

  it('reports an invalid access token', async () => {
    api().get('/api/links').query(true).reply(401, apiError(401, 'Invalid token', 'The access token you provided is invalid.'))
    const ctx = await runCommand(['links:list', ...AUTH])
    expect(ctx.error?.message).to.match(/Invalid token/)
  })

  it('shows no more items than the limit', async function () {
    this.timeout(10000)
    const items = Array.from({ length: 50 }, (_, i) => link(`iTm${i}`))
    for (const page of [1, 2])
      api()
        .get('/api/links')
        .query((q) => q['page[number]'] === String(page) && q['page[size]'] === '25')
        .reply(200, { data: items.slice((page - 1) * 25, page * 25), meta: { record_count: 60, page_count: 3 } })
    const ctx = await runCommand(['links:list', ...AUTH, '-l', '30'])
    if (ctx.error) throw ctx.error
    expect(ctx.stdout).to.contain('iTm29')
    expect(ctx.stdout).not.to.contain('iTm30')
    expect(ctx.stdout).to.match(/Total displayed [a-z ]+: 30/)
  })

  for (const date of ['2027-09-01T10:30:00Z', '2027-09-01T12:30:00+02:00'])
    it(`filters by the second of ${date}`, async () => {
      api()
        .get('/api/links')
        .query((q) => q['filter[q][starts_at_gteq]'] === '2027-09-01T10:30:00.000Z' && q['filter[q][starts_at_lt]'] === '2027-09-01T10:30:01.000Z')
        .reply(200, list([link('lnK1')]))
      const ctx = await runCommand(['links:list', ...AUTH, '--starts', date])
      if (ctx.error) throw ctx.error
      expect(ctx.stdout).to.contain('lnK1')
    })
})
