/* ZsRoom Reimagined · engine/zw-hud.js
 * Functional, responsive HTML HUD for world maps. It is separate from map
 * artwork: no HUD is ever painted into future plates. On OG maps it stays
 * hidden (the OG room keeps its painted HUD unchanged).
 */
(function(){
  'use strict';
  const ZW = window.ZW;
  const SLOTS = 8;
  const shell = document.getElementById('shell') || document.body;
  shell.insertAdjacentHTML('beforeend', `
<div id="zwHud" hidden>
  <div class="zwCard zwLoc"><b id="zwMapName"></b><span id="zwClock"></span></div>
  <div class="zwTop"><button id="zwBagBtn" type="button" aria-haspopup="dialog">Tas ✦</button></div>
  <div class="zwCard zwHotbar" id="zwHotbar" role="toolbar" aria-label="Hotbar"></div>
  <section id="zwBag" class="zwCard" role="dialog" aria-modal="true" aria-label="Tas Zila" hidden>
    <header><b>Tas Zila ♡</b><button id="zwBagClose" type="button">Tutup</button></header>
    <div id="zwBagList"></div>
    <p class="zwSmall">Barang di sini tersimpan di <code>zila-save-v2</code>.</p>
  </section>
</div>`);
  const $ = id => document.getElementById(id);
  let selected = 0;

  const fmtClock = c => { const m = Math.floor(c.minutes), h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0'); return 'Hari ' + c.day + ' · ' + String(h).padStart(2, '0') + ':' + mm; };
  function slotHTML(it, i){
    if (!it) return `<button type="button" class="zwSlot" data-i="${i}" aria-label="Slot kosong ${i + 1}"><i>${i + 1}</i></button>`;
    return `<button type="button" class="zwSlot${i === selected ? ' sel' : ''}" data-i="${i}" title="${it.name}" aria-label="${it.name}, ${it.qty}"><i>${i + 1}</i>${it.icon ? `<img alt="" src="${it.icon}">` : ''}<em>${it.qty > 1 ? it.qty : ''}</em></button>`;
  }
  function renderBar(){
    const items = ZW.inventory.list();
    $('zwHotbar').innerHTML = Array.from({length: SLOTS}, (_, i) => slotHTML(items[i], i)).join('');
    $('zwBagList').innerHTML = items.length ? items.map(it => `<div class="zwBagItem">${it.icon ? `<img alt="" src="${it.icon}">` : ''}<span>${it.name}<small>${it.category || ''}</small></span><b>×${it.qty}</b></div>`).join('') : '<p class="zwSmall">Tasnya masih kosong.</p>';
  }
  function use(i){
    const it = ZW.inventory.list()[i]; selected = i; renderBar();
    if (!it) return;
    if (it.category === 'food') { ZW.inventory.remove(it.id); ZW.toast('Nyam~ ' + it.name + ' habis ♡'); try { V.gesture = {kind: 'eat', until: performance.now() + 1400}; } catch {} }
    else ZW.toast(it.name + ' dipilih');
  }
  $('zwHotbar').addEventListener('click', e => { const b = e.target.closest('.zwSlot'); if (b) use(+b.dataset.i); });
  $('zwBagBtn').onclick = () => { $('zwBag').hidden = false; $('zwBagClose').focus(); };
  $('zwBagClose').onclick = () => { $('zwBag').hidden = true; };
  addEventListener('keydown', e => {
    if (!ZW.world || !ZW.world.active) return;
    if (e.code === 'Escape' && !$('zwBag').hidden) { $('zwBag').hidden = true; return; }
    const n = /^Digit([1-8])$/.exec(e.code); if (n && !dialog) use(+n[1] - 1);
    if (e.code === 'KeyI' || e.code === 'Tab') { e.preventDefault(); $('zwBag').hidden = !$('zwBag').hidden; }
  });
  ZW.on('inventory', renderBar);
  ZW.on('world:enter', d => { $('zwHud').hidden = false; $('zwMapName').textContent = d.name; renderBar(); });
  ZW.on('world:exit', () => { $('zwHud').hidden = true; $('zwBag').hidden = true; });
  setInterval(() => { if (!$('zwHud').hidden) $('zwClock').textContent = fmtClock(ZW.save.data.clock); }, 250);

  ZW.hud = {modalOpen: () => !$('zwBag').hidden, render: renderBar};
})();
