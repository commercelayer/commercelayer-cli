import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Command, Config } from '@oclif/core'
import { expect } from 'chai'
import Login from '../src/commands/applications/login'
import Token from '../src/commands/applications/token'
import { filterApplications, writeConfigFile, writeTokenFile } from '../src/config'
import save from '../src/hooks/postrun/save'
import { maskArgs, maskResult } from '../src/private'

/** Shaped like an access token */
const TOKEN = ['eyJhbGciOiJIUzUxMiJ9', 'eyJzY29wZSI6Im1hcmtldDphbGwifQ', 'signature'].join('.')
const mode = (path: string): number => statSync(path).mode & 0o777

describe('private data', () => {
  let dir: string
  let config: Config
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'cl-cli-private-'))
    config = { dataDir: join(dir, 'data'), configDir: join(dir, 'config') } as Config
  })
  afterEach(() => rmSync(dir, { recursive: true, force: true }))

  const run = (id: string, command: unknown, argv: string[], result?: unknown) =>
    save.call({ warn: () => {} } as any, { Command: Object.assign(command as any, { id }), argv, result, config, context: {} } as any)
  const history = (): string => readFileSync(join(config.dataDir, 'commands', `${new Date().toISOString().slice(0, 10)}_command.list`), 'utf8')

  it('masks the secret flags of a command, in every form', () => {
    const mask = (...argv: string[]) => maskArgs(argv, Login as unknown as Command.Class).join(' ')
    expect(mask('-o', 'acme', '-i', 'cid', '-s', 'S3cr', '-a', 'x')).to.equal('-o acme -i cid -s *** -a x')
    expect(mask('-sS3cr', '--password=pwd', '--clientSecret', 'S3cr')).to.equal('-s*** --password=*** --clientSecret ***')
    expect(maskArgs(['-S', 'shared'], Token as unknown as Command.Class).join(' ')).to.equal('-S ***')
    // -s is not a secret elsewhere
    const other = { flags: { sort: { char: 's' }, accessToken: {} } } as unknown as Command.Class
    expect(maskArgs(['-s', 'code', `--accessToken=${TOKEN}`, '-a', 'password=pwd', TOKEN], other).join(' ')).to.equal('-s code --accessToken=*** -a password=*** ***')
  })

  it('masks the secrets of a result', () => {
    const masked = maskResult({ id: '1', clientSecret: 'S3cr', nested: [{ shared_secret: 'x' }], has_password: true, note: `t ${TOKEN}` })
    expect(JSON.parse(masked)).to.deep.equal({ id: '1', clientSecret: '***', nested: [{ shared_secret: '***' }], has_password: true, note: 't ***' })
  })

  it('saves the history and the results without secrets, for the user only', async () => {
    await run('applications:login', Login, ['-s', 'S3cr', '-a', 'x'], { accessToken: TOKEN })
    expect(history()).to.equal('> applications:login -s *** -a x\n')
    const results = join(config.dataDir, 'results')
    expect(readFileSync(join(results, 'applications-login.last.json'), 'utf8')).not.to.contain(TOKEN)
    if (process.platform !== 'win32') {
      expect(mode(results)).to.equal(0o700)
      expect(mode(join(config.dataDir, 'commands'))).to.equal(0o700)
      expect(mode(join(results, 'applications-login.last.json'))).to.equal(0o600)
    }
  })

  it('cleans what an older CLI saved', async () => {
    const day = new Date().toISOString().slice(0, 10)
    const commands = join(config.dataDir, 'commands')
    const results = join(config.dataDir, 'results')
    const apps = join(config.configDir, 'applications')
    for (const d of [commands, results, apps]) {
      mkdirSync(d, { recursive: true })
      chmodSync(d, 0o755)
    }
    writeFileSync(join(commands, `${day}_command.list`), `> applications:login -o acme -s S3cr -a x\n> resources:list skus -s code --accessToken=${TOKEN}\n`)
    writeFileSync(join(results, 'token-get.last.json'), JSON.stringify({ accessToken: TOKEN }))
    await run('noop', { flags: {} }, ['x'])
    expect(history()).to.equal('> applications:login -o acme -s *** -a x\n> resources:list skus -s code --accessToken=***\n> noop x\n')
    expect(readFileSync(join(results, 'token-get.last.json'), 'utf8')).not.to.contain(TOKEN)
    if (process.platform !== 'win32') expect(mode(apps)).to.equal(0o700)
  })

  it('saves the applications and their tokens for the user only', function () {
    if (process.platform === 'win32') this.skip()
    const app = { key: 'k1', name: 'App' } as any
    mkdirSync(join(config.configDir, 'applications'), { recursive: true })
    const file = join(config.configDir, 'applications', 'k1.config.json')
    writeFileSync(file, '{}', { mode: 0o644 })
    writeConfigFile(config, app)
    writeTokenFile(config, app, { accessToken: TOKEN })
    expect(mode(file)).to.equal(0o600)
    expect(mode(file.replace('config.json', 'token.json'))).to.equal(0o600)
    // The secrets are kept: the CLI needs them
    expect(readFileSync(file.replace('config.json', 'token.json'), 'utf8')).to.contain(TOKEN)
  })

  it('finds the applications of an API, core when not saved', () => {
    mkdirSync(join(config.configDir, 'applications'), { recursive: true })
    writeConfigFile(config, { key: 'k1', name: 'Core app' } as any)
    writeConfigFile(config, { key: 'k2', name: 'Provisioning app', api: 'provisioning' } as any)
    expect(filterApplications(config, { api: 'provisioning' }).map((a) => a.name)).to.deep.equal(['Provisioning app'])
    expect(filterApplications(config, { api: 'core' }).map((a) => a.name)).to.deep.equal(['Core app'])
  })
})
