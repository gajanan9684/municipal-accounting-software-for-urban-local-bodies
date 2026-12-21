/* The v0.7.0 interface runs against synthetic browser data in this public preview. */
(() => {
  'use strict';
  const originalFetch = window.fetch.bind(window);
  const stateKey = 'municipal-v7-synthetic-preview';
  const base = originalFetch('/demo-state.json').then(r => r.json());
  let state;
  async function getState() {
    if (state) return state;
    const sample = await base;
    try {
      const saved = JSON.parse(sessionStorage.getItem(stateKey));
      state = saved && Array.isArray(saved.data?.journals) ? saved : sample;
    } catch { state = sample; }
    return state;
  }
  const reply = (value, status = 200) => Promise.resolve(new Response(JSON.stringify(value), {
    status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'}
  }));
  const iso = () => new Date().toLocaleDateString('en-CA', {timeZone: 'Asia/Kolkata'});
  window.fetch = async function(input, options = {}) {
    const path = typeof input === 'string' ? new URL(input, location.href).pathname : new URL(input.url).pathname;
    if (!path.startsWith('/api/')) return originalFetch(input, options);
    const s = await getState();
    if (path === '/api/status') return reply(s.status);
    if (path === '/api/data') return reply(s.data);
    if (path === '/api/action') {
      let request;
      try { request = JSON.parse(options.body || '{}'); } catch { return reply({error:'Invalid sample entry.'},400); }
      if (request.action !== 'journal.post') return reply({error:'This action needs the desktop application. The web preview currently supports sample journal posting.'},400);
      const p = request.payload || {};
      if (!/^\d{4}-\d\d-\d\d$/.test(p.date) || p.date > iso() || !Array.isArray(p.lines) || p.lines.length < 2 || p.lines.length > 100 ||
          !new Set(['General Fund','Education Fund','Transport Fund','Water Supply and Sewerage Fund','General Provident Fund','Pension Fund','Tree Authority Fund','Salary Reserve Fund','Woman and Child Welfare Fund','Economically Weaker Section Fund','Sinking Fund']).has(p.fund) ||
          typeof p.narrative !== 'string' || !p.narrative.trim() || p.narrative.length > 1000)
        return reply({error:'Enter a valid date, fund, narration and balanced lines.'},400);
      let debit = 0, credit = 0;
      for (const l of p.lines) {
        if (!s.data.heads.some(h => h.code === l.code && h.verified) ||
            !Number.isSafeInteger(l.debit) || !Number.isSafeInteger(l.credit) ||
            !((l.debit > 0 && l.credit === 0) || (l.credit > 0 && l.debit === 0)))
          return reply({error:'Each line needs one verified head and one positive debit or credit.'},400);
        debit += l.debit; credit += l.credit;
      }
      if (debit !== credit || !debit) return reply({error:'Debits and credits must balance.'},400);
      const id = crypto.randomUUID();
      const number = 'DEMO-JV-' + String(s.data.journals.length + 1).padStart(5,'0');
      const journal = {id,number,date:p.date,fund:p.fund,department:p.department || 'All departments',narrative:p.narrative.trim(),source:null,reversed_by:null,created_by:s.status.actor.id,scheme_id:null};
      s.data.journals.push(journal);
      for (const line of p.lines) s.data.lines.push({id:s.data.lines.length+1,journal_id:id,code:line.code,debit:line.debit,credit:line.credit,bank_account_id:null});
      sessionStorage.setItem(stateKey,JSON.stringify(s));
      return reply({ok:true,result:{id,number},data:s.data});
    }
    if (path === '/api/review') return reply({error:'The full financial review requires the desktop service.'},400);
    return reply({error:'This feature requires the desktop application. This public preview uses synthetic browser data.'},400);
  };
  document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = [
      '.demo-ribbon{position:fixed;inset:0 0 auto 0;z-index:50;display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap;padding:8px 18px;background:#0e2b25;color:#eef4ec;border-bottom:1px solid #355f4e;font-size:12px;line-height:1.3}',
      '.demo-ribbon strong{letter-spacing:.08em;font-size:10px;padding:2px 7px;border-radius:999px;background:#d9e6c7;color:#1b3b30;white-space:nowrap}',
      '.demo-ribbon span{color:#c9d8c6;flex:1;min-width:200px}',
      '.demo-ribbon button{padding:5px 11px;border-radius:6px;border:1px solid #6e917e;background:#1d4b40;color:#f3f7f2;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap}',
      '.demo-ribbon button:hover{background:#286153}',
      'body.has-demo-ribbon .shell{padding-top:var(--demo-ribbon-h,40px)}',
      'body.has-demo-ribbon .sidebar{top:var(--demo-ribbon-h,40px)}',
      'body.has-demo-ribbon .signin{min-height:calc(100vh - var(--demo-ribbon-h,40px));margin-top:var(--demo-ribbon-h,40px)}',
      '@media print{.demo-ribbon{display:none!important}body.has-demo-ribbon .shell{padding-top:0!important}}'
    ].join('\n');
    document.head.appendChild(style);
    const banner = document.createElement('div');
    banner.className = 'demo-ribbon';
    banner.innerHTML = '<strong>V0.7.0 WEB PREVIEW</strong><span>Original desktop interface · synthetic sample data · journal posting available in this browser</span><button type="button">Reset sample</button>';
    banner.querySelector('button').addEventListener('click', () => {
      sessionStorage.removeItem(stateKey);
      location.reload();
    });
    document.body.prepend(banner);
    document.body.classList.add('has-demo-ribbon');
    const syncHeight = () => {
      document.documentElement.style.setProperty('--demo-ribbon-h', banner.offsetHeight + 'px');
    };
    syncHeight();
    window.addEventListener('resize', syncHeight);
  });
})();
