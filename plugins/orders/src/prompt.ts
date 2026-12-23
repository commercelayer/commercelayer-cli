import inquirer from 'inquirer'
import type { Trigger } from './triggers'


/** Asks the value of a trigger picked from a list: none for a boolean one, which is sent as true */
export const promptValue = async (trigger: Trigger): Promise<string | number | undefined> => {

  if (trigger.type === 'boolean') return undefined

  const { value } = await inquirer.prompt([{
    type: 'input',
    name: 'value',
    message: `Value of ${trigger.action} (${trigger.type}):`,
    validate: (v: string) => ((trigger.type === 'integer') ? /^-?\d+$/.test(v) : (v !== '')) || `Enter a valid ${trigger.type}`,
  }])

  return (trigger.type === 'integer') ? Number(value) : value

}


/** The triggers to pick from: the deprecated ones say which API versions have them */
export const triggerChoices = (triggers: Record<string, Trigger>): Array<{ name: string; value: string }> =>
  Object.keys(triggers).sort().map((action) => {
    const { deprecated } = triggers[action]
    return { name: deprecated ? `${action} (deprecated, only in the API version ${deprecated.versions.join(', ')})` : action, value: action }
  })
