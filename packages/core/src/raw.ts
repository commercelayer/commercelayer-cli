
import { readFileSync } from 'node:fs'
import { clColor } from '.'



/** The error of a failed request, with the errors in the response of the API (e.g. the invalid attributes) */
const responseError = async (res: Response): Promise<Error> => {
  const { status, statusText } = res
  const message = statusText || `Request failed with status ${status}`
  const body: any = await res.json().catch(() => undefined)	// not JSON: e.g. the page of a proxy
  const errors = body?.errors?.length ? body.errors : message
  return Object.assign(new Error(message), { response: { status, statusText: message, data: { errors } } })
}


const rawRequest = async (
  config: {
    baseUrl: string;
    resource: string;
    accessToken: string;
    operation: Operation;
    /** The API version in the path (/api/<version>/…): unversioned if missing */
    apiVersion?: string;
  },
  data: any,
  id?: string,
): Promise<any> => {

  const response = await fetch(new URL(`/api/${config.apiVersion ? `${config.apiVersion}/` : ''}${config.resource}` + (id ? `/${id}` : ''), config.baseUrl), {
    method: config.operation,
    headers: {
      'Content-Type': 'application/vnd.api+json',
      Accept: 'application/vnd.api+json',
      Authorization: `Bearer ${config.accessToken}`,
    },
    body: JSON.stringify(data)
  })

  if (!response.ok) throw await responseError(response)

  return await response.json()

}


const readDataFile = (file: string): any => {

  let dataFile: string
  let dataJson: any

  try {
    dataFile = readFileSync(file, 'utf-8')
  } catch (_error) {
    throw new Error(`Unable to find or open the data file ${clColor.msg.error(file)}`)
  }
  try {
    dataJson = JSON.parse(dataFile)
  } catch (_error) {
    throw new Error(`Unable to parse the data file ${clColor.msg.error(file)}: invalid JSON format`)
  }

  const data = dataJson.data ? dataJson : { data: dataJson }

  return data

}


enum Operation {
  Create = 'POST',
  Update = 'PATCH',
}



export { Operation, rawRequest, readDataFile }
