import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'

if (!existsSync('server/gen/reportParser.js')) {
  const built = spawnSync('npm', ['run', 'build:parser'], { stdio: 'inherit', shell: true })
  if (built.status !== 0) process.exit(built.status ?? 1)
}

const api = spawn(process.execPath, ['--experimental-sqlite', 'server/index.mjs'], {
  stdio: 'inherit',
  env: { ...process.env, PORT: '8787', BIMABOL_DB: 'data/bimabol.sqlite' },
})

const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js'], {
  stdio: 'inherit',
  env: process.env,
})

function stop() {
  api.kill()
  vite.kill()
}

api.on('exit', (code) => {
  if (code) {
    vite.kill()
    process.exit(code)
  }
})
vite.on('exit', (code) => {
  api.kill()
  process.exit(code ?? 0)
})
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
