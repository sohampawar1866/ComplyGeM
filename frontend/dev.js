import { spawn } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

console.log('\x1b[36m%s\x1b[0m', '=====================================================')
console.log('\x1b[36m%s\x1b[0m', '  ComplyGeM Multi-Portal Development Runner')
console.log('\x1b[36m%s\x1b[0m', '  - Bidder Portal:     http://localhost:5173')
console.log('\x1b[36m%s\x1b[0m', '  - Officer Dashboard: http://localhost:5174')
console.log('\x1b[36m%s\x1b[0m', '=====================================================\n')

function runPortal(name, dir, color) {
  const child = spawn('npm', ['run', 'dev'], {
    cwd: path.join(__dirname, dir),
    shell: true,
    stdio: 'pipe',
  })

  child.stdout.on('data', (data) => {
    const lines = data.toString().trim().split('\n')
    for (const line of lines) {
      if (line) console.log(`${color}[${name}]\x1b[0m ${line}`)
    }
  })

  child.stderr.on('data', (data) => {
    const lines = data.toString().trim().split('\n')
    for (const line of lines) {
      if (line) console.error(`${color}[${name}]\x1b[0m \x1b[31m${line}\x1b[0m`)
    }
  })

  child.on('exit', (code) => {
    console.log(`${color}[${name}]\x1b[0m exited with code ${code}`)
  })

  return child
}

const bidder = runPortal('BIDDER-5173', 'bidder-portal', '\x1b[34m')
const officer = runPortal('OFFICER-5174', 'officer-dashboard', '\x1b[32m')

process.on('SIGINT', () => {
  bidder.kill('SIGINT')
  officer.kill('SIGINT')
  process.exit(0)
})

process.on('SIGTERM', () => {
  bidder.kill('SIGTERM')
  officer.kill('SIGTERM')
  process.exit(0)
})
