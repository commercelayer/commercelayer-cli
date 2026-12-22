import { runCommand } from '@oclif/test'
import { expect } from 'chai'
import { AUTH, api, list, resource, single, useMockedApi } from '../../helpers'

describe('resources:fetch', () => {
  useMockedApi()

  it('fetches a resource list', async () => {
    api().get('/api/customers').query(true).reply(200, list([resource('customers', 'cUs1', { email: 'jane@example.com' })]))
    const ctx = await runCommand(['resources:fetch', 'customers', ...AUTH])
    if (ctx.error) throw ctx.error
    expect(ctx.stdout).to.contain('jane@example.com')
  })

  it('fetches a relationship from a path', async () => {
    api().get('/api/customers/cUs1/orders').query(true).reply(200, list([resource('orders', 'oRd1', { number: '1234' })]))
    const ctx = await runCommand(['resources:fetch', 'customers/cUs1/orders', ...AUTH])
    if (ctx.error) throw ctx.error
    expect(ctx.stdout).to.contain('oRd1')
  })

  for (const args of [['https://test-org.commercelayer.io/api/customers/cUs1'], ['https://test-org.commercelayer.io/api/2026-05/customers/cUs1'], ['customers/{customerId}', 'cUs1'], ['customers', 'cUs1']])
    it(`fetches a resource from ${args.join(' ')}`, async () => {
      api()
        .get('/api/customers/cUs1')
        .query(true)
        .reply(200, single(resource('customers', 'cUs1', { email: 'jane@example.com' })))
      const ctx = await runCommand(['resources:fetch', ...args, ...AUTH])
      if (ctx.error) throw ctx.error
      expect(ctx.stdout).to.contain('jane@example.com')
    })

  for (const args of [['https://test-org.commercelayer.io/api/2026-05/customers/cUs1/orders'], ['customers/{customerId}/orders', 'cUs1']])
    it(`fetches a relationship from ${args.join(' ')}`, async () => {
      api()
        .get('/api/customers/cUs1/orders')
        .query(true)
        .reply(200, list([resource('orders', 'oRd1', { number: '1234' })]))
      const ctx = await runCommand(['resources:fetch', ...args, ...AUTH])
      if (ctx.error) throw ctx.error
      expect(ctx.stdout).to.contain('oRd1')
    })
})
