import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runCommand } from '@oclif/test'
import { expect } from 'chai'
import { AUTH, api, resource, single, useMockedApi } from '../../helpers'

const attributes = { email: 'jane@example.com' }

describe('resources: --data file', () => {
  useMockedApi()

  let dir: string
  before(() => {
    dir = mkdtempSync(join(tmpdir(), 'cl-cli-data-'))
  })
  after(() => rmSync(dir, { recursive: true, force: true }))

  const run = (command: string[], content: unknown) => {
    const file = join(dir, 'data.json')
    writeFileSync(file, JSON.stringify(content))
    return runCommand([...command, ...AUTH, '-D', file])
  }
  const create = (content: unknown) => run(['resources:create', 'customers'], content)
  const update = (content: unknown) => run(['resources:update', 'customers', 'cUs1'], content)

  const forms: Array<[string, unknown]> = [
    ['the whole body', { data: { type: 'customers', id: 'cUs1', attributes } }],
    ['data with the attributes only', { data: { attributes } }],
    ['the attributes only', { attributes }],
  ]
  for (const [title, content] of forms) {
    it(`updates a resource from ${title}`, async () => {
      api()
        .patch('/api/customers/cUs1', { data: { type: 'customers', id: 'cUs1', attributes } })
        .reply(200, single(resource('customers', 'cUs1', attributes)))
      const ctx = await update(content)
      if (ctx.error) throw ctx.error
      expect(ctx.stdout).to.contain('cUs1')
    })
  }

  it('creates a resource from the attributes only', async () => {
    api()
      .post('/api/customers', { data: { type: 'customers', attributes } })
      .reply(201, single(resource('customers', 'cUs9', attributes)))
    const ctx = await create({ attributes })
    if (ctx.error) throw ctx.error
    expect(ctx.stdout).to.contain('cUs9')
  })

  // No request is mocked: these must stop before calling the API
  it('rejects a file with another resource type', async () => {
    const message = /contains a resource of type orders, but the command is for customers/
    expect((await create({ data: { type: 'orders', attributes } })).error?.message).to.match(message)
    expect((await update({ type: 'orders', attributes })).error?.message).to.match(message)
  })

  it('rejects an update from a file with another id', async () => {
    const ctx = await update({ data: { type: 'customers', id: 'cUs2', attributes } })
    expect(ctx.error?.message).to.match(/contains the resource with id cUs2, but the command is for cUs1/)
  })
})
