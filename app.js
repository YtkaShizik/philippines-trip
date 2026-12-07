(function(){
"use strict";
const T = window.TRIP, R = T.rates;
const $ = (s, el=document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]));
const gm = q => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m,a,b) => `<a href="${gm(b.replace(/&amp;/g,"&"))}" target="_blank" rel="noopener">${a}</a>`);
const fmt = n => Math.round(n).toLocaleString("ru-RU").replace(/,/g," ");
const usd2php = v => v * R.php_usd, usd2rub = v => v * R.rub_usd, php2usd = v => v / R.php_usd;

const CAP = {moal_sardines:"Сардины у Панагсамы",moal_turtle:"Черепаха у рифа",moal_kawasan:"Водопады Кавасан",moal_pescador:"Остров Пескадор",moal_panagsama:"Риф Панагсамы",
 pang_alona:"Пляж Алона",pang_choco:"Шоколадные холмы",pang_tarsier:"Долгопят в Корелле",pang_loboc:"Река Лобок",pang_cave:"Пещера Хинагданан",pang_balicasag:"Риф Бальикасага",
 siq_cambugahay:"Водопады Камбугахай",siq_paliton:"Пляж Палитон",siq_lazi:"Церковь Ласи",siq_balete:"Дерево балете",siq_salagdoong:"Пляж Салагдунг",siq_sanjuan:"Берег Сан-Хуана",
 dum_rizal:"Rizal Boulevard",dum_apo:"Черепахи у острова Апо",dum_belfry:"Колокольня Думагете",dum_silliman:"Университет Силлиман",
 ilo_esplanade:"Набережная Esplanade",ilo_molo:"Церковь Моло",ilo_miagao:"Церковь Миагао (ЮНЕСКО)",ilo_guimaras:"Монастырь на Гимарасе",ilo_jaro:"Собор Харо",
 bor_white:"White Beach",bor_puka:"Пляж Пука",bor_paraw:"Парусник парао",bor_luho:"Вид с горы Лухо",bor_bulabog:"Пляж Булабог",
 pg_sabang:"Бухта Сабанг",pg_white:"White Beach, Пуэрто-Галера",pg_tamaraw:"Водопад Тамарау",
 cor_kayangan:"Озеро Каянган",cor_twin:"Twin Lagoon",cor_barracuda:"Озеро Барракуда",cor_tapyas:"Гора Тапьяс",cor_maquinit:"Источник Макинит",cor_town:"Корон вечером",
 eln_biglagoon:"Big Lagoon",eln_smalllagoon:"Small Lagoon",eln_bacuit:"Залив Бакуит",eln_nacpan:"Пляж Накпан",eln_corong:"Коронг-Коронг",eln_town:"Эль-Нидо",
 mnl_intramuros:"Интрамурос",mnl_santiago:"Форт Сантьяго",mnl_agustin:"Церковь Сан-Агустин",mnl_binondo:"Бинондо",mnl_museum:"Национальный музей",mnl_bay:"Закат над Манильским заливом",
 tr_oceanjet:"Салон OceanJet",tr_montenegro:"Паромы Montenegro",tr_ceres:"Автобус Ceres",tr_tricycle:"Трайсикл",tr_jeepney:"Джипни",tr_bangka:"Лодка банка"};
const LEGPHOTO = {l1:"tr_ceres",l2:"tr_oceanjet",l3:"tr_montenegro",l4:"tr_ceres",l5:"tr_bangka",l6:"tr_jeepney",l7:"tr_montenegro",l8:"tr_bangka",l9:"tr_montenegro",l10:"tr_tricycle"};

/* ---------- hero ---------- */
const title = "Филиппины без перелётов";
$("#title").innerHTML = title.split(" ").map((w,i) => `<span style="animation-delay:${.15+i*.18}s">${esc(w)}</span>`).join(" ");
(function now(){
  const today = new Date(); today.setHours(12,0,0,0);
  const start = new Date("2026-11-19T12:00:00"), end = new Date("2027-01-21T12:00:00");
  const dayN = Math.floor((today - start) / 864e5) + 1, total = Math.floor((end - start)/864e5) + 1;
  let where = null, next = null;
  for (const s of T.stops) { const a = new Date(s.ci+"T00:00:00"), b = new Date(s.co+"T00:00:00"); if (today >= a && today < b) where = s; if (!next && a > today) next = s; }
  let txt;
  if (today < start) txt = "Поездка ещё не началась";
  else if (today > end) txt = "Поездка завершена";
  else {
    txt = `День <b>${dayN}</b> из ${total}` + (where ? ` · вы в <b>${esc(where.name)}</b>` : "");
    if (next) { const d = Math.ceil((new Date(next.ci+"T00:00:00") - today)/864e5); txt += ` · до переезда в ${esc(next.name)} <b>${d}</b> дн.`; }
  }
  $("#nowtext").innerHTML = txt;
})();

/* ---------- facts ---------- */
const nights = T.stops.reduce((a,s)=>a+s.nights,0);
const ferries = 9;
const facts = [[64,"дня в пути"],[T.stops.length,"остановок"],[ferries,"паромов и кораблей"],[150,"тыс. ₽ — лимит в месяц"]];
$("#facts").innerHTML = facts.map(([n,l]) => `<div class="fact reveal"><b data-n="${n}">0</b><span>${l}</span></div>`).join("");

/* ---------- nav ---------- */
const navItems = [["route","Маршрут"]].concat(T.stops.map(s=>[s.id, s.name])).concat([["bags","Багаж"],["visa","Виза"],["budget","Бюджет"],["tips","Советы"]]);
$("#navlinks").insertAdjacentHTML("beforeend", navItems.map(([id,l]) => `<a href="#${id}" data-id="${id}">${esc(l)}</a>`).join(""));

/* ---------- timeline ---------- */
const dfmt = s => { const [y,m,d] = s.split("-"); return `${d}.${m}`; };
$("#timeline").innerHTML = T.stops.map((s,i) => `<a class="tl" href="#${s.id}"><span class="n">${String(i+1).padStart(2,"0")}</span><b>${esc(s.name)}</b><span>${dfmt(s.ci)} → ${dfmt(s.co)} · ${s.nights} ${s.nights===1?"ночь":s.nights<5?"ночи":"ночей"}</span></a>`).join("");

/* ---------- stops ---------- */
const legByFrom = {}; T.legs.forEach((l,i) => legByFrom[i] = l);
function hotelCard(h, idx, s){
  const plats = ["Booking","Agoda","Trip.com"];
  const prices = plats.map(p => {
    const v = h.prices[p], link = (h.links||{})[p];
    const best = v != null && v === h.best;
    const label = v == null ? (link ? "итог не виден / нет мест" : "нет на сайте") : `$${fmt(v)} · ${fmt(usd2rub(v))} ₽`;
    return link ? `<a class="${best?"best":(v==null?"na":"")}" href="${esc(link)}" target="_blank" rel="noopener"><span>${p}</span><span class="p">${label}</span></a>`
                : `<a class="na" tabindex="-1"><span>${p}</span><span class="p">${label}</span></a>`;
  }).join("");
  const c = h.checks || {};
  const cls = v => /^да|^\d|Мбит|тихо|хвалят/.test(v) ? "ok" : (v==="?"||v==="—"||/бывает|обычно|центр|у пляжа|рядом|наверху|выходные|1 этаже/.test(v)) ? "warn" : "bad";
  const badges = [["Горячая вода", c.hot],["Wi-Fi", c.wifi],["Кондиционер", c.ac],["Чистота", c.clean],["Тишина", c.quiet]]
    .map(([k,v]) => `<span class="badge ${cls(v||"?")}">${k}: ${esc(v||"?")}</span>`).join("");
  const rib = idx===0 ? "Вариант 1 · в бюджете" : `Вариант ${idx+1}`;
  return `<article class="hotel ${idx===0?"top":""} reveal"><span class="ribbon">${rib}</span>
    <h4>${esc(h.name)}</h4><div class="rate">${esc(h.rating)} · ${esc(h.size)}</div>
    <div class="where">📍 <a href="${gm(h.coords)}" target="_blank" rel="noopener">${esc(h.near)}</a></div>
    <div class="prices">${prices}</div>
    <div class="badges">${badges}</div>
    <div class="pc"><div class="p"><b>Плюсы</b><ul>${h.pros.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div><div class="c"><b>Минусы</b><ul>${h.cons.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div></div>
  </article>`;
}
function legCard(l){
  const tot = l.total;
  const ph = LEGPHOTO[l.id];
  return `<div class="leg reveal" id="${l.id}">
    <div class="kicker" style="color:#ffc857">Переезд · ${esc(l.date)} · ${esc(l.start)}</div>
    <h3>${esc(l.frm)} → ${esc(l.to)} <span class="muted" style="color:#a9cfd0;font-size:15px">· ${esc(l.dur)}</span></h3>
    <ol>${l.steps.map(([t,c]) => `<li><span>${rich(t)}</span><span class="c">₱${fmt(c)}</span></li>`).join("")}</ol>
    <div class="total"><span>Итого на двоих с багажом 71 кг</span><b>₱${fmt(tot)} ≈ ${fmt(php2usd(tot)*R.rub_usd)} ₽</b></div>
    <div class="note">${rich(l.note)}${l.src?` <a href="${esc(l.src)}" target="_blank" rel="noopener">Источник</a>`:""}</div>
  </div>`;
}
const stopsHTML = T.stops.map((s,i) => {
  const photos = (s.photos||[]).filter(k => CAP[k]);
  const gal = photos.map(k => `<figure data-k="${k}"><img loading="lazy" src="img/${k}.jpg" alt="${esc(CAP[k])}"><figcaption>${esc(CAP[k])}</figcaption></figure>`).join("");
  const days = s.days.map(([d,t,c]) => `<li><span class="d">${esc(d)}</span><span>${rich(t)}${c?`<span class="cost">${esc(c)}</span>`:""}</span></li>`).join("");
  const n = s.nights;
  const stay = s.stay ? `<div class="stay-note reveal"><b>Жильё уже есть:</b> ${esc(s.stay.name)} — ${esc(s.stay.note)}.</div>` : "";
  const hotels = s.hotels ? `<h3 style="margin-top:34px" class="reveal">Где жить: три варианта</h3><p class="small muted reveal">Цена — итог за все ночи на двоих с налогами. Зелёная строка — где дешевле. Нажмите на площадку, чтобы открыть фото номеров и бронь.</p><div class="hotels">${s.hotels.map((h,j)=>hotelCard(h,j,s)).join("")}</div>` : "";
  const leg = T.legs[i] ? legCard(T.legs[i]) : "";
  return `<section class="stop" id="${s.id}"><div class="wrap">
    <div class="stop-head reveal"><div class="num">${String(i+1).padStart(2,"0")}</div><div><h2>${esc(s.name)}<small>${esc(s.island)}</small></h2><span class="dates">${dfmt(s.ci)} → ${dfmt(s.co)} · ${n} ${n===1?"ночь":n<5?"ночи":"ночей"}</span></div></div>
    <p class="lead reveal" style="margin-top:14px">${rich(s.lede)}</p>
    <div class="gallery reveal">${gal}</div>
    <div class="cols"><div><h3 class="reveal" style="margin-bottom:12px">По дням</h3><ul class="days reveal">${days}</ul>${stay}</div>
      <div class="reveal"><h3 style="margin-bottom:12px">На карте</h3><div class="minimap" id="mm-${s.id}" data-stop="${i}"></div></div></div>
    ${hotels}
    ${leg}
  </div></section>`;
}).join("");
$("#stops").innerHTML = stopsHTML;

/* ---------- maps ---------- */
const WAY = [[9.9491,123.3692],[10.10,123.60],[9.880,123.600],[9.800,123.790],[9.5487,123.7737],[9.645,123.850],[9.215,123.515],[9.158,123.4955],[9.215,123.515],[9.3076,123.3087],
 [9.73,122.92],[10.67,122.95],[10.70,122.57],[11.15,122.33],[11.93,121.95],[11.96,121.926],[11.93,121.95],[12.59,121.52],[13.41,121.18],[13.5206,120.9755],[13.75,121.05],
 [13.3,120.6],[12.3,120.3],[11.999,120.203],[11.6,119.75],[11.18,119.39],[12.2,119.6],[13.5,120.3],[14.577,120.981]];
function tiles(m){ L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:"© OpenStreetMap"}).addTo(m); }
let bigMap;
function initBigMap(){
  if (!window.L || bigMap) return;
  bigMap = L.map("map",{scrollWheelZoom:false}); tiles(bigMap);
  L.polyline(WAY,{color:"#ff6b4a",weight:4,opacity:.9,className:"route-path"}).addTo(bigMap);
  T.stops.forEach((s,i) => {
    const icon = L.divIcon({className:"",html:`<div class="pin">${i+1}</div>`,iconSize:[34,34],iconAnchor:[17,17]});
    L.marker(s.coords,{icon}).addTo(bigMap).bindPopup(`<b>${i+1}. ${esc(s.name)}</b><br>${dfmt(s.ci)} → ${dfmt(s.co)}<br><a href="#${s.id}">Открыть остановку</a>`);
  });
  bigMap.fitBounds(L.latLngBounds(WAY).pad(.08));
}
const mini = {};
function initMini(el){
  if (!window.L || mini[el.id]) return;
  const s = T.stops[+el.dataset.stop];
  const m = L.map(el,{scrollWheelZoom:false,zoomControl:true}); tiles(m); mini[el.id] = m;
  const pts = [s.coords];
  L.marker(s.coords,{icon:L.divIcon({className:"",html:`<div class="pin">★</div>`,iconSize:[34,34],iconAnchor:[17,17]})}).addTo(m).bindPopup(esc(s.name));
  (s.hotels||[]).forEach((h,j) => { const c = h.coords.split(",").map(Number); pts.push(c);
    L.marker(c,{icon:L.divIcon({className:"",html:`<div class="pin h">${j+1}</div>`,iconSize:[28,28],iconAnchor:[14,14]})}).addTo(m)
     .bindPopup(`<b>${esc(h.name)}</b><br>${esc(h.near)}<br>от $${fmt(h.best||0)}`); });
  if (pts.length > 1) m.fitBounds(L.latLngBounds(pts).pad(.35)); else m.setView(s.coords, 13);
}

/* ---------- bags calculator ---------- */
const BAGS = [["Большой чемодан 1",25,0],["Большой чемодан 2",25,1],["Маленький 1",10.5,0],["Маленький 2",10.5,1]];
const FERRIES = [
  {name:"OceanJet Тагбиларан → Сикихор (20.12)", free:10, tiers:[[10,15],[30,25],[1e9,30]]},
  {name:"OceanJet Бакалод → Илоило (29.12)", free:10, tiers:[[10,10],[30,20],[1e9,25]]},
  {name:"OceanJet Сикихор → Думагете (запасной вариант)", free:10, tiers:[[10,10],[30,20],[1e9,25]]},
  {name:"Starlite Катиклан → Роксас (07.01)", free:50, tiers:[[1e9,10]]},
  {name:"Atienza Батангас → Корон (11.01)", free:25, tiers:[[1e9,25]], est:true},
  {name:"Atienza Эль-Нидо → Манила (19.01)", free:25, tiers:[[1e9,25]], est:true},
];
const fee = (f, kg) => { const ex = Math.max(0, kg - f.free); if (!ex) return 0; const t = f.tiers.find(([lim]) => ex <= lim); return ex * t[1]; };
$("#bagpanel").innerHTML = `<h3 style="font-size:18px">Ваши чемоданы</h3>` + BAGS.map(([n,w,p],i) => `<div class="bag"><label for="b${i}">${n}</label><output id="o${i}">${w} кг</output><select id="p${i}"><option value="0"${p===0?" selected":""}>Человек 1</option><option value="1"${p===1?" selected":""}>Человек 2</option></select><input type="range" id="b${i}" min="0" max="35" step="0.5" value="${w}" style="grid-column:1/-1"></div>`).join("") + `<p class="small muted">Всего: <b id="btot"></b>. Хрупкие вещи OceanJet считает отдельно и дороже.</p>`;
function calc(){
  const kg = [0,0]; let tot = 0;
  BAGS.forEach((b,i) => { const w = +$("#b"+i).value; $("#o"+i).textContent = w + " кг"; kg[+$("#p"+i).value] += w; tot += w; });
  $("#btot").textContent = tot.toFixed(1) + " кг (у первого " + kg[0].toFixed(1) + ", у второго " + kg[1].toFixed(1) + ")";
  let sum = 0;
  const rows = FERRIES.map(f => { const v = fee(f,kg[0]) + fee(f,kg[1]); sum += f.name.includes("запасной") ? 0 : v;
    return `<div class="ferry"><span>${esc(f.name)}${f.est?" <span class='muted small'>(тариф за кг — оценка)</span>":""}<br><span class="muted small">бесплатно ${f.free} кг на человека</span></span><b>₱${fmt(v)}</b></div>`; }).join("");
  $("#bagresult").innerHTML = `<h3 style="font-size:18px">Доплата за перевес</h3>${rows}<div class="sum"><span>Итого по маршруту</span><span>₱${fmt(sum)} ≈ ${fmt(php2usd(sum)*R.rub_usd)} ₽</span></div><p class="small muted">Lite Ferries и Montenegro норму не публикуют — на RoRo обычно берут без доплаты или по ₱5–10 за кг у стойки. Носильщику ₱20–50 за чемодан.</p>`;
}
BAGS.forEach((b,i) => { $("#b"+i).addEventListener("input", calc); $("#p"+i).addEventListener("change", calc); }); calc();

/* ---------- visa ---------- */
$("#visacards").innerHTML = T.visa.map(v => {
  const dl = v.n===1 ? "2026-12-17" : "2027-01-15";
  const days = Math.ceil((new Date(dl+"T23:59:00") - new Date())/864e5);
  return `<div class="vcard reveal"><div class="kicker">Шаг ${v.n}</div><h3 style="margin:6px 0">${esc(v.title)}</h3>
   <div class="big">${esc(v.deadline)}</div><span class="count">${days>0?`осталось ${days} дн.`:"срок прошёл"}</span>
   <p><b>Когда:</b> ${esc(v.when)}<br><b>Где:</b> <a href="${esc(v.map)}" target="_blank" rel="noopener">${esc(v.where)}</a><br><b>Даёт:</b> ${esc(v.valid)}<br><b>Стоимость:</b> ${esc(v.cost)}</p>
   <b>Взять с собой</b><ul>${v.docs.map(d=>`<li>${esc(d)}</li>`).join("")}</ul><p class="small muted">${esc(v.alt)}</p></div>`;
}).join("");

/* ---------- budget ---------- */
let cur = "rub";
const conv = v => cur==="rub" ? fmt(usd2rub(v))+" ₽" : cur==="usd" ? "$"+fmt(v) : "₱"+fmt(usd2php(v));
function renderBudget(){
  $("#months").innerHTML = T.budget.map(b => {
    const pct = Math.min(100, usd2rub(b.total)/b.limit_rub*100), over = usd2rub(b.total) > b.limit_rub;
    return `<div class="panel month reveal in"><h3>${esc(b.label)}</h3><div class="muted small">${b.start.split("-").reverse().join(".")} – ${b.end.split("-").reverse().join(".")} · ${b.days} дн.</div>
      <div class="gauge ${over?"over":""}"><i data-w="${pct.toFixed(1)}"></i></div>
      <div class="small"><b>${conv(b.total)}</b> из ${cur==="rub"?fmt(b.limit_rub)+" ₽":conv(b.limit_rub/R.rub_usd)} · остаётся ${conv(Math.max(0,b.limit_rub/R.rub_usd-b.total))}</div>
      <div class="rows">${b.rows.map(([k,v])=>`<div class="row"><span>${esc(k)}</span><b>${conv(v)}</b></div>`).join("")}<div class="row tot"><span>Итого</span><b>${conv(b.total)}</b></div></div></div>`;
  }).join("");
  requestAnimationFrame(()=>setTimeout(()=>document.querySelectorAll(".gauge i").forEach(i=>i.style.width=i.dataset.w+"%"),120));
}
$("#budgetlead").innerHTML = `Курс: $1 = ₱${R.php_usd} и ${R.rub_usd} ₽ (ЦБ РФ, начало декабря 2026). Ноябрь уже прошёл, считаю декабрь и январь — оба месяца ниже 150 000 ₽.`;
$("#money").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; cur = b.dataset.c; document.querySelectorAll("#money button").forEach(x=>x.classList.toggle("on", x===b)); renderBudget(); });
renderBudget();

/* ---------- tips ---------- */
const TIPS = [
 ["Цена до посадки","Договоритесь об итоговой сумме за всю машину или трайсикл, с багажом, до какой точки. Покажите точку на карте."],
 ["Счётчик и Grab","Такси на Бохоле и в Маниле — по счётчику: скажите «meter po». Отказываются — вызывайте Grab."],
 ["Носильщики","В портах ₱20–50 за чемодан. Договоритесь до того, как отдадите вещи."],
 ["Багаж на паромах","Сдавайте чемоданы на каждого отдельно и разложите вес поровну: на OceanJet тариф за перевес до 30 кг ниже."],
 ["Наличные","Снимайте в банкоматах BDO, BPI или Metrobank, комиссия ~₱250. На Сикихоре и в Эль-Нидо банкоматы бывают пустыми — запас наличных на 3 дня."],
 ["Билеты на корабли","Atienza и Montenegro на январь раскупают за неделю. Покупайте заранее на сайте или в кассе, берите копию паспорта."],
];
$("#tipsgrid").innerHTML = TIPS.map(([a,b])=>`<div class="tip reveal"><b>${esc(a)}</b>${esc(b)}</div>`).join("");

/* ---------- sources & credits ---------- */
$("#sources").innerHTML = T.sources.map(([a,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(a)}</a></li>`).join("");
$("#upd").textContent = T.updated;
fetch("img/credits.json").then(r=>r.json()).then(c => {
  $("#credits").innerHTML = Object.keys(CAP).filter(k=>c[k]).map(k => `<li>${esc(CAP[k])}: <a href="${esc(c[k].page)}" target="_blank" rel="noopener">${esc((c[k].author||"Wikimedia Commons").slice(0,40))}</a>, ${esc(c[k].license)}</li>`).join("");
}).catch(()=>{});

/* ---------- lightbox ---------- */
const lb = $("#lb");
document.addEventListener("click", e => { const f = e.target.closest(".gallery figure"); if (!f) return; const k = f.dataset.k;
  $("img", lb).src = "img/"+k+".jpg"; $("p", lb).textContent = CAP[k]; lb.classList.add("on"); });
lb.addEventListener("click", () => lb.classList.remove("on"));
document.addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("on"); });

/* ---------- scroll fx ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in");
  const n = e.target.querySelector && e.target.querySelector("b[data-n]"); if (n) countUp(n); io.unobserve(e.target); } }), {threshold:.12});
document.querySelectorAll(".reveal").forEach(el => io.observe(el));
function countUp(el){ const to = +el.dataset.n, t0 = performance.now(); const step = t => { const k = Math.min(1,(t-t0)/1200); el.textContent = Math.round(to*(1-Math.pow(1-k,3))); if (k<1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
const mio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { if (e.target.id === "map") initBigMap(); else initMini(e.target); mio.unobserve(e.target); } }), {rootMargin:"200px"});
mio.observe($("#map")); document.querySelectorAll(".minimap").forEach(el => mio.observe(el));
const prog = $("#prog"), links = [...document.querySelectorAll("#navlinks a")];
const secs = navItems.map(([id]) => document.getElementById(id)).filter(Boolean);
addEventListener("scroll", () => {
  const h = document.documentElement, p = h.scrollTop / (h.scrollHeight - h.clientHeight);
  prog.style.width = (p*100).toFixed(2) + "%";
  let act = null; for (const s of secs) if (s.getBoundingClientRect().top < 120) act = s.id;
  const bar = $("#navlinks"); links.forEach(a => { const on = a.dataset.id === act; if (on && !a.classList.contains("on")) bar.scrollTo({left: a.offsetLeft - bar.clientWidth/2 + a.offsetWidth/2, behavior:"smooth"}); a.classList.toggle("on", on); });
}, {passive:true});
})();
