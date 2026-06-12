import { TelegramClient } from 'telegram'
import { StringSession } from 'telegram/sessions/index.js'
import { CustomFile } from 'telegram/client/uploads.js'

declare global {
  // Dev rejimida hot-reload paytida bitta ulanishni saqlab qolish uchun
  var _tgClient: TelegramClient | undefined
}

export async function getTelegramClient(): Promise<TelegramClient> {
  const apiId = Number(process.env.TELEGRAM_API_ID)
  const apiHash = process.env.TELEGRAM_API_HASH
  const session = process.env.TELEGRAM_SESSION

  if (!apiId || !apiHash) {
    throw new Error("Telegram sozlanmagan: .env faylida TELEGRAM_API_ID va TELEGRAM_API_HASH to'ldiring")
  }
  if (!session) {
    throw new Error("TELEGRAM_SESSION bo'sh: `npm run telegram:login` buyrug'i bilan session oling")
  }

  if (!global._tgClient) {
    global._tgClient = new TelegramClient(new StringSession(session), apiId, apiHash, {
      connectionRetries: 3,
    })
  }
  if (!global._tgClient.connected) {
    await global._tgClient.connect()
  }
  return global._tgClient
}

/**
 * Userbot orqali PDF chekni yuboradi.
 * recipient — @username, telefon raqam yoki Telegram ID
 */
export async function sendPdfViaUserbot(
  recipient: string,
  pdf: Buffer,
  fileName: string,
  caption: string
) {
  const client = await getTelegramClient()

  const normalized = recipient.trim().replace(/^@/, '')
  const target = /^-?\d+$/.test(normalized) ? Number(normalized) : normalized

  const entity = await client.getEntity(target)

  await client.sendFile(entity, {
    file: new CustomFile(fileName, pdf.length, '', pdf),
    caption,
    forceDocument: true,
  })
}
