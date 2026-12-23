import { clToken } from '@commercelayer/cli-core'
import { expect } from 'chai'
import hook from '../../../src/hooks/prerun/application'

/**
 * The kind of application of the token is checked before running the commands
 * of the plugins in the table of the hook. oclif hides an unexpected error of
 * a hook, so the hook is called directly: here it would make the test fail.
 */
describe('prerun hook: kind of application', () => {
  const run = async (id: string, kind: string): Promise<void> => {
    const { accessToken } = clToken.generateAccessToken({
      organization: { id: 'org', slug: 'cli-test-org' },
      application: { id: 'app', kind, public: false },
      scope: kind === 'user' ? 'provisioning-api' : 'market:all',
      test: true,
    } as any, 'secret', 5)
    await hook.call({ error: (msg: string) => { throw new Error(msg) } } as any, { Command: { id }, argv: [`--accessToken=${accessToken}`] } as any)
  }

  const errorOf = async (id: string, kind: string): Promise<string | undefined> => run(id, kind).then(() => undefined, (error) => error.message)

  // The ids of the triggers commands start with the resource, not with the plugin
  for (const id of ['order:capture', 'links:list', 'metrics:search'])
    for (const kind of ['integration', 'sales_channel'])
      it(`leaves ${id} to its plugin with a token of kind ${kind}`, async () => {
        expect(await errorOf(id, kind)).to.equal(undefined)
      })

  it('accepts the kinds of application of the plugin', async () => {
    expect(await errorOf('orders:capture', 'sales_channel')).to.equal(undefined)
    expect(await errorOf('webhooks:list', 'integration')).to.equal(undefined)
  })

  it('refuses the other kinds', async () => {
    expect(await errorOf('webhooks:list', 'sales_channel')).to.contain('Wrong application kind')
  })

  it('accepts provisioning tokens only in the provisioning plugin', async () => {
    expect(await errorOf('provisioning:list', 'user')).to.equal(undefined)
    for (const id of ['orders:capture', 'order:capture', 'links:list']) expect(await errorOf(id, 'user')).to.contain('applications can be used only to run')
  })
})
