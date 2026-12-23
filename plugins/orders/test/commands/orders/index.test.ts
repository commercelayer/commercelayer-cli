import { runCommand } from '@oclif/test'
import { expect } from 'chai'
import inquirer from 'inquirer'
import { AUTH, api, resource, single, useMockedApi } from '../../helpers'

describe('orders', () => {
  useMockedApi()

  const prompt = inquirer.prompt
  afterEach(() => {
    inquirer.prompt = prompt
  })

  it('executes the action picked from the list', async () => {
    // The command asks which action to execute: answer "approve"
    inquirer.prompt = (async () => ({ trigger: 'approve' })) as unknown as typeof inquirer.prompt
    api()
      .get('/api/orders/oRd1')
      .reply(200, single(resource('orders', 'oRd1')))
      .patch('/api/orders/oRd1', (body) => body.data.attributes._approve === true)
      .reply(200, single(resource('orders', 'oRd1', { status: 'approved' })))
    const ctx = await runCommand(['orders', 'oRd1', ...AUTH])
    if (ctx.error) throw ctx.error
    expect(ctx.stdout).to.contain('Action approve executed without errors on order oRd1')
  })

  it('reports a missing order', async () => {
    inquirer.prompt = (async () => ({ trigger: 'approve' })) as unknown as typeof inquirer.prompt
    api().get('/api/orders/nope').reply(404, { errors: [{ title: 'Record not found', detail: 'not found', code: 'RECORD_NOT_FOUND', status: '404' }] })
    const ctx = await runCommand(['orders', 'nope', ...AUTH])
    expect(ctx.error?.message).to.match(/Invalid order or order not found: nope/)
  })

  it('asks the value of a trigger that needs one', async () => {
    inquirer.prompt = (async ([question]: Array<{ name: string }>) => (question.name === 'trigger' ? { trigger: 'add_tags' } : { value: 'vip,new' })) as unknown as typeof inquirer.prompt
    const scope = api()
      .get('/api/orders/rEs1')
      .reply(200, single(resource('orders', 'rEs1')))
      .patch('/api/orders/rEs1', (body) => body.data.attributes._add_tags === 'vip,new')
      .reply(200, single(resource('orders', 'rEs1')))
    const ctx = await runCommand(['orders', 'rEs1', ...AUTH])
    if (ctx.error) throw ctx.error
    expect(scope.isDone()).to.equal(true)
  })

  it('warns about a deprecated trigger picked from the list', async () => {
    let choices: Array<{ name: string; value: string }> = []
    inquirer.prompt = (async ([question]: Array<{ choices: typeof choices }>) => {
      choices = question.choices
      return { trigger: 'capture' }
    }) as unknown as typeof inquirer.prompt
    api()
      .get('/api/orders/oRd1')
      .reply(200, single(resource('orders', 'oRd1')))
      .patch('/api/orders/oRd1', (body) => body.data.attributes._capture === true)
      .reply(200, single(resource('orders', 'oRd1')))
    const ctx = await runCommand(['orders', 'oRd1', ...AUTH])
    if (ctx.error) throw ctx.error
    expect(choices.find((c) => c.value === 'capture')?.name).to.equal('capture (deprecated, only in the API version 2017-08)')
    expect(ctx.stderr.replace(/[\s›]+/g, ' ')).to.contain('is only in the API version 2017-08')
    expect(ctx.stdout).to.contain('Action capture executed without errors')
  })
})
