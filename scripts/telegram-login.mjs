// Telegram userbot uchun session string olish skripti.
// Ishlatish: npm run telegram:login
// Oldin .env faylida TELEGRAM_API_ID va TELEGRAM_API_HASH to'ldirilgan bo'lishi kerak
// (https://my.telegram.org -> API development tools dan olinadi).

import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline/promises'
import { TelegramClient } from 'telegram'
import { StringSession } from 'telegram/sessions/index.js'

const envPath = path.resolve(process.cwd(), '.env')
const env = Object.fromEntries(
  fs
    .readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=')
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()]
    })
)

const apiId = Number(env.TELEGRAM_API_ID)
const apiHash = env.TELEGRAM_API_HASH

if (!apiId || !apiHash) {
  console.error("Xato: .env faylida TELEGRAM_API_ID va TELEGRAM_API_HASH to'ldirilmagan.")
  console.error('https://my.telegram.org saytidan API ID va API Hash oling.')
  process.exit(1)
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
const client = new TelegramClient(new StringSession(''), apiId, apiHash, { connectionRetries: 3 })

await client.start({
  phoneNumber: () => rl.question('Telefon raqam (+998...): '),
  password: () => rl.question('2FA parol (agar yoqilgan bo\'lsa): '),
  phoneCode: () => rl.question('Telegramga kelgan kod: '),
  onError: (err) => console.error('Xato:', err.message),
})

const session = client.session.save()
console.log('\nMuvaffaqiyatli! Quyidagi qatorni .env fayliga yozing:\n')
console.log(`TELEGRAM_SESSION=${session}`)

// .env ga avtomatik yozish
const content = fs.readFileSync(envPath, 'utf8')
const updated = content.match(/^TELEGRAM_SESSION=/m)
  ? content.replace(/^TELEGRAM_SESSION=.*$/m, `TELEGRAM_SESSION=${session}`)
  : content.trimEnd() + `\nTELEGRAM_SESSION=${session}\n`
fs.writeFileSync(envPath, updated)
console.log('\n.env fayliga avtomatik yozildi ✓')

await client.disconnect()
rl.close()
process.exit(0)
