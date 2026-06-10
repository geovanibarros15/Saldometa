require('dotenv').config();
const cron = require('node-cron');
const { fetchAdAccounts } = require('./services/metaAds');
const { sendReport } = require('./services/whatsapp');
const { buildReport } = require('./formatter');

async function run() {
  console.log('[SaldoMeta] Buscando contas de anúncio...');
  try {
    const accounts = await fetchAdAccounts();
    console.log(`[SaldoMeta] ${accounts.length} conta(s) encontrada(s)`);
    const message = buildReport(accounts);
    console.log('\n' + message + '\n');
    await sendReport(message);
  } catch (err) {
    const msg = `❌ Erro ao buscar saldos Meta Ads:\n${err.response?.data?.error?.message || err.message}`;
    console.error(msg);
    await sendReport(msg).catch(() => {});
  }
}

const schedule = process.env.CRON_SCHEDULE || '0 8 * * *';
const tz = process.env.TZ || 'America/Sao_Paulo';

console.log(`[SaldoMeta] Agendado para: "${schedule}" (${tz})`);
cron.schedule(schedule, run, { timezone: tz });

// Executa imediatamente ao iniciar (útil para testar)
if (process.argv.includes('--now')) {
  run();
}
