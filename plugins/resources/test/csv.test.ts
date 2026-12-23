import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect } from 'chai'
import { exportCsv } from '../src/csv'

describe('exportCsv', () => {
  let dir: string
  before(() => {
    dir = mkdtempSync(join(tmpdir(), 'cl-cli-csv-'))
  })
  after(() => rmSync(dir, { recursive: true, force: true }))

  it('keeps the columns with only false, 0, null or empty values', async () => {
    const file = join(dir, 'out.csv')
    const item = { id: 'a', type: 'items', name: 'n', enabled: false, count: 0, note: null, text: '' }
    await exportCsv([{ ...item, parent: null }, { ...item, parent: { id: 'p', type: 'parents', email: 'e' } }], { fields: ['name,enabled,count,note,text,parent'] }, file)
    const [header, ...rows] = readFileSync(file, 'utf-8').replace('\uFEFF', '').split('\n')
    expect(header).to.equal('name,enabled,count,note,text,parent.email')
    expect(rows).to.deep.equal(['n,false,0,,,', 'n,false,0,,,e'])
  })
})
