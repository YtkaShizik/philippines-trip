(function(){
"use strict";
const T = window.TRIP, R = T.rates, S = T.stops, L = T.legs;
const $ = (s, el = document) => el.querySelector(s);
// числа «2 051» и даты «29.12–03.01» не разрываются между строками
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]))
  .replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0").replace(/(\d)–(?=\d)/g, "$1\u2060–\u2060");
const gm = q => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const ext = (href, text, cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${esc(href)}" target="_blank" rel="noopener">${text}</a>`;
// [подпись](запрос для Google Карт) и **жирный**
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, a, q) => ext(gm(q.replace(/&amp;/g, "&")), a));
const fmt = n => Math.round(n).toLocaleString("ru-RU");
const usdRub = usd => fmt(usd * R.rub_usd) + " ₽";
const phpRub = php => fmt(php / R.php_usd * R.rub_usd) + " ₽";
const day = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const dm = s => s.slice(8, 10) + "." + s.slice(5, 7);
const rng = (a, b) => (a.slice(5, 7) === b.slice(5, 7) ? a.slice(8, 10) : dm(a)) + "–" + dm(b);
const plural = (n, one, few, many) => { const t = n % 10, h = n % 100; return n + " " + (t === 1 && h !== 11 ? one : t >= 2 && t <= 4 && (h < 12 || h > 14) ? few : many); };
const nights = n => plural(n, "ночь", "ночи", "ночей");
const daysW = n => plural(n, "день", "дня", "дней");

const CAP = {moal_sardines:"Сардины у Панагсамы",moal_turtle:"Черепаха у рифа",moal_kawasan:"Водопады Кавасан",moal_pescador:"Остров Пескадор",moal_panagsama:"Риф Панагсамы",
 pang_alona:"Пляж Алона",pang_choco:"Шоколадные холмы",pang_tarsier:"Долгопят",pang_loboc:"Река Лобок",pang_cave:"Пещера Хинагданан",pang_balicasag:"Риф Бальикасага",
 siq_cambugahay:"Водопады Камбугахай",siq_paliton:"Пляж Палитон",siq_lazi:"Церковь Ласи",siq_balete:"Дерево балете",siq_salagdoong:"Пляж Салагдунг",siq_sanjuan:"Берег Сан-Хуана",
 dum_rizal:"Набережная Ризаля",dum_apo:"Черепахи у Апо",dum_belfry:"Колокольня",dum_silliman:"Университет Силлиман",
 ilo_esplanade:"Набережная Эспланада",ilo_molo:"Церковь Моло",ilo_miagao:"Церковь Миагао",ilo_guimaras:"Монастырь на Гимарасе",ilo_jaro:"Собор Харо",
 bor_white:"Пляж White Beach",bor_puka:"Пляж Пука",bor_paraw:"Парусник парао",bor_luho:"Вид с горы Лухо",bor_bulabog:"Пляж Булабог",
 pg_sabang:"Бухта Сабанг",pg_white:"Пляж White Beach",pg_tamaraw:"Водопад Тамарау",
 cor_kayangan:"Озеро Каянган",cor_twin:"Лагуна Twin Lagoon",cor_barracuda:"Озеро Барракуда",cor_tapyas:"Гора Тапьяс",cor_maquinit:"Источник Макинит",cor_town:"Корон вечером",
 eln_biglagoon:"Big Lagoon",eln_smalllagoon:"Small Lagoon",eln_bacuit:"Залив Бакуит",eln_nacpan:"Пляж Накпан",eln_corong:"Пляж Коронг-Коронг",eln_town:"Эль-Нидо",
 bac_ruins:"Руины The Ruins",bac_capitol:"Озеро у Капитолия",bac_cathedral:"Собор Сан-Себастьян",bac_silay:"Balay Negrense в Силае",bac_mambukal:"Источники Мамбукал",
 tag_taal:"Вулкан Тааль",tag_park:"People's Park",tag_cross:"Crosswinds",tag_sky:"Sky Ranch",bgc_high:"Bonifacio High Street",bgc_sky:"Район BGC",bgc_burgos:"Burgos Circle",
 mnl_intramuros:"Интрамурос",mnl_santiago:"Форт Сантьяго",mnl_agustin:"Церковь Сан-Агустин",mnl_binondo:"Чайнатаун Бинондо",mnl_museum:"Национальный музей",mnl_bay:"Манильский залив"};
// короткая строка билета: значок, перевозчики, когда выезжать
const LEG = {
  l1:["🚌","Автобус Ceres и паром Lite Ferries","выезд 8:30, паром в 14:00"],
  l2:["⛴","Паром OceanJet","15:20, в пути 1 ч 40 мин"],
  l3:["⛴","Паром Montenegro","10:00 или 14:00, в пути 2 ч"],
  l4:["🚌","Автобус Ceres через Мабинай","выезд ~7:00, в пути ~6 ч"],
  l4b:["⛴","Паром OceanJet","13:00 или 16:00, в пути ~1 ч"],
  l5:["🚌","Автобус Ceres до Катиклана и лодка","выезд 7:00, в пути ~7,5 ч"],
  l6:["🚢","2GO до Батангаса и корабль Atienza","выход в 14:00, две ночи на борту"],
  l7:["⛴","Скоростной паром Atienza","7:00, в пути ~3,5 ч"],
  l8:["⛴","Скоростной паром Atienza","12:30, в пути ~3,5 ч"],
  l9:["🚢","2GO до Манилы и Grab","20:30, ночь на борту"],
  l10:["🚕","Grab до BGC","выезд после 10:00, ~2 ч"],
  l11:["✈","Grab до аэропорта","выезд за 4 ч до вылета"]};

const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const dayDiff = s => Math.round((day(s) - today) / 864e5);
const curIdx = S.findIndex(s => today >= day(s.ci) && today < day(s.co));

/* ---------- шапка и «сейчас» ---------- */
$("#span").textContent = `${dm(S[0].ci)}.2026 – ${dm(S[S.length-1].co)}.2027, ${S.length} остановок, только паромы и автобусы`;
(function(){
  const legToday = L.findIndex((l, i) => dayDiff(S[i].co) === 0);
  let t = "";
  if (today < day(S[0].ci)) t = `<b>Поездка начнётся ${dm(S[0].ci)}.</b>`;
  else if (today > day(S[S.length-1].co)) t = "<b>Поездка завершена.</b>";
  else if (legToday >= 0) { const l = L[legToday];
    t = `<b>Сегодня переезд: ${esc(l.frm)} → ${esc(l.to)}</b><span>${esc(LEG[l.id][2])}. <a href="#${l.id}">Как ехать</a></span>`; }
  else if (curIdx >= 0) { const s = S[curIdx], l = L[curIdx];
    t = `<b>Сейчас ${esc(s.name)}, ещё ${nights(dayDiff(s.co))}</b>`;
    if (l) t += `<span>${dm(s.co)} переезд в ${esc(l.to)}: ${esc(LEG[l.id][2])}. <a href="#${l.id}">Как ехать</a></span>`; }
  else { const i = L.findIndex((l, i) => S[i + 1] && today > day(S[i].co) && today < day(S[i + 1].ci));
    if (i >= 0) t = `<b>В пути: ${esc(L[i].frm)} → ${esc(L[i].to)}</b><span>Прибытие ${dm(S[i + 1].ci)}.</span>`; }
  $("#now").innerHTML = t;
})();

/* ---------- линия маршрута ---------- */
$("#line").innerHTML = "<ol>" + S.map((s, i) => {
  const cur = i === curIdx, cls = cur ? "cur" : day(s.co) <= today ? "past" : "";
  return `<li class="st ${cls}"><a href="#${s.id}"${cur ? ' aria-current="step"' : ""}>${cur ? '<span class="boat" aria-hidden="true">⛵</span>' : ""}<i>${i + 1}</i><b>${esc(s.name)}</b><span>${rng(s.ci, s.co)}</span></a></li>`;
}).join("") + "</ol>";
const lineEl = $("#line"), lineHint = () => lineEl.classList.toggle("more", lineEl.scrollLeft + lineEl.clientWidth < lineEl.scrollWidth - 4);
lineEl.addEventListener("scroll", lineHint, {passive:true}); addEventListener("resize", lineHint); requestAnimationFrame(lineHint);
if (curIdx > 1) requestAnimationFrame(() => { const el = $("#line"), st = el.querySelectorAll(".st")[curIdx - 1]; if (el.scrollWidth > el.clientWidth) el.scrollLeft = st.getBoundingClientRect().left - el.querySelector("ol").getBoundingClientRect().left; });

/* ---------- виза и бюджет ---------- */
(function(){
  let html = "";
  const vi = T.visa_info, left = dayDiff(vi.until);
  if (left >= 0) html += `<a class="tile" href="#d-visa"><h2>Виза действует</h2><div class="v${left <= 5 ? " warn" : ""}">до ${dm(vi.until)}</div><p>${esc(vi.tile)}</p></a>`;
  html += `<a class="tile" href="#d-budget"><h2>Лимит 150 тыс. ₽ в месяц</h2>` + T.budget.map(b => {
    const r = b.total * R.rub_usd, p = Math.min(100, r / b.limit_rub * 100);
    return `<div class="mrow"><span>${esc(b.label.split(" ")[0])}</span><b>${(r / 1000).toFixed(1).replace(".", ",")} тыс.</b></div><div class="bar${p > 97 ? " hot" : ""}"><i style="width:${p.toFixed(1)}%"></i></div>`;
  }).join("") + `</a>`;
  $("#tiles").innerHTML = html;
})();

/* ---------- что забронировать первым ---------- */
$("#todo").innerHTML = `<h2>Забронировать первым</h2><ul>${T.todo.map(([w, t, u]) => `<li><b>${esc(w)}</b>${ext(u, esc(t))}</li>`).join("")}</ul>`;

/* ---------- остановки ---------- */
const wifiText = w => !w || w === "—" ? "" : /^\d+([,.]\d)?$/.test(w) ? `Wi-Fi: ${w} из 10 в отзывах` : `Wi-Fi: ${w}`;
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
function hotelHTML(h, j, s){
  const c = h.checks || {};
  const facts = [esc(h.rating.replace(/ · /g, ", ")), esc(h.size), esc(cap1(h.near))];
  facts.push(c.hot === "да" ? `<span class="ok">Горячая вода есть</span>` : c.hot === "слабый" ? `<span class="no">Нагреватель есть, но слабый</span>` : `<span class="no">Горячую воду уточнить у хозяина</span>`);
  const w = wifiText(c.wifi); if (w) facts.push(esc(w));
  const extra = [];
  if (c.clean && c.clean !== "—") extra.push(/\d/.test(c.clean) ? `чистота ${c.clean}` : `чистоту ${c.clean}`);
  if (c.quiet && c.quiet !== "—") extra.push(c.quiet);
  if (extra.length) facts.push(esc(cap1(extra.join(", "))));
  const plats = ["Booking", "Agoda", "Trip.com", "Airbnb"].filter(p => (h.links || {})[p]).map(p => {
    const v = h.prices[p];
    return ext(h.links[p], v == null ? `${p}: мест нет` : `${p} $${fmt(v)}`, v === h.best ? "best" : "");
  }).join("");
  const tag = j === 0 ? (s && s.chosen ? "Ваш выбор" : "Входит в бюджет") : "";
  return `<article class="hotel${j === 0 ? " pick" : ""}">
    <div><h4>${ext(gm(h.coords), esc(h.name))}</h4>${tag ? `<p class="tag">${tag}</p>` : ""}</div>
    <ul class="facts">${facts.map(f => `<li>${f}</li>`).join("")}</ul>
    <div class="pm"><p class="p">${esc(h.pros[0])}</p><p class="m">${esc(h.cons[0])}</p></div>
    <div class="plat">${plats}</div>
  </article>`;
}
function legHTML(l, i){
  const [ico, who, when] = LEG[l.id];
  return `<details class="leg${day(S[i].co) < today ? " past" : ""}" id="${l.id}"><summary><span class="ico" aria-hidden="true">${ico}</span>
    <span class="w"><b>${dm(S[i].co)}: ${esc(l.frm)} → ${esc(l.to)}</b><span>${esc(who)}, ${esc(when)}</span></span>
    <span class="sum"><b>₱${fmt(l.total)}</b><small>${phpRub(l.total)} на двоих</small></span></summary>
    <ol class="steps">${l.steps.map(([t, c]) => `<li><span>${rich(t)}</span><em>₱${fmt(c)}</em></li>`).join("")}</ol>
    <p class="note">${rich(l.note)}${l.src ? " " + ext(l.src, "Источник") : ""}</p></details>`;
}
function stopHTML(s, i){
  const cur = i === curIdx, past = day(s.co) <= today, pick = s.hotels && s.hotels[0];
  const hn = past ? "" : s.stay ? s.stay.name : pick ? pick.name : "";
  const pr = past ? `<small>пройдено</small>` : s.stay ? `<b>₱1 100</b><small>за ночь</small>` : pick ? `<b>$${fmt(pick.best)}</b><small>${usdRub(pick.best)}</small>` : "";
  const photos = s.photos.filter(k => CAP[k]);
  const days = s.days.map(([d, t, c]) =>
    `<li><span class="dd">${esc(d)}</span><span>${rich(t)}${c ? ` <span class="cost">${esc(c)}</span>` : ""}</span></li>`).join("");
  return `<details class="stop${cur ? " cur" : ""}${past ? " past" : ""}" id="${s.id}"${cur ? " open" : ""}>
    <summary><span class="n">${i + 1}</span><span><h2>${esc(s.name)}</h2><span class="d">${rng(s.ci, s.co)}, ${nights(s.nights)}</span></span><span class="hn">${esc(hn)}</span><span class="pr">${pr}</span></summary>
    <div class="body">
      <p class="lede">${rich(s.lede)}</p>
      <div class="photos" style="--n:${photos.length}">${photos.map((k, n) => `<button type="button" data-s="${i}" data-i="${n}" aria-label="Фото: ${esc(CAP[k])}"><img loading="lazy" src="img/${k}.jpg" alt=""><span>${esc(CAP[k])}</span></button>`).join("")}</div>
      ${days ? `<ul class="days">${days}</ul>` : ""}
      ${s.food && !past ? `<p class="food"><b>Где поесть.</b> ${rich(s.food)}</p>` : ""}
      ${s.stay && !past ? `<p class="stay">${esc(s.stay.name)}: ${esc(s.stay.note)}.</p>` : ""}
      ${s.hotels && !past ? `<h3 class="hh">${s.chosen ? "Где живёте" : "Где жить"}</h3><p>${s.chosen ? `Цена за ${nights(s.nights)} на двоих, с налогами, на ${T.updated}.` : `Цены за ${nights(s.nights)} на двоих, с налогами и сборами, на ${T.updated}. Подсвечена самая низкая.`}</p><div class="hotels">${s.hotels.map((h, j) => hotelHTML(h, j, s)).join("")}</div>${s.hnote ? `<p class="hnote">${esc(s.hnote)}</p>` : ""}` : ""}
    </div></details>`;
}
$("#stops").innerHTML = S.map((s, i) => stopHTML(s, i) + (L[i] && day(S[i].co) >= today ? legHTML(L[i], i) : "")).join("");

/* ---------- ссылки на разделы открывают их ---------- */
function openTarget(id){ const el = document.getElementById(id); if (el && el.tagName === "DETAILS") el.open = true; }
document.addEventListener("click", e => { const a = e.target.closest("a[href^='#']"); if (a) openTarget(a.getAttribute("href").slice(1)); });
if (location.hash) openTarget(decodeURIComponent(location.hash.slice(1)));
addEventListener("hashchange", () => openTarget(decodeURIComponent(location.hash.slice(1))));

/* ---------- карта: Leaflet грузится, только когда карту открыли ---------- */
const WAY = [[9.9491,123.3692],[10.10,123.60],[9.880,123.600],[9.800,123.790],[9.5487,123.7737],[9.645,123.850],[9.215,123.515],[9.158,123.4955],[9.215,123.515],[9.3076,123.3087],
 [9.73,122.92],[10.67,122.95],[10.70,122.57],[11.15,122.33],[11.93,121.95],[11.96,121.926],[11.93,121.95],[12.6,121.75],[13.3,121.45],[13.75,121.05],
 [13.3,120.6],[12.3,120.3],[11.999,120.203],[11.6,119.75],[11.18,119.39],[11.6,119.75],[11.999,120.203],[12.6,119.95],[13.9,120.2],[14.61,120.96],[14.1153,120.9621],[14.556,121.053],[14.509,121.019]];
const dMap = $("#d-map");
dMap.addEventListener("toggle", () => {
  if (!dMap.open || dMap.dataset.done) return; dMap.dataset.done = "1";
  const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(css);
  const js = document.createElement("script"); js.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"; js.onload = drawMap; document.body.appendChild(js);
});
function drawMap(){
  const Lf = window.L, m = Lf.map("map", {scrollWheelZoom:false});
  Lf.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom:18, attribution:"© OpenStreetMap"}).addTo(m);
  Lf.polyline(WAY, {color:"#0e6584", weight:3, dashArray:"8 10"}).addTo(m);
  const pins = [];   // остановки в одном месте (Корон до и после Эль-Нидо) — одна метка «8, 10»
  S.forEach((s, i) => { const p = pins.find(p => p.at.join() === s.coords.join()); p ? p.st.push([s, i]) : pins.push({at:s.coords, st:[[s, i]]}); });
  pins.forEach(p => { const w = p.st.length > 1 ? 46 : 26;
    Lf.marker(p.at, {title:p.st[0][0].name, icon:Lf.divIcon({className:"", html:`<div class="pin" style="width:${w}px">${p.st.map(x => x[1] + 1).join(", ")}</div>`, iconSize:[w,26], iconAnchor:[w / 2,13]})})
      .addTo(m).bindPopup(p.st.map(([s]) => `<b>${esc(s.name)}</b>, ${rng(s.ci, s.co)}<br><a href="#${s.id}">Открыть остановку</a>`).join("<br>")); });
  m.fitBounds(Lf.latLngBounds(WAY).pad(.05));
}
if (matchMedia("(min-width:1100px)").matches) dMap.open = true;

/* ---------- перевес багажа ---------- */
const BAGS = [["Большой чемодан 1",25,0],["Большой чемодан 2",25,1],["Маленький чемодан 1",10.5,0],["Маленький чемодан 2",10.5,1]];
const FERRY = [
  {n:"OceanJet: Бакалод → Илоило", free:10, t:[[10,10],[30,20],[1e9,25]]},
  {n:"2GO: Катиклан → Батангас", free:50, t:[[1e9,25]], est:1},
  {n:"Atienza: Батангас → Корон", free:25, t:[[1e9,25]], est:1},
  {n:"2GO: Корон → Манила", free:50, t:[[1e9,25]], est:1}];
const kg = w => String(w).replace(".", ",") + " кг";
const fee = (f, w) => { const x = Math.max(0, w - f.free); return x ? x * f.t.find(([lim]) => x <= lim)[1] : 0; };
$("#calc").innerHTML = `<p>Укажите вес каждого чемодана и на кого он записан. Нормы OceanJet и 2GO — с сайтов перевозчиков. Цена лишнего килограмма у Atienza и 2GO — оценка.</p>` +
  BAGS.map(([n, w, p], i) => `<div class="bagrow"><label for="b${i}">${n}</label><output id="o${i}" for="b${i}"></output>
    <select id="p${i}" aria-label="На кого записан: ${n}"><option value="0"${p ? "" : " selected"}>на 1-го</option><option value="1"${p ? " selected" : ""}>на 2-го</option></select>
    <input type="range" id="b${i}" min="0" max="35" step="0.5" value="${w}"></div>`).join("") + `<div class="fees" id="fees"></div>`;
function calc(){
  const per = [0, 0];
  BAGS.forEach((b, i) => { const w = +$("#b" + i).value; $("#o" + i).textContent = kg(w); per[+$("#p" + i).value] += w; });
  let sum = 0;
  const rows = FERRY.map(f => { const v = fee(f, per[0]) + fee(f, per[1]); sum += v;
    return `<div class="fee"><span>${esc(f.n)}<small>бесплатно ${f.free} кг на человека${f.est ? ", тариф — оценка" : ""}</small></span><b>₱${fmt(v)}</b></div>`; }).join("");
  $("#fees").innerHTML = rows + `<div class="fee t"><span>Итого за перевес (${kg(per[0])} и ${kg(per[1])})</span><b>₱${fmt(sum)}</b></div>`;
}
BAGS.forEach((b, i) => { $("#b" + i).addEventListener("input", calc); $("#p" + i).addEventListener("change", calc); });
calc();

/* ---------- виза, бюджет, советы, источники ---------- */
const V = T.visa_info;
$("#visa").innerHTML = `<div class="vis"><h3>${esc(V.title)}.${V.until.slice(0, 4)} включительно</h3><ul>${V.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
$("#budget").innerHTML = T.budget.map(b => `<div class="mon"><h3>${esc(b.label)}: ${usdRub(b.total)}</h3>` +
  b.rows.map(([k, v]) => `<div class="brow"><span>${esc(k)}</span><span>${usdRub(v)}</span></div>`).join("") + `</div>`).join("") +
  `<p class="rate">Курс: $1 = ₱${String(R.php_usd).replace(".", ",")} = ${fmt(R.rub_usd)} ₽. Жильё посчитано по варианту «Входит в бюджет». Билет домой и страховка не входят. ${esc(T.food_note)}</p>`;
const TIPS = [
 "Цену трайсикла или лодки договаривайтесь до посадки: за всю машину, с багажом и до какой точки.",
 "В Маниле и Тагайтае вызывайте Grab: цена видна заранее.",
 "Носильщику в порту ₱20–50 за чемодан, сумму называйте заранее.",
 "На OceanJet в Илоило сдавайте багаж на каждого отдельно: так перевес дешевле.",
 "В Эль-Нидо берите только маленькие чемоданы, большие оставьте в отеле на Короне.",
 "Снимайте деньги в банкоматах BDO, BPI или Metrobank, комиссия ~₱250. В Короне и Эль-Нидо держите наличные на 3 дня.",
 "На Atienza и 2GO берите с собой паспорта и копии: билеты именные."];
$("#tips").innerHTML = TIPS.map(t => `<li>${esc(t)}</li>`).join("");
fetch("img/credits.json").then(r => r.json()).then(c => {
  $("#sources").innerHTML = `<ul>${T.sources.map(([a, u]) => `<li>${ext(u, esc(a))}</li>`).join("")}</ul>
    <p>Фото мест — с Wikimedia Commons, свободные лицензии. Фото номеров смотрите по ссылкам Booking, Agoda и Airbnb.</p>
    <ul class="cr">${Object.keys(CAP).filter(k => c[k] && S.some(s => s.photos.includes(k))).map(k => `<li>${esc(CAP[k])}: ${ext(c[k].page, esc((c[k].author || "Wikimedia Commons").slice(0, 40)))}, ${esc(c[k].license)}</li>`).join("")}</ul>`;
}).catch(() => {});
$("#foot").textContent = `Цены проверены ${T.updated}. Отели — итог с налогами на двоих, паромы — по сайтам перевозчиков. Ничего не забронировано.`;

/* ---------- просмотр фото: клик, стрелки, Esc ---------- */
const lb = $("#lb"); let lbS = 0, lbI = 0;
function show(){ const k = S[lbS].photos.filter(x => CAP[x])[lbI]; $("img", lb).src = "img/" + k + ".jpg"; $("img", lb).alt = CAP[k]; $("p", lb).textContent = CAP[k]; }
document.addEventListener("click", e => { const b = e.target.closest(".photos button"); if (!b) return;
  lbS = +b.dataset.s; lbI = +b.dataset.i; show(); lb.classList.add("on"); });
lb.addEventListener("click", () => lb.classList.remove("on"));
document.addEventListener("keydown", e => {
  if (!lb.classList.contains("on")) return;
  const n = S[lbS].photos.filter(x => CAP[x]).length;
  if (e.key === "Escape") lb.classList.remove("on");
  if (e.key === "ArrowRight") { lbI = (lbI + 1) % n; show(); }
  if (e.key === "ArrowLeft") { lbI = (lbI + n - 1) % n; show(); }
});
})();
