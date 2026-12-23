import { runCommand } from '@oclif/test'
import { expect } from 'chai'
import { AUTH, api, list, resource, useMockedApi } from '../../helpers'

describe('resources: --where', () => {
  useMockedApi()

  for (const command of ['list', 'count'])
    it(`${command} sends the whole value of a filter that contains an =`, async () => {
      const scope = api()
        .get('/api/customers')
        .query((q) => q['filter[q][reference_eq]'] === 'ab=cd==')
        .reply(200, list([resource('customers', 'cUs1')]))
      const ctx = await runCommand([`resources:${command}`, 'customers', ...AUTH, '-w', 'reference_eq=ab=cd=='])
      if (ctx.error) throw ctx.error
      expect(scope.isDone()).to.equal(true)
    })
})
