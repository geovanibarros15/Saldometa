const axios = require('axios');

const GRAPH_URL = 'https://graph.facebook.com/v20.0';
const TOKEN = process.env.META_ACCESS_TOKEN;
const BUSINESS_ID = process.env.META_BUSINESS_ID;

const ACCOUNT_STATUS = {
  1: 'Ativa',
  2: 'Desativada',
  3: 'Sem Saldo',
  7: 'Arquivada',
  9: 'Pendente',
  100: 'Pendente Revisão',
  101: 'Desativada pelo Facebook',
  201: 'Transferida',
};

async function fetchAdAccounts() {
  const fields = 'name,account_id,balance,currency,account_status,spend_cap,amount_spent';

  let url;
  if (BUSINESS_ID) {
    url = `${GRAPH_URL}/${BUSINESS_ID}/owned_ad_accounts?fields=${fields}&limit=100&access_token=${TOKEN}`;
  } else {
    url = `${GRAPH_URL}/me/adaccounts?fields=${fields}&limit=100&access_token=${TOKEN}`;
  }

  const accounts = [];

  while (url) {
    const { data } = await axios.get(url);
    accounts.push(...(data.data || []));
    url = data.paging?.next || null;
  }

  return accounts.map((acc) => {
    const balance = parseFloat(acc.balance || 0) / 100;
    const spendCap = acc.spend_cap ? parseFloat(acc.spend_cap) / 100 : null;
    const amountSpent = acc.amount_spent ? parseFloat(acc.amount_spent) / 100 : null;
    const remaining = spendCap !== null && amountSpent !== null ? spendCap - amountSpent : null;

    return {
      id: acc.account_id,
      name: acc.name,
      currency: acc.currency,
      status: ACCOUNT_STATUS[acc.account_status] || `Status ${acc.account_status}`,
      balance,
      spendCap,
      amountSpent,
      remaining,
    };
  });
}

module.exports = { fetchAdAccounts };
