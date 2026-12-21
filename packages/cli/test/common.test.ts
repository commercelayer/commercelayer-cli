import { expect } from 'chai'
import { isTokenRevocable } from '../src/common'

/** An unsigned JWT with this payload: decoded, never verified */
const jwt = (payload: Record<string, unknown>): string =>
  ['{"alg":"none"}', JSON.stringify(payload)].map((p) => Buffer.from(p).toString('base64url')).join('.') + '.sig'

const salesChannel = { kind: 'sales_channel', public: true }

describe('common', () => {
  it('revokes the tokens of an application with a client secret', () => {
    expect(isTokenRevocable({ clientId: 'cid', clientSecret: 'secret' }, jwt({ application: { kind: 'integration' } }))).to.equal(true)
  })

  it('does not revoke a guest token of a sales channel', () => {
    expect(isTokenRevocable({ clientId: 'cid' }, jwt({ application: salesChannel, market: { id: ['m'] } }))).to.equal(false)
  })

  it('revokes the token of a sales channel customer', () => {
    expect(isTokenRevocable({ clientId: 'cid' }, jwt({ application: salesChannel, owner: { id: 'c', type: 'Customer' } }))).to.equal(true)
  })

  it('lets the API decide on a token it cannot decode', () => {
    expect(isTokenRevocable({ clientId: 'cid' }, 'not-a-jwt')).to.equal(true)
  })
})
