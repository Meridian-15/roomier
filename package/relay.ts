/** Runs inside the locked room of a command (`box.ts`): carries its way out through the one file socket it has, counts what the command took, and ends the way the command ends. */
import { spawn } from 'node:child_process'
import { readdirSync, readFileSync, writeSync } from 'node:fs'
import { connect, createServer } from 'node:net'

/**
 * Seconds of processor time of all that ever ran in this room, but for ourselves. From outside nobody hears of it: the lock ends without handing it on.
 * In here it is simple: whoever has ended was counted to its parent or to number 1, so those that are there now have all of it between them.
 */
function busy(): number {
  let all = 0
  for (const n of readdirSync('/proc')) if (/^\d+$/.test(n)) try {
    const text = readFileSync(`/proc/${n}/stat`, 'utf8'), f = text.slice(text.lastIndexOf(')') + 2).split(' ')
    all += (+n === process.pid ? 0 : +f[11] + +f[12]) + +f[13] + +f[14]
  } catch {} // gone in the meantime
  return all / 100
}

const server = createServer(s => {
  const out = connect('/run/door.sock')
  s.pipe(out); out.pipe(s)
  s.on('error', () => out.destroy()); out.on('error', () => s.destroy())
})
server.listen(3128, '127.0.0.1', () => {
  const { COUNTS_ON, ...env } = process.env, [program, ...args] = process.argv.slice(2), child = spawn(program, args, { stdio: 'inherit', env })
  child.on('error', error => { console.error(error.message); process.exit(127) })
  child.on('exit', (code, signal) => {
    if (COUNTS_ON) try { writeSync(+COUNTS_ON, `busy ${busy()}\n`) } catch {}
    process.exit(code ?? (signal === 'SIGKILL' ? 137 : 143))
  })
})
