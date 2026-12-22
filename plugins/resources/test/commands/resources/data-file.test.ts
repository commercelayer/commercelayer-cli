import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runCommand } from '@oclif/test'
import { expect } from 'chai'
import { AUTH, api, apiError, resource, single, useMockedApi, versionedApi } from '../../helpers'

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

  it('shows the errors of the API', async () => {
    const error = apiError(422, 'Validation error', 'email - is invalid')
    api().post('/api/customers').reply(422, error).patch('/api/customers/cUs1').reply(422, error)
    expect((await create({ attributes })).error?.message).to.match(/email - is invalid/)
    expect((await update({ attributes })).error?.message).to.match(/email - is invalid/)
  })

  it('shows the status of an error that is not JSON', async () => {
    api().post('/api/customers').reply(502, '<html></html>')
    expect((await create({ attributes })).error?.message).to.match(/Bad Gateway/)
  })

  it('calls the version of the API of the other requests', async () => {
    const reply = single(resource('customers', 'cUs1', attributes))
    const scope = versionedApi().post('/api/2026-05/customers').reply(201, reply).patch('/api/2026-05/customers/cUs1').reply(200, reply)
    for (const ctx of [await create({ attributes }), await update({ attributes })]) if (ctx.error) throw ctx.error
    expect(scope.isDone()).to.equal(true)
  })
})
