(function(){
"use strict";
const T = window.TRIP, R = T.rates;
const $ = (s, el=document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]));
const gm = q => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m,a,b) => `<a href="${gm(b.replace(/&amp;/g,"&"))}" target="_blank" rel="noopener">${a}</a>`);
const fmt = n => Math.round(n).toLocaleString("ru-RU");
const rub = usd => fmt(usd * R.rub_usd) + " ₽";
const phpRub = php => fmt(php / R.php_usd * R.rub_usd) + " ₽";
const dm = s => s.slice(8,10) + "." + s.slice(5,7);
const rng = (a,b) => (a.slice(5,7) === b.slice(5,7) ? a.slice(8,10) : dm(a)) + "–" + dm(b);
const day = s => new Date(s + "T00:00:00");
const nightsW = n => n + " " + (n % 10 === 1 && n !== 11 ? "ночь" : (n % 10 >= 2 && n % 10 <= 4 && (n < 10 || n > 20)) ? "ночи" : "ночей");

const CAP = {moal_sardines:"Сардины у Панагсамы",moal_turtle:"Черепаха у рифа",moal_kawasan:"Водопады Кавасан",moal_pescador:"Остров Пескадор",moal_panagsama:"Риф Панагсамы",
 pang_alona:"Пляж Алона",pang_choco:"Шоколадные холмы",pang_tarsier:"Долгопят",pang_loboc:"Река Лобок",pang_cave:"Пещера Хинагданан",pang_balicasag:"Риф Бальикасага",
 siq_cambugahay:"Водопады Камбугахай",siq_paliton:"Пляж Палитон",siq_lazi:"Церковь Ласи",siq_balete:"Дерево балете",siq_salagdoong:"Пляж Салагдунг",siq_sanjuan:"Берег Сан-Хуана",
 dum_rizal:"Rizal Boulevard",dum_apo:"Черепахи у Апо",dum_belfry:"Колокольня",dum_silliman:"Силлиман",
 ilo_esplanade:"Набережная Esplanade",ilo_molo:"Церковь Моло",ilo_miagao:"Церковь Миагао",ilo_guimaras:"Монастырь на Гимарасе",ilo_jaro:"Собор Харо",
 bor_white:"White Beach",bor_puka:"Пляж Пука",bor_paraw:"Парусник парао",bor_luho:"Вид с горы Лухо",bor_bulabog:"Пляж Булабог",
 pg_sabang:"Бухта Сабанг",pg_white:"White Beach",pg_tamaraw:"Водопад Тамарау",
 cor_kayangan:"Озеро Каянган",cor_twin:"Twin Lagoon",cor_barracuda:"Озеро Барракуда",cor_tapyas:"Гора Тапьяс",cor_maquinit:"Источник Макинит",cor_town:"Корон вечером",
 eln_biglagoon:"Big Lagoon",eln_smalllagoon:"Small Lagoon",eln_bacuit:"Залив Бакуит",eln_nacpan:"Пляж Накпан",eln_corong:"Коронг-Коронг",eln_town:"Эль-Нидо",
 mnl_intramuros:"Интрамурос",mnl_santiago:"Форт Сантьяго",mnl_agustin:"Сан-Агустин",mnl_binondo:"Бинондо",mnl_museum:"Национальный музей",mnl_bay:"Манильский залив"};
// short ticket line for every transfer: icon, carriers, departure
const LEG = {
  l1:["🚌","Автобус Ceres + паром Lite Ferries","выезд 8:30, паром в 14:00"],
  l2:["⛴","OceanJet","15:20 → 17:00"],
  l3:["⛴","Montenegro","10:00 или 14:00, 2 ч"],
  l4:["🚌","Ceres до Бакалода + OceanJet","выезд 4:30, паром 13:00 или 16:00"],
  l5:["🚌","Ceres до Катиклана + лодка","выезд 7:00, ~7,5 ч"],
  l6:["⛴","Starlite до Роксаса + автобус","выезд 7:00, 9–10 ч"],
  l7:["🚢","RoRo в Батангас + корабль Atienza","Atienza в 18:00, ночь на борту"],
  l8:["⛴","Montenegro","6:00 или 8:00, ~3,5 ч"],
  l9:["🚢","Корабль Atienza","30–36 ч, две ночи на борту"],
  l10:["✈","Grab в аэропорт","за 4 ч до вылета"]};

const today = new Date(); today.setHours(12,0,0,0);
const S = T.stops, L = T.legs;
const legDate = i => S[i].co;                        // transfer i leaves on checkout day of stop i
const curIdx = S.findIndex(s => today >= day(s.ci) && today < day(s.co));
const nextLeg = L.findIndex((l,i) => day(legDate(i)) >= new Date(today.toDateString()));

/* ---------- header + now ---------- */
$("#span").textContent = `19.11.2026 – 21.01.2027, 10 остановок, паромы и автобусы`;
(function(){
  let t;
  if (curIdx < 0 && today < day(S[0].ci)) t = "Поездка ещё не началась.";
  else if (curIdx < 0 && nextLeg < 0) t = "Поездка завершена.";
  else {
    const s = S[curIdx] || S[0];
    t = `Сейчас <b>${esc(s.name)}</b>.`;
    if (nextLeg >= 0) {
      const l = L[nextLeg], d = Math.round((day(legDate(nextLeg)) - new Date(today.toDateString()))/864e5);
      t += ` ${d === 0 ? "Сегодня" : d === 1 ? "Завтра" : `Через ${d} дн., ${dm(legDate(nextLeg))},`} переезд в ${esc(l.to)}: ${esc(LEG[l.id][2])}. <a href="#${l.id}">Как ехать</a>`;
    }
  }
  $("#now").innerHTML = t;
})();

/* ---------- route line ---------- */
$("#line").innerHTML = "<ol>" + S.map((s,i) => {
  const cls = i === curIdx ? "cur" : (day(s.co) <= today ? "past" : "");
  return `<li class="st ${cls}">${i === curIdx ? '<span class="boat" aria-hidden="true">⛵</span>' : ""}<a href="#${s.id}"><i>${i+1}</i><b>${esc(s.name)}</b><span>с ${dm(s.ci)}</span></a></li>`;
}).join("") + "</ol>";
if (curIdx > 1) requestAnimationFrame(() => { const el = $("#line"); el.scrollLeft = (curIdx - 1) * 76; });

/* ---------- tiles ---------- */
(function(){
  const vNext = T.visa.find(v => day(v.n === 1 ? "2026-12-17" : "2027-01-15") >= today) || T.visa[1];
  const vDl = vNext.n === 1 ? "2026-12-17" : "2027-01-15";
  const vDays = Math.ceil((day(vDl) - today)/864e5);
  const visa = `<a class="tile" href="#d-visa" data-open="d-visa"><h2>Виза</h2><div class="v ${vDays <= 10 ? "warn" : ""}">до ${dm(vDl)}</div><p>продление №${vNext.n}, через ${vDays} дн.</p></a>`;
  const money = `<a class="tile" href="#d-budget" data-open="d-budget"><h2>Лимит 150 тыс. ₽</h2>` + T.budget.map(b => { const r = b.total * R.rub_usd, p = Math.min(100, r / b.limit_rub * 100);
    return `<div class="mrow"><span>${esc(b.label.split(" ")[0])}</span><b>${(r/1000).toFixed(1).replace(".",",")}</b></div><div class="bar ${p > 97 ? "hot" : ""}"><i style="width:${p.toFixed(1)}%"></i></div>`; }).join("") + `</a>`;
  $("#tiles").innerHTML = visa + money;
})();

/* ---------- stops ---------- */
function hotel(h, j){
  const plats = ["Booking","Agoda","Trip.com"].map(p => {
    const v = h.prices[p], link = (h.links||{})[p];
    if (!link) return "";
    if (v == null) return `<a href="${esc(link)}" target="_blank" rel="noopener">${p}</a>`;
    return `<a class="${v === h.best ? "best" : ""}" href="${esc(link)}" target="_blank" rel="noopener">${p} $${fmt(v)}</a>`;
  }).join("");
  const c = h.checks || {};
  const hot = c.hot === "да" ? `<span class="ok">горячая вода есть</span>` : c.hot === "?" ? `<span class="no">горячую воду уточнить</span>` : `<span class="no">горячая вода: ${esc(c.hot)}</span>`;
  const wifi = c.wifi && c.wifi !== "—" ? `, Wi-Fi ${esc(c.wifi)}/10` : "";
  return `<div class="hotel ${j === 0 ? "pick" : ""}">
    <h4><a href="${gm(h.coords)}" target="_blank" rel="noopener">${esc(h.name)}</a>${j === 0 ? '<span class="tag">в бюджете</span>' : ""}</h4>
    <div class="facts">${esc(h.rating.replace(/ · /g, ", "))}. ${esc(h.size)}, ${esc(h.near)}. ${hot}${wifi}</div>
    <div class="plat">${plats}</div>
    <div class="pm"><div class="p">${esc(h.pros[0])}</div><div class="m">${esc(h.cons[0])}</div></div>
  </div>`;
}
function leg(l, i){
  const [ico, who, when] = LEG[l.id];
  return `<details class="leg" id="${l.id}"><summary><span class="ico" aria-hidden="true">${ico}</span>
    <span class="w"><b>${dm(legDate(i))} ${esc(l.frm)} → ${esc(l.to)}</b><span>${esc(who)}, ${esc(when)}</span></span>
    <span class="sum">₱${fmt(l.total)}<small>${phpRub(l.total)} на двоих</small></span></summary>
    <ol>${l.steps.map(([t,c]) => `<li><em>₱${fmt(c)}</em>${rich(t)}</li>`).join("")}</ol>
    <p class="note">${rich(l.note)}${l.src ? ` <a href="${esc(l.src)}" target="_blank" rel="noopener">Источник</a>` : ""}</p></details>`;
}
$("#stops").innerHTML = S.map((s,i) => {
  const past = day(s.co) <= today, cur = i === curIdx;
  const pick = s.hotels ? s.hotels[0] : null;
  const right = s.stay ? `<b>₱1 100</b>за ночь` : pick ? `<b>$${fmt(pick.best)}</b>жильё` : "";
  const photos = (s.photos||[]).filter(k => CAP[k]).map(k => `<button data-k="${k}" aria-label="${esc(CAP[k])}"><img loading="lazy" src="img/${k}.jpg" alt=""><span>${esc(CAP[k])}</span></button>`).join("");
  const days = s.days.map(([d,t,c]) => `<li><span class="dd">${esc(d)}</span><span>${rich(t)}${c ? `<em>${esc(c)}</em>` : ""}</span></li>`).join("");
  const stay = s.stay ? `<p class="stay">${esc(s.stay.name)}: ${esc(s.stay.note)}.</p>` : "";
  const hotels = s.hotels ? `<h4 class="sub">Где жить</h4>${s.hotels.map(hotel).join("")}` : "";
  return `<details class="stop ${cur ? "cur" : ""} ${past ? "past" : ""}" id="${s.id}" ${cur ? "open" : ""}>
    <summary><span class="n">${i+1}</span><span><h3>${esc(s.name)}</h3><span class="d">${rng(s.ci,s.co)}, ${nightsW(s.nights)}</span></span><span class="h">${right}</span></summary>
    <div class="body"><p class="lede">${rich(s.lede)}</p><div class="strip">${photos}</div><ul class="days">${days}</ul>${stay}${hotels}</div>
  </details>` + (L[i] ? leg(L[i], i) : "");
}).join("");

/* ---------- open targets from tiles / links ---------- */
function openTarget(id){ const el = document.getElementById(id); if (el && el.tagName === "DETAILS") el.open = true; }
document.addEventListener("click", e => { const a = e.target.closest("a[href^='#']"); if (!a) return; openTarget(a.getAttribute("href").slice(1)); });
if (location.hash) openTarget(location.hash.slice(1));

/* ---------- map (loads only when opened) ---------- */
const WAY = [[9.9491,123.3692],[10.10,123.60],[9.880,123.600],[9.800,123.790],[9.5487,123.7737],[9.645,123.850],[9.215,123.515],[9.158,123.4955],[9.215,123.515],[9.3076,123.3087],
 [9.73,122.92],[10.67,122.95],[10.70,122.57],[11.15,122.33],[11.93,121.95],[11.96,121.926],[11.93,121.95],[12.59,121.52],[13.41,121.18],[13.5206,120.9755],[13.75,121.05],
 [13.3,120.6],[12.3,120.3],[11.999,120.203],[11.6,119.75],[11.18,119.39],[12.2,119.6],[13.5,120.3],[14.577,120.981]];
$("#d-map").addEventListener("toggle", function(){
  if (!this.open || this.dataset.done) return; this.dataset.done = 1;
  const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(css);
  const js = document.createElement("script"); js.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
  js.onload = L_init;
  document.body.appendChild(js);
});
function L_init(){
  const Lf = window.L, m = Lf.map("map", {scrollWheelZoom:false});
  Lf.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom:18, attribution:"© OpenStreetMap"}).addTo(m);
  Lf.polyline(WAY, {color:"#0a5a78", weight:3, dashArray:"8 10"}).addTo(m);
  S.forEach((s,i) => {
    Lf.marker(s.coords, {icon: Lf.divIcon({className:"", html:`<div class="pin">${i+1}</div>`, iconSize:[26,26], iconAnchor:[13,13]})}).addTo(m)
      .bindPopup(`<b>${esc(s.name)}</b>, ${dm(s.ci)}–${dm(s.co)}<br><a href="#${s.id}">Открыть</a>`);
    (s.hotels||[]).slice(0,1).forEach(h => Lf.circleMarker(h.coords.split(",").map(Number), {radius:5, color:"#0f9a8a"}).addTo(m).bindPopup(esc(h.name)));
  });
  m.fitBounds(Lf.latLngBounds(WAY).pad(.05));
}

/* ---------- bags ---------- */
const BAGS = [["Большой чемодан 1",25,0],["Большой чемодан 2",25,1],["Маленький 1",10.5,0],["Маленький 2",10.5,1]];
const FERRY = [
  {n:"OceanJet Тагбиларан → Сикихор", free:10, t:[[10,15],[30,25],[1e9,30]]},
  {n:"OceanJet Бакалод → Илоило", free:10, t:[[10,10],[30,20],[1e9,25]]},
  {n:"Starlite Катиклан → Роксас", free:50, t:[[1e9,10]]},
  {n:"Atienza Батангас → Корон", free:25, t:[[1e9,25]], est:1},
  {n:"Atienza Эль-Нидо → Манила", free:25, t:[[1e9,25]], est:1}];
const fee = (f,kg) => { const x = Math.max(0, kg - f.free); return x ? x * f.t.find(([lim]) => x <= lim)[1] : 0; };
$("#calc").innerHTML = `<p>Вес каждого чемодана и кто его сдаёт. Тарифы — с сайта OceanJet (с 06.02.2026) и Starlite. У Atienza тариф за кг — оценка.</p>` +
  BAGS.map(([n,w,p],i) => `<div class="bagrow"><label for="b${i}">${n}</label><output id="o${i}"></output><select id="p${i}" aria-label="Кто сдаёт"><option value="0"${p?"":" selected"}>Сдаёт 1-й</option><option value="1"${p?" selected":""}>Сдаёт 2-й</option></select><input type="range" id="b${i}" min="0" max="35" step="0.5" value="${w}"></div>`).join("") + `<div id="fees"></div>`;
function calc(){
  const kg = [0,0];
  BAGS.forEach((b,i) => { const w = +$("#b"+i).value; $("#o"+i).textContent = String(w).replace(".", ",") + " кг"; kg[+$("#p"+i).value] += w; });
  let sum = 0;
  const rows = FERRY.map(f => { const v = fee(f,kg[0]) + fee(f,kg[1]); sum += v;
    return `<div class="fee"><span>${esc(f.n)}<small>бесплатно ${f.free} кг на человека${f.est ? ", тариф — оценка" : ""}</small></span><b>₱${fmt(v)}</b></div>`; }).join("");
  $("#fees").innerHTML = rows + `<div class="fee t"><span>Всего, у вас ${String(kg[0]).replace(".", ",")} + ${String(kg[1]).replace(".", ",")} кг</span><b>₱${fmt(sum)}</b></div>`;
}
BAGS.forEach((b,i) => { $("#b"+i).addEventListener("input", calc); $("#p"+i).addEventListener("change", calc); }); calc();

/* ---------- visa, budget, tips, sources ---------- */
$("#visa").innerHTML = T.visa.map(v => `<div class="vis"><h3>${esc(v.title)}, ${esc(v.deadline)}</h3>
  <p>${esc(v.when)}. <a href="${esc(v.map)}" target="_blank" rel="noopener">${esc(v.where.split(". ")[0])}</a>${v.where.includes(". ") ? ". " + esc(v.where.split(". ").slice(1).join(". ")) : ""}</p>
  <p>Даёт: ${esc(v.valid)}. Стоит: ${esc(v.cost)}.</p><ul>${v.docs.map(d => `<li>${esc(d)}</li>`).join("")}</ul><p class="cr" style="columns:1">${esc(v.alt)}</p></div>`).join("");
$("#budget").innerHTML = T.budget.map(b => `<div class="mon"><h3>${esc(b.label)}: ${rub(b.total)}</h3>` +
  b.rows.map(([k,v]) => `<div class="brow"><span>${esc(k)}</span><span>${rub(v)}</span></div>`).join("") + `</div>`).join("") +
  `<p class="cr" style="columns:1">Курс: $1 = ₱${R.php_usd} = ${R.rub_usd} ₽. Жильё — по варианту «в бюджете». Не входят билет домой и страховка.</p>`;
const TIPS = [
 "Договаривайтесь о цене до посадки: за всю машину, с багажом, до какой точки.",
 "Такси на Бохоле и в Маниле — по счётчику («meter po»), иначе Grab.",
 "Носильщику в порту ₱20–50 за чемодан, цену называйте заранее.",
 "На OceanJet сдавайте багаж на каждого отдельно — перевес до 30 кг дешевле.",
 "Банкоматы BDO, BPI, Metrobank, комиссия ~₱250. На Сикихоре и в Эль-Нидо держите наличные на 3 дня.",
 "Билеты Atienza и Montenegro на январь берите за неделю, с копией паспорта."];
$("#tips").innerHTML = TIPS.map(t => `<li>${esc(t)}</li>`).join("");
fetch("img/credits.json").then(r => r.json()).then(c => {
  $("#sources").innerHTML = `<ul>${T.sources.map(([a,u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(a)}</a></li>`).join("")}</ul>` +
   `<p class="cr" style="columns:1">Фото мест — Wikimedia Commons, свободные лицензии. Фото номеров — по ссылкам Booking, Agoda и Trip.com.</p><ul class="cr">` +
   Object.keys(CAP).filter(k => c[k]).map(k => `<li>${esc(CAP[k])}: <a href="${esc(c[k].page)}" target="_blank" rel="noopener">${esc((c[k].author || "Wikimedia Commons").slice(0,36))}</a>, ${esc(c[k].license)}</li>`).join("") + `</ul>`;
}).catch(() => {});
$("#foot").textContent = `Цены на ${T.updated}: отели — итог с налогами на двоих, паромы — с сайтов перевозчиков. Ничего не забронировано.`;

/* ---------- photo viewer ---------- */
const lb = $("#lb");
document.addEventListener("click", e => { const b = e.target.closest(".strip button"); if (!b) return;
  $("img", lb).src = "img/" + b.dataset.k + ".jpg"; $("p", lb).textContent = CAP[b.dataset.k]; lb.classList.add("on"); });
lb.addEventListener("click", () => lb.classList.remove("on"));
document.addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("on"); });
})();
