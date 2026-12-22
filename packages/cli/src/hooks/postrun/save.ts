import { existsSync, readdirSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import type { Hook } from '@oclif/core'
import kebabCase from 'lodash.kebabcase'
import { ConfigParams, configParam } from '../../config'
import { maskArgs, maskResult, maskSavedSecrets, privateDir, writePrivateFile } from '../../private'


const hook: Hook<'postrun'> = async function (opts) {

  // Do not save fake commands output
  if (opts.Command.id?.toLowerCase().endsWith('noc')) return
  if (opts.Command.name?.toLowerCase().endsWith('noc')) return

  const saveDir = join(opts.config.dataDir, 'results')
  const commDir = join(opts.config.dataDir, 'commands')

  if (opts.result || existsSync(saveDir)) privateDir(saveDir)
  privateDir(commDir)
  // The applications saved by an older CLI are readable by other users
  const appsDir = join(opts.config.configDir, 'applications')
  if (existsSync(appsDir)) privateDir(appsDir)
  maskSavedSecrets(commDir, saveDir)

  // Save last results
  if (opts.result) {

    const filePath = join(saveDir, kebabCase(opts.Command.name) + '.last.json')

    try {
      writePrivateFile(filePath, maskResult(opts.result))
    } catch (_error) {
      this.warn(`Error saving ouput for command ${opts.Command.name}`)
    }

  }


  // Save last command
  if (opts.argv && (opts.argv.length > 0)) {

    const tstamp = new Date().toISOString()
    const date = tstamp.substring(0, tstamp.indexOf('T'))

    const filePath = join(commDir, date + '_command.list')
    const data = ['>', opts.Command.id, ...maskArgs(opts.argv, opts.Command)]

    writePrivateFile(filePath, `${data.join(' ')}\n`, { append: true })

    deleteOldFiles(commDir)

  }

}

export default hook



const deleteOldFiles = (dir: string): void => {

  const files = readdirSync(dir).filter((f: string) => {

    const today = new Date()
    const fday = new Date(f.substr(0, 10))
    const diffday = Math.floor((today.getTime() - fday.getTime()) / 1000 / 60 / 60 / 24)

    return (diffday > Number(configParam(ConfigParams.commandRetention)))

  })

  if (files && (files.length > 0)) files.forEach(f => { unlinkSync(join(dir, f)) })

}
