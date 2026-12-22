import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runCommand } from '@oclif/test'
import { expect } from 'chai'

describe('applications without colors', () => {
  const { XDG_CONFIG_HOME } = process.env
  let dir: string
  before(() => {
    dir = mkdtempSync(join(tmpdir(), 'cl-cli-apps-'))
    process.env.XDG_CONFIG_HOME = dir
    const folder = join(dir, '@commercelayer', 'cli', 'applications')
    mkdirSync(folder, { recursive: true })
    const app = { key: 'k1', slug: 'my-org', organization: 'My Org', name: 'My application', kind: 'integration', mode: 'test', id: 'a1', baseUrl: 'https://my-org.commercelayer.io' }
    writeFileSync(join(folder, 'k1.config.json'), JSON.stringify(app))
  })
  after(() => {
    if (XDG_CONFIG_HOME === undefined) delete process.env.XDG_CONFIG_HOME
    else process.env.XDG_CONFIG_HOME = XDG_CONFIG_HOME
    rmSync(dir, { recursive: true, force: true })
  })

  it('shows also the applications that are not the current one', async () => {
    const ctx = await runCommand(['applications'])
    if (ctx.error) throw ctx.error
    expect(ctx.stdout).to.contain('My application')
  })
})
