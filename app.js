/* ATHAR · logique du site (HTML/CSS/JS pur, sans serveur) */
const CONFIG = {
  WHATSAPP: '',                        // À REMPLIR : indicatif + numéro, sans + ni espaces. Ex. Maroc : 212612345678
  EMAIL: 'maharef641@gmail.com',       // Adresse e-mail affichée (laisser '' pour la masquer)
  INSTAGRAM: '',                       // Lien de votre compte Instagram (laisser '' pour masquer)
  DEMO_REVIEWS: true,                  // true = affiche les avis d'exemple de products.js (avec un bandeau). Mettez false une fois vos vrais avis ajoutés
  DELIVERY: {                          // Calcul de la date de livraison (jours ouvrés, lundi-vendredi, hors jours fériés fixes)
    cutoff: 16,                        // Commande passée après cette heure (heure du Maroc) = comptée le jour ouvré suivant
    ma: [2, 4],                        // Maroc : délai d'expédition min / max en jours ouvrés
    int: [6, 10],                      // International : délai min / max en jours ouvrés
    holidays: ['01-01', '01-11', '05-01', '07-30', '08-14', '08-20', '08-21', '11-06', '11-18'], // jours fériés fixes (MM-JJ)
  },
};
const $ = (s) => document.querySelector(s);
const fmt = (n) => n.toLocaleString('fr-FR') + ' MAD';
const KEY = 'athar-cart-v2';
const find = (id) => PRODUCTS.find((p) => p.id === id);
const waUrl = (t) => `https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(t)}`;
let cat = 'all', view = 'cart', cart = [], timer, lastMsg = '';
try { cart = JSON.parse(localStorage.getItem(KEY) || '[]').filter((i) => find(i.id) && i.qty > 0); } catch (e) { cart = []; }

/* Navigation */
const nav = $('#nav'), menu = $('#menu'), burger = $('#burger');
addEventListener('scroll', () => nav.classList.toggle('solid', scrollY > 40), { passive: true });
const setMenu = (o) => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu'); nav.classList.toggle('solid', o || scrollY > 40); };
burger.onclick = () => setMenu(!menu.classList.contains('open'));
menu.addEventListener('click', (e) => { if (e.target.tagName === 'A') setMenu(false); });

/* Médias manquants : jamais d'image cassée, jamais de vidéo cassée */
document.addEventListener('error', (e) => {
  const t = e.target;
  if (t.tagName !== 'IMG') return;
  if (t.dataset.hide) { t.closest('button,figure,span')?.remove() || t.remove(); return; }
  if (t.dataset.fbsrc && !t.dataset.tried) { t.dataset.tried = 1; t.src = t.dataset.fbsrc; return; }
  if (t.dataset.fb) return; t.dataset.fb = 1;
  const d = document.createElement('div'); d.className = 'ph'; d.setAttribute('role', 'img'); d.setAttribute('aria-label', t.alt); d.textContent = t.alt.slice(0, 1) || 'A'; t.replaceWith(d);
}, true);

/* Collection */
const cats = [...new Set(PRODUCTS.map((p) => p.category))];
function renderFilters() {
  const all = ['all', ...(favs.length ? ['fav'] : []), ...cats];
  if (!all.includes(cat)) cat = 'all';
  $('#filters').innerHTML = all.map((c) => `<button data-c="${c}" aria-pressed="${c === cat}">${c === 'all' ? 'Toutes les pièces' : c === 'fav' ? `♥ Mes favoris (${favs.length})` : c}</button>`).join('');
}
function card(p) {
  const r = ratingOf(p.id);
  return `<article class="card"><div class="media"><button class="pic" data-open="${p.id}" tabindex="-1" aria-hidden="true"><img src="${p.image}" alt="${p.name}" width="800" height="1000" loading="lazy"></button>${heartBtn(p.id)}</div>
    <div class="b"><small>${p.category}</small><h3><button class="tl" data-open="${p.id}">${p.name}</button></h3><p>${p.desc}</p>
    ${r.n ? `<div class="rt">${stars(r.avg, 'sm')}<span>${fr(r.avg)} <i>(${r.n})</i></span></div>` : ''}
    <div class="foot"><span class="price">${fmt(p.price)}</span><button class="cta sm" data-add="${p.id}" ${p.soldOut ? 'disabled' : ''}>${p.soldOut ? 'Indisponible' : 'Ajouter'}</button></div></div></article>`;
}
function render() {
  renderFilters();
  $('#grid').innerHTML = PRODUCTS.filter((p) => cat === 'all' || (cat === 'fav' ? isFav(p.id) : p.category === cat)).map(card).join('');
  popStars($('#grid'));
}

/* Panier */
const total = () => cart.reduce((a, i) => a + find(i.id).price * i.qty, 0);
const count = () => cart.reduce((a, i) => a + i.qty, 0);
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {}
  const c = $('#cartCount'); c.textContent = count(); c.hidden = !count(); 
  drawer(); }
function drawer() {
  const b = $('#cartBody');
  if (view === 'thanks') { b.innerHTML = '<div class="empty"><p>Merci pour votre commande ! Nous revenons vers vous très vite sur WhatsApp pour la livraison et le paiement.</p></div>'; return; }
  if (view === 'confirm') { b.innerHTML = `<div class="empty"><p>WhatsApp s’est ouvert avec votre commande. L’avez-vous bien envoyée ?</p>
    <button class="cta dark" data-act="sent">Oui, j’ai envoyé ma commande</button><button class="cta ghost-dark" data-act="reopen">Non, rouvrir WhatsApp</button><button class="rm" data-act="back">Retour au panier</button></div>`; return; }
  if (view === 'form') { b.innerHTML = `<form id="orderForm" class="form dbody" novalidate><p>Dernière étape : votre commande sera envoyée sur WhatsApp. La livraison et le paiement sont confirmés avec vous.</p>
    <label for="oName">Nom complet</label><input id="oName" name="name" autocomplete="name" required><label for="oCity">Ville de livraison</label><input id="oCity" name="city" autocomplete="address-level2" required>
    <p id="orderMsg" class="msg" role="alert"></p><button class="cta dark">Ouvrir WhatsApp</button><button type="button" class="rm" data-act="back">Retour au panier</button></form>`; $('#oName').focus(); return; }
  if (!cart.length) { b.innerHTML = '<div class="empty"><p>Votre panier est vide.</p><a class="cta dark" href="#collection" data-act="close">Découvrir nos créations</a></div>'; return; }
  b.innerHTML = cart.map((i) => { const p = find(i.id); return `<div class="line"><img src="${p.image}" alt="${p.name}" width="64" height="80"><div><h3>${p.name}</h3><small>${fmt(p.price)} l’unité</small>
    <div class="qty"><button data-q="${i.id}:-1" aria-label="Diminuer la quantité de ${p.name}">−</button><span aria-live="polite">${i.qty}</span><button data-q="${i.id}:1" aria-label="Augmenter la quantité de ${p.name}">+</button><button class="rm" data-rm="${i.id}">Supprimer</button></div></div><b>${fmt(p.price * i.qty)}</b></div>`; }).join('') +
    `<div class="sum"><span>Sous-total (${count()} article${count() > 1 ? 's' : ''})</span><span>${fmt(total())}</span></div>${etaBlock(cart.map((i) => i.id), true)}<div class="dbody"><button class="cta dark" data-act="form">Commander sur WhatsApp</button></div>`;
}
function openCart() { $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#scrim').hidden = false; $('#closeCart').focus(); }
function closeCart() { clearTimeout(timer); $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true'); $('#scrim').hidden = true; if (view !== 'cart') { view = 'cart'; drawer(); } }
function message() {
  const f = Object.fromEntries(new FormData($('#orderForm') || document.createElement('form')));
  if (f.name) lastMsg = `Bonjour ATHAR, je souhaite passer commande.\nNom : ${f.name}\nVille : ${f.city}\n\nArticles :\n` +
    cart.map((i) => `- ${i.qty} x ${find(i.id).name} (${fmt(find(i.id).price)}) = ${fmt(find(i.id).price * i.qty)}`).join('\n') + `\n\nTotal : ${fmt(total())}\nLivraison ${zone === 'ma' ? 'au Maroc' : 'internationale'} estimée : ${etaText(eta(cart.map((i) => i.id)))}\n(Livraison et paiement à confirmer.)`;
  return lastMsg;
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('button,a'); if (!t) return; const d = t.dataset;
  if (d.c) { cat = d.c; render(); }
  if (d.add) { const i = cart.find((x) => x.id === d.add); i ? i.qty++ : cart.push({ id: d.add, qty: 1 }); save(); const o = t.dataset.lbl || (t.dataset.lbl = t.textContent); t.textContent = 'Ajouté ✓'; bump(); setTimeout(() => (t.textContent = o), 1300); }
  if (d.q) { const [id, n] = d.q.split(':'); const i = cart.find((x) => x.id === id); i.qty += +n; cart = cart.filter((x) => x.qty > 0); save(); }
  if (d.rm) { cart = cart.filter((x) => x.id !== d.rm); save(); }
  if (d.act === 'close') closeCart();
  if (d.act === 'form') { view = 'form'; drawer(); }
  if (d.act === 'back') { view = 'cart'; drawer(); }
  if (d.act === 'reopen') window.open(waUrl(lastMsg), '_blank', 'noopener');
  if (d.act === 'sent') { cart = []; view = 'thanks'; save(); timer = setTimeout(() => { closeCart(); view = 'cart'; drawer(); }, 8000); }
});
$('#cartBtn').onclick = openCart; $('#closeCart').onclick = closeCart; $('#scrim').onclick = closeCart;
addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeCart(); setMenu(false); } });
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'orderForm') return; e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target)); const m = $('#orderMsg');
  if (!f.name.trim() || !f.city.trim()) { m.textContent = 'Merci d’indiquer votre nom et votre ville.'; return; }
  if (!CONFIG.WHATSAPP) { m.textContent = 'Numéro WhatsApp non configuré : renseignez CONFIG.WHATSAPP dans app.js.'; return; }
  message(); window.open(waUrl(lastMsg), '_blank', 'noopener'); view = 'confirm'; drawer();
});

/* Contact */
$('#contactForm').onsubmit = (e) => {
  e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); const m = $('#contactMsg');
  if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email) || !f.message.trim()) { m.textContent = 'Merci de remplir correctement les trois champs.'; return; }
  if (!CONFIG.WHATSAPP) { m.textContent = 'Numéro WhatsApp non configuré : renseignez CONFIG.WHATSAPP dans app.js.'; return; }
  window.open(waUrl(`Message de ${f.name} (${f.email}) :\n${f.message}`), '_blank', 'noopener'); m.textContent = 'WhatsApp s’ouvre : envoyez le message pour nous écrire.'; e.target.reset();
};

/* ============ Fiche pièce : favoris, étoiles, avis, livraison, vidéo ============ */
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fr = (n) => n.toFixed(1).replace('.', ',');
const store = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const bump = () => { const c = $('#cartCount'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); };

/* Favoris (cœur) */
let favs = store('athar-fav-v1', []).filter(find);
const isFav = (id) => favs.includes(id);
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4S3.6 15.6 3.6 9.4A4.6 4.6 0 0112 7a4.6 4.6 0 018.4 2.4c0 6.2-8.4 11-8.4 11z"/></svg>';
const heartBtn = (id, label = '') => `<button class="heart" data-fav="${id}" aria-pressed="${isFav(id)}" aria-label="Favori : ${esc(find(id).name)}">${HEART}${label ? `<span>${label}</span>` : ''}</button>`;
function toggleFav(id) {
  favs = isFav(id) ? favs.filter((x) => x !== id) : [...favs, id]; put('athar-fav-v1', favs);
  document.querySelectorAll(`[data-fav="${id}"]`).forEach((b) => { b.setAttribute('aria-pressed', isFav(id)); b.classList.remove('pop'); void b.offsetWidth; if (isFav(id)) b.classList.add('pop'); });
  if (cat === 'fav' && !favs.length) cat = 'all';
  renderFilters(); if (cat === 'fav') render();
}

/* Étoiles animées */
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6l-5.8 3.1 1.1-6.5L2.6 9.6l6.5-.9z"/></svg>';
const row = STAR.repeat(5);
const stars = (r, size = '') => `<span class="stars ${size}" role="img" aria-label="Note de ${fr(r)} sur 5"><span class="st-bg">${row}</span><span class="st-fg" style="--w:${(r / 5) * 100}%">${row}</span></span>`;
const popStars = (root) => requestAnimationFrame(() => requestAnimationFrame(() => root.querySelectorAll('.stars').forEach((s) => s.classList.add('go'))));

/* Avis */
let myReviews = store('athar-reviews-v1', {});
const reviewsOf = (id) => [...(CONFIG.DEMO_REVIEWS ? find(id).reviews || [] : []), ...(myReviews[id] || [])].sort((a, b) => (a.date < b.date ? 1 : -1));
function ratingOf(id) {
  const l = reviewsOf(id), n = l.length, dist = [5, 4, 3, 2, 1].map((s) => l.filter((r) => r.stars === s).length);
  return { n, avg: n ? l.reduce((a, r) => a + r.stars, 0) / n : 0, dist };
}
const dateFr = (d) => new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));
function reviewsHtml(id) {
  const r = ratingOf(id), l = reviewsOf(id);
  const demo = CONFIG.DEMO_REVIEWS && l.some((x) => x.demo) ? '<p class="demo-note">Avis d’exemple : remplacez-les par vos vrais avis avant la mise en ligne (CONFIG.DEMO_REVIEWS).</p>' : '';
  if (!r.n) return `${demo}<p class="muted">Aucun avis pour le moment. Soyez le premier à partager votre expérience.</p>`;
  return `${demo}<div class="sumry"><div class="big"><b>${fr(r.avg)}</b>${stars(r.avg)}<span>${r.n} avis</span></div>
    <div class="bars">${r.dist.map((c, i) => `<div><span>${5 - i} ★</span><i><u style="--w:${(c / r.n) * 100}%"></u></i><span>${c}</span></div>`).join('')}</div></div>
    <ul class="rlist">${l.map((x) => `<li class="rev"><div class="rh"><span class="av" aria-hidden="true">${esc(x.name[0] || 'A').toUpperCase()}</span><div><b>${esc(x.name)}</b>${x.demo ? ' <em class="tag">Exemple</em>' : ''}<small>${dateFr(x.date)}</small></div>${stars(x.stars, 'sm')}</div>
      <p>${esc(x.text)}</p>${x.photos?.length ? `<div class="rph">${x.photos.map((u, k) => `<button data-photo="${esc(u)}" aria-label="Agrandir la photo ${k + 1} de l’avis de ${esc(x.name)}"><img src="${esc(u)}" data-hide="1" alt="Photo de ${esc(x.name)}" loading="lazy"></button>`).join('')}</div>` : ''}</li>`).join('')}</ul>`;
}
const shrink = (f) => new Promise((ok) => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { const k = Math.min(1, 720 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .72)); }; i.onerror = () => ok(null); i.src = u; });

/* Livraison : vraie date calculée en jours ouvrés */
let zone = store('athar-zone', 'ma');
const maNow = () => { const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()), g = (t) => +f.find((x) => x.type === t).value; return { d: new Date(Date.UTC(g('year'), g('month') - 1, g('day'))), h: g('hour') }; };
const isBiz = (d) => { const w = d.getUTCDay(); return w > 0 && w < 6 && !CONFIG.DELIVERY.holidays.includes(d.toISOString().slice(5, 10)); };
const addBiz = (d, n) => { const x = new Date(d); while (n > 0 || !isBiz(x)) { x.setUTCDate(x.getUTCDate() + 1); if (isBiz(x)) n--; } return x; };
function eta(ids, z = zone) {
  const { d, h } = maNow(), D = CONFIG.DELIVERY, ready = addBiz(addBiz(d, h >= D.cutoff ? 1 : 0), Math.max(...ids.map((i) => find(i).prep || 2))), [a, b] = D[z];
  return [addBiz(ready, a), addBiz(ready, b)];
}
const df = (d, o) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...o }).format(d);
function etaText([a, b]) {
  if (+a === +b) return `le ${df(a, { weekday: 'long', day: 'numeric', month: 'long' })}`;
  const sm = a.getUTCMonth() === b.getUTCMonth();
  return `entre le ${df(a, sm ? { weekday: 'long', day: 'numeric' } : { weekday: 'long', day: 'numeric', month: 'long' })} et le ${df(b, { weekday: 'long', day: 'numeric', month: 'long' })}`;
}
const TRUCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4l4 3v4h-8zM6 19a1.7 1.7 0 100-3.4A1.7 1.7 0 006 19zM17 19a1.7 1.7 0 100-3.4A1.7 1.7 0 0017 19z"/></svg>';
function etaBlock(ids, compact) {
  return `<div class="eta${compact ? ' c' : ''}">${TRUCK}<div><b>Livraison estimée ${etaText(eta(ids))}</b><small>Fabrication ${Math.max(...ids.map((i) => find(i).prep || 2))} j ouvrés + expédition. Calculée à partir d’aujourd’hui.</small>
    <div class="seg" role="group" aria-label="Destination"><button data-zone="ma" aria-pressed="${zone === 'ma'}">Maroc</button><button data-zone="int" aria-pressed="${zone === 'int'}">International</button></div></div></div>`;
}
function setZone(z) { zone = z; put('athar-zone', z); drawer(); if (pm.open && cur) $('#etaBox').innerHTML = etaBlock([cur]); }

/* Fiche pièce (dialog natif : focus piégé, Échap, fond inerte) */
const pm = $('#pm'), lb = $('#lb'); let cur = null, qty = 1, shots = [], rating = 0;
const fmtT = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function openPiece(id) {
  const p = find(id); if (!p) return; cur = id; qty = 1; shots = []; rating = 0;
  const r = ratingOf(id);
  pm.innerHTML = `<button class="pm-x" data-pclose aria-label="Fermer la fiche">×</button>
  <div class="pm-top">
    <div class="pm-media">
      <div class="stage" data-mode="photo">
        <img class="still" src="${p.image}" alt="${esc(p.name)}" onload="this.classList.toggle('wide',this.naturalWidth/this.naturalHeight>1.15)">
      </div>
    </div>
    <div class="pm-info">
      <small class="cat">${p.category}</small>
      <h2 id="pmTitle">${p.name}</h2>
      <a class="rrow" href="#pmReviews" data-jump>${r.n ? `${stars(r.avg)}<span>${fr(r.avg)} · ${r.n} avis</span>` : '<span>Pas encore d’avis</span>'}</a>
      <p class="pprice">${fmt(p.price)}</p>
      <p class="pstory">${p.desc}</p>
      <div id="etaBox">${etaBlock([id])}</div>
      <dl class="specs">${p.specs.map((s) => `<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('')}</dl>
      <div class="buy">
        <div class="qty big" role="group" aria-label="Quantité"><button data-pq="-1" aria-label="Diminuer la quantité">−</button><span id="pq" aria-live="polite">1</span><button data-pq="1" aria-label="Augmenter la quantité">+</button></div>
        <button class="cta" id="padd" data-padd ${p.soldOut ? 'disabled' : ''}>${p.soldOut ? 'Pièce indisponible' : `Ajouter au panier · <span id="ptot">${fmt(p.price)}</span>`}</button>
        ${heartBtn(id)}
      </div>
      <p class="added" id="added" hidden role="status">Ajouté au panier ✓ <button data-gocart>Voir mon panier →</button></p>
    </div>
  </div>
  <section class="pm-rv" id="pmReviews" aria-labelledby="rvT"><h3 id="rvT">Avis clients</h3><div id="rvBlock">${reviewsHtml(id)}</div>
    <form id="rvForm" class="rvform" novalidate><h4>Donner mon avis</h4>
      <div class="starin" id="starin" role="radiogroup" aria-label="Votre note">${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-checked="false" data-star="${n}" aria-label="${n} sur 5">${STAR}</button>`).join('')}</div>
      <label for="rvName">Prénom</label><input id="rvName" name="name" autocomplete="given-name" maxlength="40">
      <label for="rvText">Votre avis</label><textarea id="rvText" name="text" rows="3" maxlength="600"></textarea>
      <label class="up" for="rvFile">＋ Ajouter des photos (3 max)</label><input id="rvFile" type="file" accept="image/*" multiple hidden>
      <div class="prev" id="rvPrev"></div><p class="msg" id="rvMsg" role="alert"></p>
      <button class="cta dark">Publier mon avis</button></form></section>`;
  pm.showModal(); pm.scrollTop = 0; document.documentElement.style.overflow = 'hidden'; popStars(pm);
}
pm.addEventListener('close', () => { pm.querySelector('video')?.pause(); document.documentElement.style.overflow = ''; cur = null; });
pm.addEventListener('click', (e) => { if (e.target === pm) pm.close(); });
lb.addEventListener('click', () => lb.close());
function fly() {
  const src = pm.querySelector('.stage'); if (reduce || !src) return;
  const a = src.getBoundingClientRect(), b = $('#cartBtn').getBoundingClientRect(), im = new Image(); im.src = find(cur).image; im.className = 'fly';
  const w = Math.min(a.width, 160); im.style.cssText = `left:${a.left + a.width / 2 - w / 2}px;top:${a.top + a.height / 2 - w / 2}px;width:${w}px;height:${w}px`; pm.appendChild(im);
  im.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px,${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.12)`, opacity: .3 }], { duration: 750, easing: 'cubic-bezier(.5,0,.8,.4)' }).onfinish = () => { im.remove(); bump(); };
}
const paint = (n) => pm.querySelectorAll('#starin button').forEach((b) => b.classList.toggle('on', +b.dataset.star <= n));
document.addEventListener('mouseover', (e) => { const b = e.target.closest('#starin button'); if (b) paint(+b.dataset.star); });
document.addEventListener('mouseout', (e) => { if (e.target.closest('#starin')) paint(rating); });
document.addEventListener('focusin', (e) => { const b = e.target.closest('#starin button'); if (b) paint(+b.dataset.star); });
document.addEventListener('focusout', (e) => { if (e.target.closest('#starin')) paint(rating); });
document.addEventListener('click', (e) => {
  const t = e.target.closest('button,a'); if (!t) return; const d = t.dataset;
  if (d.open) openPiece(d.open);
  if (d.fav) toggleFav(d.fav);
  if (d.zone) setZone(d.zone);
  if ('pclose' in d) pm.close();
  if ('gocart' in d) { pm.close(); openCart(); }
  if ('jump' in d) { e.preventDefault(); $('#pmReviews').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  if (d.photo) { lb.querySelector('img').src = d.photo; lb.showModal(); }
  if (d.pq) { qty = Math.max(1, Math.min(10, qty + +d.pq)); $('#pq').textContent = qty; $('#ptot').textContent = fmt(find(cur).price * qty); }
  if ('padd' in d) { const i = cart.find((x) => x.id === cur); i ? (i.qty += qty) : cart.push({ id: cur, qty }); save(); fly(); t.firstChild.textContent = 'Ajouté ✓ · '; $('#added').hidden = false; setTimeout(() => { if (t.firstChild) t.firstChild.textContent = 'Ajouter au panier · '; }, 1600); }
  if (d.star) { rating = +d.star; pm.querySelectorAll('#starin button').forEach((b) => { b.setAttribute('aria-checked', +b.dataset.star === rating); b.classList.remove('hit'); }); paint(rating); pm.querySelectorAll('#starin button').forEach((b, i) => { if (i < rating) setTimeout(() => b.classList.add('hit'), i * 70); }); }
  if (d.rmshot) { shots.splice(+d.rmshot, 1); drawShots(); }
});
const drawShots = () => { $('#rvPrev').innerHTML = shots.map((u, i) => `<span><img src="${u}" alt="Photo ${i + 1} à publier"><button type="button" data-rmshot="${i}" aria-label="Retirer la photo ${i + 1}">×</button></span>`).join(''); };
document.addEventListener('change', async (e) => {
  if (e.target.id !== 'rvFile') return;
  for (const f of [...e.target.files].slice(0, 3 - shots.length)) { const u = await shrink(f); if (u) shots.push(u); }
  e.target.value = ''; drawShots();
});
document.addEventListener('click', (e) => { if (e.target.closest('label.up')) { e.preventDefault(); $('#rvFile').click(); } });
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'rvForm') return; e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target)), m = $('#rvMsg');
  if (!rating) { m.textContent = 'Merci de choisir une note de 1 à 5 étoiles.'; return; }
  if (!f.name.trim() || f.text.trim().length < 10) { m.textContent = 'Merci d’indiquer votre prénom et un avis d’au moins 10 caractères.'; return; }
  const rv = { name: f.name.trim(), stars: rating, text: f.text.trim(), date: new Date().toISOString().slice(0, 10), photos: [...shots] };
  const next = { ...myReviews, [cur]: [...(myReviews[cur] || []), rv] };
  if (!put('athar-reviews-v1', next)) { rv.photos = []; next[cur][next[cur].length - 1] = rv; put('athar-reviews-v1', next); }
  myReviews = next; $('#rvBlock').innerHTML = reviewsHtml(cur); popStars($('#rvBlock'));
  const r = ratingOf(cur); pm.querySelector('.rrow').innerHTML = `${stars(r.avg)}<span>${fr(r.avg)} · ${r.n} avis</span>`; popStars(pm.querySelector('.rrow'));
  e.target.reset(); shots = []; rating = 0; paint(0); drawShots(); m.textContent = 'Merci ! Votre avis est publié.'; render();
});

/* Coordonnées configurables, année, démarrage */
document.querySelectorAll('.wa').forEach((a) => { if (CONFIG.WHATSAPP) { a.href = `https://wa.me/${CONFIG.WHATSAPP}`; a.hidden = false; } });
if (CONFIG.EMAIL) { $('#mailLink').href = $('#mailFoot').href = 'mailto:' + CONFIG.EMAIL; $('#mailLink').textContent = $('#mailFoot').textContent = CONFIG.EMAIL; $('#mailLine').hidden = $('#mailFoot').hidden = false; }
if (CONFIG.INSTAGRAM) { $('#ig').href = CONFIG.INSTAGRAM; $('#ig').hidden = false; }
$('#year').textContent = new Date().getFullYear();
render(); $('#cartCount').textContent = count(); $('#cartCount').hidden = !count(); drawer();
