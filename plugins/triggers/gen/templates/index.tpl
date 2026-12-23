import Command from '../../base'
import exec from '../../exec'
import { promptValue, triggerChoices } from '../../prompt'
import inquirer from 'inquirer'
import { clColor } from '@commercelayer/cli-core'
import { triggers } from '../../triggers/##__RESOURCE_TYPE__##'


const promptAction = async (id: string): Promise<string> => {
  const answers = await inquirer.prompt([{
    type: 'select',
    name: 'trigger',
    message: `Select an action to execute on ##__RESOURCE_NAME__## ${clColor.api.id(id)}:`,
    choices: triggerChoices(triggers),
    loop: false,
    pageSize: 10,
  }])
  return answers.trigger
}


export default class ##__RESOURCE_CLASS__##Index extends Command {

  static description = 'execute an action on a resource of type ##__RESOURCE_TYPE__##'

  static flags = {

  }

  static args = {
    ...Command.args,
  }

  async run(): Promise<any> {

    const { args, flags } = await this.parse(##__RESOURCE_CLASS__##Index)

    const id = args.id

    const action = await promptAction(id)
    const { deprecated } = triggers[action]
    if (deprecated) this.warn(deprecated.message)
    const value = await promptValue(triggers[action])

    const fields = [] as string[]

    const res = await exec('##__RESOURCE_TYPE__##', id, action, { ...flags, value }, fields)

    this.log()
    this.printOutput(res, flags)

    this.successMessage('##__RESOURCE_NAME__##', action, res.id)

    return res

  }


}
