
import { existsSync, readFileSync } from 'node:fs'
import { clColor } from '@commercelayer/cli-core'



/**
 * The records of a CSV text, header included. A line break inside a quoted
 * field belongs to the field. A quote opens a field only at its start, so a
 * stray one (5" pipe) is plain text. If a field is never closed the quotes
 * can't be trusted, and every line is a record.
 */
const splitCsvRecords = (csv: string): string[] => {

  const records: string[] = []
  let start = 0
  let quoted = false
  let fieldStart = true

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i]
    if (quoted) {
      if (char !== '"') continue
      if (csv[i + 1] === '"') i++ // escaped quote
      else quoted = false
    } else if ((char === '"') && fieldStart) {
      quoted = true
      fieldStart = false
    } else if (char === '\n') {
      records.push(csv.slice(start, i))
      start = i + 1
      fieldStart = true
    } else fieldStart = (char === ',')
  }

  if (quoted) return csv.split('\n')
  records.push(csv.slice(start))

  return records

}


const generateInputsCSV = async (filePath: string): Promise<any[]> => {

  try {
    const data = readFileSync(filePath, { encoding: 'utf-8' }).trim()
    if (data.startsWith('{') || data.startsWith('[')) throw new Error('The imported file is not a valid CSV file')
    const csv = splitCsvRecords(data.replace(/\r/g, ''))
    return Promise.resolve(csv)
  } catch (error) {
    return Promise.reject(error)
  }

}


const generateInputJSON = async (filePath: string): Promise<any[]> => {

  try {
    const data = readFileSync(filePath, { encoding: 'utf-8' }).trim()
    if (!data.startsWith('{') && !data.startsWith('[')) throw new Error('The imported file is not a valid JSON file')
    const json = JSON.parse(data)
    if (!Array.isArray(json)) throw new Error('The file does not contain an array of inputs')
    return Promise.resolve(json)
  } catch (error) {
    return Promise.reject(error)
  }

}


const generateInputs = async (filePath: string, fileFormat: 'csv' | 'json'): Promise<any[]> => {

  if (!existsSync(filePath)) return Promise.reject(new Error('Unable to find file ' + clColor.style.path(filePath)))

  switch (fileFormat) {
    case 'csv':  return generateInputsCSV(filePath)
    // case 'json':
    default:  return generateInputJSON(filePath)
  }

}



export { generateInputs, splitCsvRecords }
