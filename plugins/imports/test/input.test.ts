import { expect } from 'chai'
import { splitCsvRecords } from '../src/input'

describe('splitCsvRecords', () => {
  it('splits on the line breaks outside the quoted fields', () => {
    expect(splitCsvRecords('a,b\n1,2\n3,4')).to.deep.equal(['a,b', '1,2', '3,4'])
    expect(splitCsvRecords('a,b\n"x\ny",2\n3,"z\n"')).to.deep.equal(['a,b', '"x\ny",2', '3,"z\n"'])
    expect(splitCsvRecords('a\n"say ""hi""\nbye"\n')).to.deep.equal(['a', '"say ""hi""\nbye"', ''])
  })

  it('takes a stray quote as text', () => {
    expect(splitCsvRecords('a,b\n5" pipe,1\n6" pipe,2')).to.deep.equal(['a,b', '5" pipe,1', '6" pipe,2'])
  })

  it('splits every line when a quoted field is never closed', () => {
    expect(splitCsvRecords('a\n"open\nb\nc')).to.deep.equal(['a', '"open', 'b', 'c'])
  })
})
