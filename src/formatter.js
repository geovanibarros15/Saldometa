function formatCurrency(value, currency = 'BRL') {
  return value.toLocaleString('pt-BR', { style: 'currency', currency });
}

function buildReport(accounts) {
  const now = new Date().toLocaleString('pt-BR', { timeZone: process.env.TZ || 'America/Sao_Paulo' });

  if (!accounts.length) {
    return `📊 *Relatório Meta Ads*\n${now}\n\nNenhuma conta encontrada.`;
  }

  const lines = accounts.map((acc) => {
    const currency = acc.currency || 'BRL';
    let line = `*${acc.name}*\n`;
    line += `  Status: ${acc.status}\n`;

    if (acc.remaining !== null) {
      // Conta com limite de gasto (spend cap) — crédito
      line += `  Limite total: ${formatCurrency(acc.spendCap, currency)}\n`;
      line += `  Gasto: ${formatCurrency(acc.amountSpent, currency)}\n`;
      line += `  Restante: ${formatCurrency(acc.remaining, currency)}`;
    } else {
      // Conta pré-paga — saldo direto
      line += `  Saldo: ${formatCurrency(acc.balance, currency)}`;
    }

    return line;
  });

  const total = accounts.reduce((sum, acc) => {
    const val = acc.remaining !== null ? acc.remaining : acc.balance;
    return sum + val;
  }, 0);

  return [
    `📊 *Relatório de Saldo — Meta Ads*`,
    `🕐 ${now}`,
    ``,
    lines.join('\n\n'),
    ``,
    `━━━━━━━━━━━━━━━━━━━━`,
    `💰 *Total disponível: ${formatCurrency(total)}*`,
  ].join('\n');
}

module.exports = { buildReport };
