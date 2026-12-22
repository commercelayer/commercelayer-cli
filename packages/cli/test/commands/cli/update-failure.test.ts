import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { runCommand } from '@oclif/test'
import { expect } from 'chai'

// A fake npm first in the PATH: nothing is installed
describe('cli:update when npm fails', () => {
  const { PATH } = process.env
  const { fetch } = globalThis
  let dir: string
  before(function () {
    if (process.platform === 'win32') this.skip()
    dir = mkdtempSync(join(tmpdir(), 'cl-cli-npm-'))
    writeFileSync(join(dir, 'npm'), '#!/bin/sh\necho "npm error code EACCES" >&2\nexit 243\n')
    chmodSync(join(dir, 'npm'), 0o755)
    process.env.PATH = `${dir}${delimiter}${PATH}`
    globalThis.fetch = async () => new Response('{}', { status: 404 })
  })
  after(() => {
    process.env.PATH = PATH
    globalThis.fetch = fetch
    if (dir) rmSync(dir, { recursive: true, force: true })
  })

  it('shows the error of npm and exits with an error', async () => {
    const ctx = await runCommand(['cli:update'])
    expect(ctx.error?.message).to.match(/CLI update failed[\s\S]*EACCES/)
    expect(ctx.error?.oclif?.exit).to.equal(1)
  })
})
