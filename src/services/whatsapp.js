const axios = require('axios');

const BASE_URL = process.env.EVOLUTION_API_URL;
const API_KEY = process.env.EVOLUTION_API_KEY;
const INSTANCE = process.env.EVOLUTION_INSTANCE;

const client = axios.create({
  baseURL: `${BASE_URL}/message`,
  headers: { apikey: API_KEY },
});

async function sendText(number, text) {
  await client.post(`/sendText/${INSTANCE}`, {
    number,
    text,
    delay: 0,
  });
}

async function sendReport(text) {
  const recipients = (process.env.WHATSAPP_RECIPIENTS || '').split(',').map((n) => n.trim()).filter(Boolean);

  if (!recipients.length) {
    console.warn('[WhatsApp] Nenhum destinatário configurado em WHATSAPP_RECIPIENTS');
    return;
  }

  for (const number of recipients) {
    try {
      await sendText(number, text);
      console.log(`[WhatsApp] Mensagem enviada para ${number}`);
    } catch (err) {
      console.error(`[WhatsApp] Falha ao enviar para ${number}:`, err.response?.data || err.message);
    }
  }
}

module.exports = { sendReport };
