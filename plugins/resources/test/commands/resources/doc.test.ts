import { runCommand } from '@oclif/test'
import { expect } from 'chai'
import { AUTH, useMockedApi } from '../../helpers'

// No request is sent: the command only shows the code
describe('resources: --doc --node', () => {
  useMockedApi()

  const cases: Array<[string[], string]> = [
    [['resources:list', 'customers'], 'cl.customers.list().then'],
    [['resources:list', 'customers', '-w', 'email_eq=x'], 'cl.customers.list(params).then'],
    [['resources:retrieve', 'customers', 'cUs1'], "cl.customers.retrieve('cUs1').then"],
    [['resources:retrieve', 'organization'], 'cl.organization.retrieve().then'],
    [['resources:relationship', 'customers', 'cUs1', 'orders'], "cl.customers.orders('cUs1').then"],
    [['resources:create', 'customers', '-a', 'email=x'], "cl.customers.create({ email: 'x' }).then"],
    [['resources:update', 'customers', 'cUs1', '-a', 'email=x'], "cl.customers.update({ id: 'cUs1', email: 'x' }).then"],
    [['resources:delete', 'customers', 'cUs1'], "cl.customers.delete('cUs1').then"],
  ]
  for (const [command, code] of cases)
    it(command.join(' '), async () => {
      const ctx = await runCommand([...command, ...AUTH, '--doc', '--node'])
      if (ctx.error) throw ctx.error
      expect(ctx.stdout).to.contain(code)
    })
})
