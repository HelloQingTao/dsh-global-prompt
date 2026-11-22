/**
 * Build faces for the @zfgcta/dsh-global-prompt bundle.
 *
 * Two artifacts, mirroring the harness client-bundle contract so the shell's
 * `__ModuleLoader__` can load them:
 * - lib/index.js  — the Node host plugin (ESM, node builtins only).
 * - lib/client.js — the browser settings-section plugin (CJS factory wrapped
 *   in `window.__ModuleLoader__.load(...)`; platform modules are externals
 *   resolved through the shell's frozen module table).
 */
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { basename, dirname, resolve as resolvePath, sep } from 'node:path'
import { transform } from 'lightningcss'
import type { UserConfig } from 'tsdown'

// Mirror of the shell's frozen client module table (function `rM()` in
// dsh-web-frontend dist assets/index-5SrrfWpU.js, verified on dsh
// 0.2.0-rc.2). These are the ONLY specifiers `require()` can resolve inside a
// client bundle; everything else must inline or fail at boot.
const PLATFORM_MODULES = [
  'react',
  'react/jsx-runtime',
  'react-dom',
  'react-dom/client',
  '@deepseek-ai/cordis',
  '@deepseek-ai/dsh-client-store',
  '@deepseek-ai/dsh-client-ui-slots',
  '@deepseek-ai/dsh-client-ui-primitives',
  '@deepseek-ai/dsh-client-ui-dockkit',
] as const

// CSS Modules compiled by lightningcss inside the bundle (same approach as the
// harness preset's dsh-css-modules-inline plugin): importing `x.module.css`
// yields the hashed class map, and the css text auto-injects one
// <style data-plugin> tag at factory execution.
const CSS_VIRTUAL_PREFIX = '\0dsh-css:'
const CSS_VIRTUAL_SUFFIX = '.mjs'

// Must equal package.json `name`: the module loader keys bundles by package
// name, and a bundle registering under a different id fails to load.
const PLUGIN_ID = '@zfgcta/dsh-global-prompt'

function sourceAssetPath(source: string, importer: string): string {
  const emitted = resolvePath(dirname(importer), source)
  if (existsSync(emitted)) return emitted
  const marker = `${sep}lib${sep}types${sep}`
  const boundary = emitted.indexOf(marker)
  if (boundary < 0) return emitted
  return resolvePath(emitted.slice(0, boundary), 'src', emitted.slice(boundary + marker.length))
}

interface CssModulesPlugin {
  name: string
  resolveId(source: string, importer: string | undefined): string | null
  load(this: { addWatchFile(file: string): void }, id: string): Promise<string | null>
}

const cssModulesInlinePlugin: CssModulesPlugin = {
  name: '@zfgcta/dsh-global-prompt: css-modules-inline',
  resolveId(source, importer) {
    if (!source.endsWith('.module.css')) return null
    const abs = importer !== undefined ? sourceAssetPath(source, importer) : source
    return CSS_VIRTUAL_PREFIX + abs + CSS_VIRTUAL_SUFFIX
  },
  async load(virtualId) {
    if (!virtualId.startsWith(CSS_VIRTUAL_PREFIX)) return null
    const fileId = virtualId.slice(CSS_VIRTUAL_PREFIX.length, -CSS_VIRTUAL_SUFFIX.length)
    this.addWatchFile(fileId)
    const source = await readFile(fileId)
    const { code, exports: cssExports } = transform({
      filename: fileId,
      code: source,
      cssModules: { pattern: '[hash]_[local]' },
      minify: true,
    })
    const classMap: Record<string, string> = {}
    for (const [local, exp] of Object.entries(cssExports ?? {})) classMap[local] = exp.name
    return [
      `const css = ${JSON.stringify(code.toString())};`,
      `const tagId = ${JSON.stringify(`${PLUGIN_ID}/${basename(fileId)}`)};`,
      'if (typeof document !== \'undefined\' && document.querySelector(\'style[data-plugin-css=\' + JSON.stringify(tagId) + \']\') === null) {',
      '  const tag = document.createElement(\'style\');',
      `  tag.dataset.plugin = ${JSON.stringify(PLUGIN_ID)};`,
      '  tag.dataset.pluginCss = tagId;',
      '  tag.textContent = css;',
      '  document.head.appendChild(tag);',
      '}',
      `export default ${JSON.stringify(classMap)};`,
    ].join('\n')
  },
}

const nodeLib: UserConfig = {
  name: '@zfgcta/dsh-global-prompt/lib',
  entry: { index: 'src/index.ts' },
  outDir: 'lib',
  format: ['esm'],
  platform: 'node',
  target: 'es2022',
  dts: false,
  clean: false,
  fixedExtension: false,
}

const clientBundle: UserConfig = {
  name: '@zfgcta/dsh-global-prompt/client',
  entry: { client: 'src/client/index.tsx' },
  outDir: 'lib',
  format: ['cjs'],
  platform: 'browser',
  dts: false,
  // No source maps in the shipped bundle: they embed absolute local paths.
  sourcemap: false,
  clean: false,
  external: [...PLATFORM_MODULES],
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'production'),
    'import.meta.env.MODE': JSON.stringify(process.env.NODE_ENV ?? 'production'),
    'import.meta.env': JSON.stringify({ MODE: process.env.NODE_ENV ?? 'production' }),
  },
  noExternal: (id: string) => (PLATFORM_MODULES.includes(id as never) ? undefined : true),
  plugins: [cssModulesInlinePlugin] as unknown as NonNullable<UserConfig['plugins']>,
  outputOptions: {
    entryFileNames: 'client.js',
    intro: 'var module = { exports: {} }; var exports = module.exports;',
    banner: `window.__ModuleLoader__.load({ id: ${JSON.stringify(PLUGIN_ID)}, factory: (require) => {`,
    footer: 'return module.exports; } });',
  },
}

export default [nodeLib, clientBundle]
