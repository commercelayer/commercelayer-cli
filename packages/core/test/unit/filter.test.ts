import { expect } from 'chai'
import { apply, available, documentation, filters, list, parse, parseAll } from '../../src/filter'

describe('filter', () => {
  it('lists the predicates without the attribute placeholder', () => {
    expect(list()).to.include.members(['_eq', '_in', '_cont', '_true'])
    expect(list().every((f) => f.startsWith('_'))).to.equal(true)
    expect(filters()[0]).to.have.keys('predicate', 'description')
  })

  it('returns a copy of the filters', () => {
    filters().pop()
    expect(filters()).to.have.length(list().length)
  })

  it('recognizes filters with and without the leading underscore', () => {
    expect(available('eq')).to.equal(true)
    expect(available('_not_in_or_null')).to.equal(true)
    expect(available('code_start')).to.equal(true)
    expect(available('unknown')).to.equal(false)
  })

  it('builds the filter of one or more fields', () => {
    expect(apply('eq', 'code')).to.equal('code_eq')
    expect(apply('_cont', 'name', 'code')).to.equal('name_or_code_cont')
  })

  it('rejects an unknown predicate', () => {
    expect(() => apply('like', 'code')).to.throw('Unknown filter: like')
  })

  it('links the filtering documentation', () => {
    expect(documentation).to.match(/^https:\/\//)
  })

  it('parses a filter, keeping every = of the value', () => {
    expect(parse('reference_eq=ab=cd==')).to.deep.equal({ predicate: 'reference_eq', value: 'ab=cd==' })
    expect(parse('name_in=a,b,c')).to.deep.equal({ predicate: 'name_in', value: 'a,b,c' })
    expect(parse('name_cont=a, x=1')).to.deep.equal({ predicate: 'name_cont', value: 'a, x=1' })
    expect(parseAll(['code_start=A', 'name_eq=x=y'])).to.deep.equal({ code_start: 'A', name_eq: 'x=y' })
    expect(parseAll(undefined)).to.deep.equal({})
  })

  it('rejects two filters in the same value', () => {
    expect(() => parse('code_not_start=KEEP,reference_origin_eq=OLD')).to.throw('Two filters in the same flag')
    expect(() => parse('code_start=A, name_eq=B')).to.throw('Two filters in the same flag')
  })

  it('rejects a malformed or unknown filter', () => {
    expect(() => parse('code_eq')).to.throw('must be in the form')
    expect(() => parse('code_like=A')).to.throw('Invalid query filter')
  })
})
