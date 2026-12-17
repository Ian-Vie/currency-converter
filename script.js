const form = document.getElementById('converter-form');
const amountInput = document.getElementById('amount');
const fromSelect = document.getElementById('from-currency');
const toSelect = document.getElementById('to-currency');
const swapBtn = document.getElementById('swap-btn');
const chips = document.querySelectorAll('.chip');
const errorMsg = document.getElementById('error-msg');
const resultBox = document.getElementById('result-box');
const resultValue = document.getElementById('result-value');
const rateInfo = document.getElementById('rate-info');

const API_URL = 'https://open.er-api.com/v6/latest';

const currencies = {
  USD: 'US Dollar',
  BRL: 'Brazilian Real',
  EUR: 'Euro',
  GBP: 'British Pound',
  JPY: 'Japanese Yen',
  CAD: 'Canadian Dollar',
  AUD: 'Australian Dollar',
  CHF: 'Swiss Franc',
  CNY: 'Chinese Yuan',
  ARS: 'Argentine Peso'
};

function loadCurrencies() {
  Object.keys(currencies).forEach((code) => {
    fromSelect.add(new Option(code, code));
    toSelect.add(new Option(code, code));
  });

  fromSelect.value = 'USD';
  toSelect.value = 'BRL';
}

chips.forEach((chip) => {
  chip.addEventListener('click', () => {
    amountInput.value = chip.dataset.amount;
    convertCurrency();
  });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  convertCurrency();
});

swapBtn.addEventListener('click', () => {
  const temp = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = temp;

  if (!resultBox.classList.contains('hidden')) {
    convertCurrency();
  }
});

async function convertCurrency() {
  const amount = parseFloat(amountInput.value);
  const from = fromSelect.value;
  const to = toSelect.value;

  errorMsg.classList.add('hidden');
  resultBox.classList.add('hidden');

  if (isNaN(amount) || amount <= 0) {
    showError('Enter a valid amount.');
    return;
  }

  if (from === to) {
    resultValue.textContent = formatMoney(amount, to);
    rateInfo.textContent = `1 ${from} = 1 ${to}`;
    resultBox.classList.remove('hidden');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/${from}`);
    if (!res.ok) throw new Error('Network response was not ok');

    const data = await res.json();
    const rate = data.rates[to];
    if (!rate) throw new Error('Currency not supported');

    const converted = amount * rate;

    resultValue.textContent = formatMoney(converted, to);
    rateInfo.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;
    resultBox.classList.remove('hidden');
  } catch (err) {
    showError('Failed to fetch exchange rate. Try again.');
  }
}

function formatMoney(value, currencyCode) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode
  }).format(value);
}

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.classList.remove('hidden');
}

loadCurrencies();