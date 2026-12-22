import { expect } from 'chai'
import Logout from '../src/commands/applications/logout'

describe('application filters', () => {
  const enabled = (flags: object) => Boolean((Logout.prototype as any).appFilterEnabled(flags))

  // Without a filter the commands act on the current application
  it('--api selects an application', () => {
    expect(enabled({ api: 'provisioning' })).to.equal(true)
    expect(enabled({ force: true })).to.equal(false)
  })
})
