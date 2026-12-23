# @commercelayer/cli-generator

Private workspace package, not published. It generates the parts of the CLI plugins that derive from the Commerce Layer API, driven by each plugin's `gen.config.ts`.

```sh
cl-generate                     # download the schema, update the snapshot, generate
cl-generate --local             # generate from the committed snapshot, offline
cl-generate --env <name>        # download from an environment declared in gen.config.ts
cl-generate --api-host <domain> # download from an explicit domain
cl-generate --api-version <v>   # download a specific schema version (OpenAPI only)
```

Plugins call it through their `generate` / `generate-local` scripts.

## Configuration

`gen.config.ts` (default export of `defineConfig({...})`):

| Field | |
| --- | --- |
| `name` | shown in the logs |
| `environments` | API domains by environment (`production` required when there is a `schema`); the OpenAPI schema is served by `data.<domain>`, the public resources by `core.<domain>` |
| `schema` | `{ kind, snapshot, extract }`: `kind` is `openapi` (the latest API version only) or `public-resources` (all the API versions, the schema `commercelayer-sdk` is generated from); `extract` reduces the downloaded document to what the plugin needs, which is what the committed `snapshot` holds |
| `outputs` | paths owned by the generator |
| `format` | paths to run `biome check --write` on after generating |
| `generate` | the generator, usually a preset |

## Presets

- `triggerCommands({ mode: 'per-resource' | 'single-resource', ... })`: one command and one spec per trigger attribute, plus the trigger list module. The `type` of the attribute in the schema decides whether the command takes a value (`-v`) or sends `true`. A trigger that the latest API version doesn't have is deprecated: its command warns the user, and is marked in the help, in the README and in the menus. Generated from `gen/templates/*.tpl` (used by `triggers` and `orders`).
- `resourceList({ output, name, resources })`: the resource list module, from a list the plugin builds from its SDK (used by `resources` and `provisioning`).
- `resourceTypes({ output })` with `extractResourceTypes`: the resource types of imports, exports and cleanups (the `resource_type` enums), tags (resources with a `tags` relationship) and links (types of a link's `item`), from the OpenAPI schema (used by `cli-core`, whose `clConfig` lists come from it).
