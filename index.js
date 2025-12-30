const { default: makeWASocket, useMultiFileAuthState } = require("@whiskeysockets/baileys")
const P = require("pino")
const qrcode = require("qrcode-terminal")

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("./session")

  const sock = makeWASocket({ auth: state, logger: P({ level: "silent" }) })
  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("connection.update", ({ connection, qr }) => {
    if (qr) qrcode.generate(qr, { small: true })
    if (connection === "open") console.log("✅ WhatsApp connected!")
    if (connection === "close") console.log("❌ Connection closed, reconnecting...") 
  })

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message || msg.key.fromMe) return
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text
    if (!text) return

    const from = msg.key.remoteJid
    if (text === ".menu") await sock.sendMessage(from, { text: "🤖 KINGATHUR BOT\n.menu\n.ping" })
    if (text === ".ping") await sock.sendMessage(from, { text: "Pong 🏓" })
  })
}

startBot()
