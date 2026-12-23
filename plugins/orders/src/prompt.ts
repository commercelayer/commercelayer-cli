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
