import type { QueryParamsList } from '@commercelayer/sdk'
import { expect } from 'chai'
import { mergeCommandParams } from '../src/commands'

describe('mergeCommandParams', () => {
  const saved = (): QueryParamsList => ({
    include: ['customer_group'],
    fields: { customers: ['id', 'email'] },
    filters: { email_end: 'example.com', status_eq: 'acquired' },
    sort: { created_at: 'desc' },
    pageSize: 5,
  })

  it('uses the saved arguments when the command has none', () => {
    const params: QueryParamsList = {}
    mergeCommandParams(params, saved())
    expect(params).to.deep.include(saved())
  })

  it('adds the arguments of the command to the saved ones', () => {
    const params: QueryParamsList = {
      include: ['orders'],
      fields: { customers: ['status'], orders: ['number'] },
      filters: { status_eq: 'repeat', email_start: 'j' },
      sort: { email: 'asc' },
      pageSize: 10,
    }
    mergeCommandParams(params, saved())
    expect(params).to.deep.include({
      include: ['customer_group', 'orders'],
      fields: { customers: ['id', 'email', 'status'], orders: ['number'] },
      filters: { email_end: 'example.com', status_eq: 'repeat', email_start: 'j' },
      sort: { email: 'asc', created_at: 'desc' },
      pageSize: 10,
    })
    expect(Object.keys(params.sort as object)).to.deep.equal(['email', 'created_at'])
  })
})
