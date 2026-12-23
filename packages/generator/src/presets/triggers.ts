/**
 * Trigger commands: one oclif command (and spec) per trigger attribute of the
 * API resources, plus the trigger list module the commands import.
 *
 * - `per-resource` (triggers plugin): every resource with triggers gets a
 *   command folder `<commandsDir>/<resource>/` with an `index.ts` and one
 *   command per trigger, and a module `<triggersPath>/<resources>.ts`.
 * - `single-resource` (orders plugin): the triggers of one resource become
 *   commands in `<commandsDir>`, next to hand-written ones listed in `keep`,
 *   with a single module at `<triggersPath>`.
 *
 * The snapshot data is `Record<resource, Trigger[]>` (see extractTriggers).
 */
import { join } from 'node:path'
import snakeCase from 'lodash.snakecase'
import type { Context } from '../context'
import { generated, render } from '../context'
import type { Trigger, TriggerType } from '../schema'

const Inflector: any = require('inflector-js')

type Common = {
  commandsDir: string
  specsDir: string
  /** Indentation of the trigger entries in the generated trigger modules */
  indent: number
  /** Mocha timeout of the generated specs, in ms (default 15000) */
  specTimeout?: number
}

export type TriggerCommandsOptions =
  | (Common & {
      mode: 'per-resource'
      /** Folder of the per-resource trigger modules */
      triggersPath: string
      /** Template (name in the templates folder) rendered to `<commandsDir>/noc.ts` */
      nocTemplate?: string
    })
  | (Common & {
      mode: 'single-resource'
      resource: string
      /** File of the trigger module */
      triggersPath: string
      /** Hand-written entries of commandsDir / specsDir to preserve */
      keep?: { commands?: string[]; specs?: string[] }
    })

const flagValue = (type: TriggerType) => `value: Flags.${type}({
      char: 'v',
      description: 'the trigger attribute value',
      multiple: false,
      required: true,
    }),`

/** A text as the content of a single-quoted string literal: backslashes and quotes escaped */
const quote = (text: string): string => text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")

/** What the user is told when using a trigger that the latest API version doesn't have */
const deprecationMessage = ({ action, deprecated }: Trigger): string =>
  deprecated ? `The trigger ${action} is deprecated: it is only in the API version ${deprecated.versions.join(', ')}, not in the latest ones (from ${deprecated.since})` : ''

const triggersModule = (template: string, triggers: Trigger[], indent: number): string => {
  const pad = ' '.repeat(indent)
  const close = ' '.repeat(indent - 2)
  const entries = triggers
    .map(
      (t) => `${t.action}: {
${pad}action: '${t.action}',
${pad}trigger: '${t.trigger}',
${pad}type: '${t.type}',
${pad}description: '${quote(t.description)}',${t.deprecated ? `
${pad}deprecated: { since: '${t.deprecated.since}', versions: [${t.deprecated.versions.map((v) => `'${v}'`).join(', ')}], message: '${deprecationMessage(t)}' },` : ''}
${close}},`,
    )
    .join('\n\t')
  return generated(render(template, {}, { TRIGGERS: entries, ACTION: triggers.map((t) => `'${t.action}'`).join(' |\n\t') }))
}

/** Whether the trigger needs a value (-v), by the type of its attribute in the schema: a boolean one is sent as true */
const needsValue = ({ type }: Trigger): boolean => type !== 'boolean'

/** Shown in the help of the commands of the deprecated triggers, while it is hidden in all the others */
const flagApiVersion = (versions: string[]) => `'api-version': Flags.string({
      description: 'the Core API version of the request: this trigger is only in ${versions.join(', ')}',
      env: 'CL_CLI_API_VERSION',
    }),`

const flagPlaceholders = (trigger: Trigger) => ({
  FLAG_VALUE: [needsValue(trigger) ? flagValue(trigger.type) : '', trigger.deprecated ? flagApiVersion(trigger.deprecated.versions) : ''].filter(Boolean).join('\n    '),
  FLAGS_IMPORT: needsValue(trigger) || trigger.deprecated ? ', { Flags }' : '',
})

/** The description of a command, and what marks it as deprecated in the help and in the README */
const helpPlaceholders = ({ deprecated, type }: Trigger, command: string) => ({
  DESCRIPTION: deprecated ? `\`(deprecated since API version ${deprecated.since}) \${triggers[TRIGGER].description}\`` : 'triggers[TRIGGER].description',
  DEPRECATION: deprecated
    ? `

  static state = 'deprecated'

  static deprecationOptions = {
    message: triggers[TRIGGER].deprecated?.message,
  }

  static examples = [
    '$ commercelayer ${command} <id>${type === 'boolean' ? '' : ' -v <value>'}',
    '$ commercelayer ${command} <id>${type === 'boolean' ? '' : ' -v <value>'} --api-version ${deprecated.versions[deprecated.versions.length - 1]}',
  ]`
    : '',
})

/** The spec of a deprecated trigger also checks the warning */
const specWarningPlaceholder = ({ deprecated }: Trigger) => ({
  WARNING_CHECK: deprecated ? `\n    expect(ctx.stderr.replace(/[\\s›]+/g, ' ')).to.contain('is only in the API version ${deprecated.versions.join(', ')}')` : '',
})

const specName = (fileName: string) => fileName.replace(/\.ts$/, '.test.ts')

/** Spec placeholders for the trigger value: what the command is given, and what the API must receive */
const specValuePlaceholders = (trigger: Trigger) => {
  if (!needsValue(trigger)) return { TRIGGER_VALUE: 'true', TRIGGER_VALUE_ARGS: '' }
  return trigger.type === 'integer' ? { TRIGGER_VALUE: '500', TRIGGER_VALUE_ARGS: ", '-v', '500'" } : { TRIGGER_VALUE: "'vAlUe1'", TRIGGER_VALUE_ARGS: ", '-v', 'vAlUe1'" }
}

/** A snapshot written before the types were extracted would generate commands without values */
const checkTypes = (all: Record<string, Trigger[]>): void => {
  const untyped = Object.values(all).flat().find((t) => !t.type)
  if (untyped) throw new Error(`The snapshot has no type for ${untyped.trigger}: refresh it with cl-generate`)
}

export const triggerCommands =
  (options: TriggerCommandsOptions) =>
  (ctx: Context): void => {
    const all: Record<string, Trigger[]> = ctx.snapshot
    checkTypes(all)

    if (options.mode === 'per-resource') {
      ctx.clean(options.triggersPath)
      ctx.clean(options.commandsDir)
      ctx.clean(options.specsDir)

      const indexTpl = ctx.template('index')
      const actionTpl = ctx.template('action')
      const specTpl = ctx.template('spec')
      const triggersTpl = ctx.template('triggers')
      const specTimeout = String(options.specTimeout ?? 15000)

      for (const [resource, triggers] of Object.entries(all)) {
        const resType = Inflector.pluralize(resource)
        const resClass = Inflector.camelize(resource)

        ctx.write(join(options.triggersPath, `${resType}.ts`), triggersModule(triggersTpl, triggers, options.indent))
        ctx.log(`Updated ${resource} triggers`)

        const cmdDir = join(options.commandsDir, resource)
        const spcDir = join(options.specsDir, resource)
        ctx.mkdir(cmdDir)
        ctx.mkdir(spcDir)

        ctx.write(
          join(cmdDir, 'index.ts'),
          generated(render(indexTpl, { RESOURCE_NAME: resource.replace(/_/g, ' '), RESOURCE_TYPE: resType, RESOURCE_CLASS: resClass })),
        )

        for (const trigger of triggers) {
      const { action } = trigger
          const fileName = `${action}.ts`
          const command = render(
            actionTpl,
            { ACTION_ID: action, ACTION_NAME: Inflector.camelize(action), RESOURCE_NAME: resource, RESOURCE_TYPE: resType, RESOURCE_CLASS: resClass },
            { ...flagPlaceholders(trigger), ...helpPlaceholders(trigger, `${resource}:${action}`) },
          )
          ctx.write(join(cmdDir, fileName), generated(command))
          ctx.write(
            join(spcDir, specName(fileName)),
            generated(render(specTpl, { ACTION_ID: action, RESOURCE_NAME: resource, RESOURCE_TYPE: resType, SPEC_TIMEOUT: specTimeout, ...specValuePlaceholders(trigger), ...specWarningPlaceholder(trigger) })),
          )
        }
        ctx.log(`Created ${triggers.length} ${resource} command(s)`)
      }

      if (options.nocTemplate) ctx.write(join(options.commandsDir, 'noc.ts'), generated(ctx.template(options.nocTemplate)))
      return
    }

    const triggers = all[options.resource]
    if (!triggers) throw new Error(`The snapshot has no triggers for '${options.resource}'`)

    ctx.write(options.triggersPath, triggersModule(ctx.template('triggers'), triggers, options.indent))
    ctx.log(`Updated ${options.resource} triggers`)

    ctx.clean(options.commandsDir, options.keep?.commands)
    ctx.clean(options.specsDir, options.keep?.specs)

    const actionTpl = ctx.template('action')
    const specTpl = ctx.template('spec')
    const topic = Inflector.pluralize(options.resource)
    const specTimeout = String(options.specTimeout ?? 15000)

    for (const trigger of triggers) {
      const { action } = trigger
      const fileName = `${snakeCase(action)}.ts`
      ctx.write(join(options.commandsDir, fileName), generated(render(actionTpl, { ACTION_ID: action, ACTION_NAME: Inflector.camelize(action) }, { ...flagPlaceholders(trigger), ...helpPlaceholders(trigger, `${topic}:${action}`) })))
      ctx.write(
        join(options.specsDir, specName(fileName)),
        generated(render(specTpl, { ACTION_ID: action, SPEC_TIMEOUT: specTimeout, ...specValuePlaceholders(trigger), ...specWarningPlaceholder(trigger) })),
      )
    }
    ctx.log(`Created ${triggers.length} ${options.resource} command(s)`)
  }
