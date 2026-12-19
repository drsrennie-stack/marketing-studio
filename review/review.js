/* Shared review page engine. A page folder holds index.html (a short stub), review.json and media/.
   Reviewers mark each item, add notes, and press Send. Answers go to the Review Inbox Google Sheet
   through the Apps Script web app, and a draft is kept in this browser until it is sent. */
{
const CFG = window.REVIEW_CONFIG || {};
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};

async function start(){
  const root = document.getElementById('review');
  let P;
  try { P = await (await fetch('review.json', {cache:'no-cache'})).json(); }
  catch(e){ root.innerHTML = '<p role="alert">This review page could not load. Please refresh, or tell ' + esc(CFG.owner || 'the sender') + '.</p>'; return; }
  const owner = P.owner || CFG.owner || 'the sender';
  const KEY = 'review-draft:' + P.slug;
  document.documentElement.dataset.brand = P.brand || 'neutral';
  document.title = P.title + (P.business ? ' · ' + P.business : '');
  const choices = P.choices || ['Approve', 'Changes'];
  const groups = [...new Set(P.items.map(x => x.group || ''))];
  const media = it => (it.media || []).map(m => m.type === 'video'
    ? `<figure><video controls playsinline preload="none" ${m.poster ? `poster="${esc(m.poster)}"` : ''} aria-label="${esc(it.title)} video"><source src="${esc(m.src)}" type="video/mp4"></video>${m.label ? `<figcaption>${esc(m.label)}</figcaption>` : ''}</figure>`
    : `<figure><img src="${esc(m.src)}" alt="${esc(m.alt || it.title)}" loading="lazy">${m.label ? `<figcaption>${esc(m.label)}</figcaption>` : ''}</figure>`).join('');
  const card = it => `<article id="card-${esc(it.id)}"${P.ratio ? ` style="--ratio:${esc(P.ratio)}"` : ''}>
    ${it.media && it.media.length ? `<div class="media">${media(it)}</div>` : ''}
    <div class="info">${it.date ? `<div class="date">${esc(it.date)}</div>` : ''}<h3>${esc(it.title)}</h3>${it.description ? `<p>${esc(it.description)}</p>` : ''}
    ${it.more ? `<details><summary>${esc(it.moreLabel || P.moreLabel || 'More')}</summary><p>${esc(it.more)}</p></details>` : ''}
    <fieldset><legend>Your call on ${esc(it.title)}</legend>${choices.map((c,i) => `<label class="choice"><input type="radio" name="c-${esc(it.id)}" id="c-${esc(it.id)}-${i}" value="${esc(c)}"><span>${esc(c)}</span></label>`).join('')}</fieldset>
    <label class="t" for="n-${esc(it.id)}">Notes or changes</label><textarea id="n-${esc(it.id)}"></textarea></div></article>`;

  root.innerHTML = `
  <header class="top">${P.logo ? `<img src="${esc(P.logo)}" alt="${esc(P.business || '')}">` : `<p class="biz">${esc(P.business || '')}</p>`}
    <h1>${esc(P.title)}</h1><p class="intro">${esc(P.intro || '')}</p></header>
  <div class="bar"><div class="in"><span id="count" aria-live="polite"></span><div class="meter" aria-hidden="true"><span id="meter"></span></div><a class="jump" href="#send">Go to Send</a></div></div>
  <main id="main">
    ${P.tips ? `<section class="tips" aria-labelledby="tips-h"><h2 id="tips-h">${esc(P.tips.title)}</h2>${P.tips.text ? `<p>${esc(P.tips.text)}</p>` : ''}<ul>${(P.tips.list || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
    ${groups.map((g,gi) => `<section aria-labelledby="g${gi}">${g ? `<h2 id="g${gi}">${esc(g)}</h2>` : `<h2 id="g${gi}" class="sr">Items</h2>`}<div class="grid">${P.items.filter(x => (x.group || '') === g).map(card).join('')}</div></section>`).join('')}
    <section class="send" id="send" aria-labelledby="send-h" tabindex="-1"><h2 id="send-h">Send your review to ${esc(owner)}</h2>
      <label class="t" for="who">Your name</label><input type="text" id="who" autocomplete="name">
      <label class="t" for="overall">Anything else?</label><textarea id="overall"></textarea>
      <div class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input type="text" id="website" tabindex="-1" autocomplete="off"></div>
      <div class="row"><button type="button" id="sendBtn">Send to ${esc(owner)}</button><button type="button" class="alt" id="copyBtn">Copy my answers</button></div>
      <div class="status" id="status" role="status" aria-live="polite"></div>
      <div id="receipt"></div>
    </section>
  </main>
  <footer>${esc(P.footer || P.business || '')}</footer>`;

  // Dates go out with non-breaking spaces so Google Sheets keeps them as text, not a guessed calendar date.
  const collect = () => P.items.map(it => {
    const c = document.querySelector(`input[name="c-${CSS.escape(it.id)}"]:checked`);
    return { id: it.id, date: (it.date || '').replace(/ /g, '\u00A0'), title: it.title, choice: c ? c.value : '', notes: $('n-' + it.id).value.trim() };
  });
  const save = () => store.set(KEY, { who: $('who').value, overall: $('overall').value, items: collect() });
  const refresh = () => {
    const r = collect(), d = r.filter(x => x.choice).length;
    $('count').textContent = `${d} of ${r.length} reviewed`;
    $('meter').style.width = (r.length ? d / r.length * 100 : 0) + '%';
    r.forEach(x => { const a = $('card-' + x.id); if (a) a.classList.toggle('done', !!x.choice); });
  };
  // Put back an unsent draft and the reviewer's name.
  const draft = store.get(KEY);
  $('who').value = (draft && draft.who) || store.get('review-name') || '';
  if (draft) {
    $('overall').value = draft.overall || '';
    (draft.items || []).forEach(x => {
      const n = $('n-' + x.id); if (n) n.value = x.notes || '';
      const i = choices.indexOf(x.choice); if (i > -1) { const r = $(`c-${x.id}-${i}`); if (r) r.checked = true; }
    });
  }
  refresh();
  root.addEventListener('input', () => { refresh(); save(); });
  root.addEventListener('change', () => { refresh(); save(); });
  document.addEventListener('play', e => document.querySelectorAll('video').forEach(v => { if (v !== e.target) v.pause(); }), true);

  const asText = () => {
    const who = $('who').value.trim(), o = $('overall').value.trim();
    return `${P.title} review${who ? ' from ' + who : ''}\n\n` + collect().map(x => `${x.date ? x.date + ' ' : ''}${x.title}: ${x.choice || 'Not marked'}${x.notes ? '. ' + x.notes : ''}`).join('\n') + (o ? `\n\nOther notes: ${o}` : '');
  };
  const say = (msg, kind) => { const s = $('status'); s.textContent = msg; s.className = 'status ' + (kind || ''); };

  $('copyBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(asText()); say(`Copied. Paste it into a text or email to ${owner}.`, 'ok'); }
    catch(e) { say('Copy did not work in this browser. Select your answers and copy them by hand.', 'bad'); }
  });

  $('sendBtn').addEventListener('click', async () => {
    const items = collect(), who = $('who').value.trim(), overall = $('overall').value.trim();
    if (!items.some(x => x.choice || x.notes) && !overall) { say('Mark at least one item first.', 'bad'); return; }
    if (!who) { say('Please add your name so ' + owner + ' knows who sent it.', 'bad'); $('who').focus(); return; }
    if (!CFG.endpoint) { say(`Sending is not switched on yet. Press Copy my answers and text them to ${owner}.`, 'bad'); return; }
    store.set('review-name', who);
    const btn = $('sendBtn'); btn.disabled = true; say('Sending...');
    const body = JSON.stringify({ business: P.business || '', page: P.slug, pageTitle: P.title, reviewer: who, overall, items, website: $('website').value, link: location.href.split('#')[0] });
    try {
      const res = await fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || 'not saved');
      const t = new Date().toLocaleString([], { weekday:'short', month:'short', day:'numeric', hour:'numeric', minute:'2-digit' });
      say(`Sent. ${owner} has your review.`, 'ok');
      $('receipt').innerHTML = `<div class="receipt"><strong>Received ${esc(t)}.</strong> ${items.filter(x => x.choice === 'Approve').length} approved, ${items.filter(x => x.choice && x.choice !== 'Approve').length} with changes. You can change your answers and send again at any time; ${esc(owner)} will see the newest one.</div>`;
      store.set(KEY, null); try { localStorage.removeItem(KEY); } catch(e){}
    } catch(e) {
      say(`That did not send. Your answers are still here. Try again, or press Copy my answers and text them to ${owner}.`, 'bad');
    } finally { btn.disabled = false; }
  });
}
start();

/* Height sender for iframes (Kajabi) */
const sendHeight = () => { if (parent !== window) parent.postMessage({ id: 'review-page', height: document.documentElement.scrollHeight }, '*'); };
const ro = new ResizeObserver(sendHeight); ro.observe(document.body);
addEventListener('load', sendHeight); addEventListener('resize', sendHeight);
}
