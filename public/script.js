const form = document.getElementById('newsForm');
const resultDiv = document.getElementById('result');
const submitBtn = document.getElementById('submitBtn');
const btnText = document.getElementById('btnText');
const loading = document.getElementById('loading');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const url = document.getElementById('url').value.trim();
  const text = document.getElementById('text').value.trim();

  if (!url && !text) {
    alert('Please enter a URL or paste text.');
    return;
  }

  submitBtn.disabled = true;
  btnText.classList.add('hidden');
  loading.classList.remove('hidden');
  resultDiv.classList.add('hidden');

  try {
    const res = await fetch('/api/assess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: url || null, text: text || null })
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.error || 'Analysis failed');

    let color = data.score >= 80 ? '#4CAF50' :
                data.score >= 60 ? '#8BC34A' :
                data.score >= 40 ? '#FFC107' : '#F44336';

    resultDiv.innerHTML = `
      <h2>${data.title}</h2>
      <div class="score-circle" style="background:${color}">
        ${data.score}<small style="font-size:1.5rem">/100</small>
      </div>
      <div class="verdict" style="color:${color}">${data.verdict}</div>
      <div class="explanation">${data.explanation}</div>
    `;

    resultDiv.classList.remove('hidden');
  } catch (err) {
    resultDiv.innerHTML = `<div style="color:#F44336; font-weight:bold;">Error: ${err.message}</div>`;
    resultDiv.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    btnText.classList.remove('hidden');
    loading.classList.add('hidden');
  }
});