// Наскрізна перевірка курсу у справжньому Chrome через DevTools Protocol.
//
//   node tools/check.js
//
// Перевіряє: головна й усі розділи малюються, у консолі чисто, перевірка
// вправ кнопкою «Prüfen» зараховується (input, correct, choose, …).
const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const PORT = 9437;
const TARGET = "file:///" + path.resolve(__dirname, "..", "index.html").replace(/\\/g, "/");

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
].filter(Boolean);

const chromePath = CHROME_CANDIDATES.find((c) => fs.existsSync(c));
if (!chromePath) { console.error("Chrome не знайдено. Вкажи CHROME_PATH."); process.exit(1); }

const chrome = spawn(chromePath, [
  "--headless=new", "--remote-debugging-port=" + PORT,
  "--user-data-dir=" + path.join(os.tmpdir(), "lese-check-" + Date.now()),
  "--no-first-run", "--disable-gpu", "about:blank",
]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const failures = [];
function expect(name, cond, detail) {
  console.log((cond ? "  ok    " : "  ПРОВАЛ") + "  " + name + (detail ? "  " + detail : ""));
  if (!cond) failures.push(name + " " + (detail || ""));
}

async function browserWs() {
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch("http://127.0.0.1:" + PORT + "/json/version"); return (await r.json()).webSocketDebuggerUrl; }
    catch (e) { await sleep(250); }
  }
  throw new Error("Chrome не піднявся");
}
function connect(url) {
  const ws = new WebSocket(url);
  const waiting = new Map(); let seq = 0;
  ws.addEventListener("message", (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && waiting.has(m.id)) { const s = waiting.get(m.id); waiting.delete(m.id); m.error ? s.reject(new Error(JSON.stringify(m.error))) : s.resolve(m.result); }
  });
  const open = new Promise((res, rej) => { ws.addEventListener("open", res); ws.addEventListener("error", rej); });
  const send = (method, params, sessionId) => new Promise((res, rej) => { const id = ++seq; waiting.set(id, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); });
  return { send, open };
}

(async () => {
  const wsUrl = await browserWs();
  const { send, open } = connect(wsUrl);
  await open;
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const S = (m, p) => send(m, p, sessionId);
  await S("Runtime.enable"); await S("Page.enable");

  const consoleErrors = [];
  const { send: raw } = { send };
  // Збираємо помилки сторінки.
  const ws2 = new WebSocket(wsUrl);
  ws2.addEventListener("message", (ev) => {
    const m = JSON.parse(ev.data);
    if (m.method === "Runtime.exceptionThrown") consoleErrors.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200));
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") consoleErrors.push((m.params.args || []).map((a) => a.value).join(" "));
  });

  async function evalJs(expr) {
    const r = await S("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + " :: " + expr.slice(0, 80));
    return r.result.value;
  }
  async function go(hash) {
    await S("Page.navigate", { url: TARGET + hash });
    await sleep(350);
  }

  // Головна.
  await go("");
  const errBefore = consoleErrors.length;
  const nChapters = await evalJs("document.querySelectorAll('.cards .card').length");
  expect("головна: картки розділів", nChapters >= 2, "знайдено " + nChapters);

  // Кожен розділ рендериться.
  const ids = await evalJs("JSON.stringify([...document.querySelectorAll('.cards .card')].map(a=>a.getAttribute('href')))");
  for (const href of JSON.parse(ids)) {
    await go(href);
    const nBlocks = await evalJs("document.querySelectorAll('#app .block').length");
    expect("розділ " + href + ": блоки є", nBlocks >= 1, nBlocks + " блоків");
  }

  // Авто-перевірка: input (k2 Frage 1 → Eiscafé).
  await go("#/k/k2");
  const inputOk = await evalJs(`(() => {
    const card = [...document.querySelectorAll('.block.input')].find(c => /Frage 1/.test(c.textContent));
    if (!card) return 'нема картки';
    card.querySelector('input').value = 'Eiscafé';
    card.querySelector('.btn').click();
    return card.querySelector('.verdict').classList.contains('ok') && card.querySelector('.done-mark').textContent === '✓';
  })()`);
  expect("input зараховується", inputOk === true, String(inputOk));

  // Авто-перевірка: correct-блок (закреслити Clarissa, вписати Kati → рядок стає right).
  await go("#/k/k1");
  const correctOk = await evalJs(`(() => {
    const card = document.querySelector('.block.correct');
    if (!card) return 'нема блоку';
    const row = card.querySelectorAll('.correct-row:not(.example)')[0];
    const word = [...row.querySelectorAll('.word')].find(w => w.textContent === 'Clarissa');
    if (!word) return 'нема слова';
    word.click();
    row.querySelector('.correct-input').value = 'Kati';
    card.querySelector('.btn').click();
    return row.classList.contains('right');
  })()`);
  expect("correct: закреслення+виправлення", correctOk === true, String(correctOk));

  // Ховер-переклад: слова зі словника підкреслені, є data-uk.
  const glossInfo = await evalJs(`(() => {
    const g = document.querySelectorAll('#app .gloss');
    const sample = g[0] ? g[0].getAttribute('data-uk') : '';
    // переконаймося, що не глосимо всередині кнопок/інпутів
    const inBad = [...g].some(x => x.closest('button,input,select,textarea'));
    // іменник: тултіп має нести артикль у дужках і множину (Abend → вечір (der, мн. Abende))
    const noun = [...g].find(x => x.textContent === 'Abend');
    const nounTip = noun ? noun.getAttribute('data-uk') : '';
    return JSON.stringify({ n: g.length, sample, inBad, nounTip });
  })()`);
  const gi = JSON.parse(glossInfo);
  expect("ховер-переклад: є глоси", gi.n > 0, gi.n + " слів, напр. «" + gi.sample + "»");
  expect("ховер-переклад: не чіпає поля", gi.inBad === false, "");
  expect("ховер: іменник з артиклем і мн.", /\(der, мн\. Abende\)/.test(gi.nounTip), "«" + gi.nounTip + "»");

  // Тултіп перекладу не має обрізатись блоком (overflow:hidden на .block = баг).
  const overflowOk = await evalJs(`(() => {
    const block = document.querySelector('#app .block:not(.plain)');
    if (!block) return 'нема блоку';
    const s = getComputedStyle(block);
    return s.overflowY !== 'hidden' && s.overflowX !== 'hidden';
  })()`);
  expect("ховер: блок не обрізає тултіп", overflowOk === true, String(overflowOk));

  // Перевірка кнопкою: choose (k6 Üb.14, відповіді a,b,b,b → після «Prüfen» ✓).
  await go("#/k/k6");
  const chooseOk = await evalJs(`(() => {
    const card = document.querySelector('.block.choose');
    if (!card) return 'нема блоку';
    const answers = [0, 1, 1, 1];
    const rows = card.querySelectorAll('.choose-row');
    rows.forEach((row, i) => row.querySelectorAll('.tf-btn')[answers[i]].click());
    card.querySelector('.btn').click();
    const firstPicked = rows[0].querySelectorAll('.tf-btn')[answers[0]];
    return firstPicked.classList.contains('right')
      && card.querySelector('.verdict').classList.contains('ok')
      && card.querySelector('.done-mark').textContent === '✓';
  })()`);
  expect("choose: перевірка кнопкою", chooseOk === true, String(chooseOk));

  // Перевірка кнопкою: quiz + match (k3).
  await go("#/k/k3");
  const quizOk = await evalJs(`(() => {
    const card = document.querySelector('.block.quiz');
    if (!card) return 'нема блоку';
    const opts = card.querySelectorAll('.option');
    opts[2].click();                                   // правильний індекс 2
    card.querySelector('.btn').click();
    return opts[2].classList.contains('right')
      && card.querySelector('.verdict').classList.contains('ok')
      && card.querySelector('.done-mark').textContent === '✓';
  })()`);
  expect("quiz: перевірка кнопкою", quizOk === true, String(quizOk));

  const matchOk = await evalJs(`(() => {
    const card = document.querySelector('.block.match');
    if (!card) return 'нема блоку';
    const cols = card.querySelectorAll('.match-col');
    const lefts = [...cols[0].querySelectorAll('.match-item')];
    const rights = [...cols[1].querySelectorAll('.match-item')];
    lefts.forEach((l) => { l.click(); rights.find((x) => x.dataset.i === l.dataset.i).click(); });
    card.querySelector('.btn').click();
    return card.querySelector('.verdict').classList.contains('ok')
      && card.querySelector('.done-mark').textContent === '✓'
      && lefts.every((l) => l.classList.contains('right'));
  })()`);
  expect("match: перевірка кнопкою", matchOk === true, String(matchOk));

  // Перевірка кнопкою: order (k4, Üb.8 — чіпи у правильному порядку, потім «Prüfen»).
  await go("#/k/k4");
  const orderOk = await evalJs(`(() => {
    const card = document.querySelector('.block.order');
    if (!card) return 'нема блоку';
    const seq = [
      "Laura und Simon gehen zur Reinigung.",
      "Sie finden zwei Münzen in Opa Breuers Jacke.",
      "Sie bringen die Jacke zur Reinigung.",
      "Sie kaufen am Kiosk eine Zeitung für Onkel Sven.",
      "Sie lesen von dem Chaos mit den Münzen im Museum.",
      "Sie diskutieren: Ist Opa Breuer ein Dieb?",
      "Sie gehen zurück ins Hotel, sie wollen Onkel Sven alles erzählen.",
    ];
    seq.forEach((txt) => {
      const chip = [...card.querySelectorAll('.chip')].find((c) => c.textContent.trim() === txt && !c.classList.contains('used'));
      if (chip) chip.click();
    });
    card.querySelector('.btn').click();
    const slots = [...card.querySelectorAll('.slot')];
    return slots.every((s) => s.classList.contains('filled') && !s.classList.contains('wrong'))
      && card.querySelector('.verdict').classList.contains('ok')
      && card.querySelector('.done-mark').textContent === '✓';
  })()`);
  expect("order: перевірка кнопкою", orderOk === true, String(orderOk));

  // Verben-Trainer (k1): Präteritum надруковано (читати), Ліза вписує лише Perfekt → ✓.
  await go("#/k/k1");
  const verbsOk = await evalJs(`(() => {
    const card = document.querySelector('.block.verbtrainer');
    if (!card) return 'нема блоку';
    const rows = [...card.querySelectorAll('.vt-row')];
    if (!rows.length || !window.VERBS) return 'нема даних';
    let pratShown = true, pratExample = true;
    rows.forEach((row) => {
      const inf = row.querySelector('.vt-inf').textContent;
      const v = window.VERBS.find((x) => x.inf === inf);
      if (!row.querySelector('.vt-prat-word') || row.querySelector('.vt-prat-word').textContent !== v.prat) pratShown = false;
      if (v.exPrat && !row.querySelector('.vt-ex-prat .vt-prat-hl')) pratExample = false;
      row.querySelector('.vt-field .vt-input').value = v.perf; // вписуємо лише Perfekt
    });
    card.querySelector('.btn').click();
    const perfs = [...card.querySelectorAll('.vt-field .vt-input')];
    const blanks = [...card.querySelectorAll('.vt-blank')];
    return rows.length >= 4 && pratShown && pratExample
      && card.querySelector('.verdict').classList.contains('ok')
      && card.querySelector('.done-mark').textContent === '✓'
      && perfs.every((i) => i.classList.contains('right'))
      && blanks.length > 0 && blanks.every((x) => x.textContent !== '…');
  })()`);
  expect("verbtrainer: Präteritum надруковано + приклад, Perfekt зараховується", verbsOk === true, String(verbsOk));

  // Кнопка «особи»: показує Präteritum по особах (du +(e)st, wir/sie +(e)n), префікс у кінці.
  await go("#/k/k1");
  const personsOk = await evalJs(`(() => {
    const rows = [...document.querySelectorAll('.block.verbtrainer .vt-row')];
    const pick = (inf) => rows.find((r) => r.querySelector('.vt-inf').textContent === inf);
    const show = (inf) => { const r = pick(inf); if (!r) return null; r.querySelectorAll('.ghost-btn').find ? 0 : 0;
      const btn = [...r.querySelectorAll('.ghost-btn')].find((b) => b.textContent === 'особи'); btn.click();
      return r.querySelector('.vt-hint').textContent; };
    const out = {};
    ['fahren','abfahren','essen','können','wissen','wehtun'].forEach((inf) => { if (pick(inf)) out[inf] = show(inf); });
    return JSON.stringify(out);
  })()`);
  let po = null; try { po = JSON.parse(personsOk); } catch (e) {}
  const personsGood = !!po
    && (!po.fahren  || po.fahren  === "Prät.: ich/er/sie/es fuhr · du fuhrst · wir/sie/Sie fuhren")
    && (!po.abfahren|| po.abfahren=== "Prät.: ich/er/sie/es fuhr ab · du fuhrst ab · wir/sie/Sie fuhren ab")
    && (!po.essen   || po.essen   === "Prät.: ich/er/sie/es aß · du aßest · wir/sie/Sie aßen")
    && (!po["können"] || po["können"] === "Prät.: ich/er/sie/es konnte · du konntest · wir/sie/Sie konnten")
    && (!po.wissen  || po.wissen  === "Prät.: ich/er/sie/es wusste · du wusstest · wir/sie/Sie wussten")
    && (!po.wehtun  || po.wehtun  === "Prät.: ich/er/sie/es tat weh · du tatest weh · wir/sie/Sie taten weh");
  expect("verbtrainer: «особи» відмінює Präteritum", personsGood, personsOk);

  // Розподіл перемішаний (round-robin), тож знайдемо, у якому розділі живе geben, і наступний за ним.
  let gebenHref = null, gebenNextHref = null;
  const hrefs = JSON.parse(ids);
  for (let i = 0; i < hrefs.length; i++) {
    await go(hrefs[i]);
    const has = await evalJs("!![...document.querySelectorAll('.block.verbtrainer .vt-row:not(.is-review)')].find((r) => r.querySelector('.vt-inf').textContent === 'geben')");
    if (has === true) { gebenHref = hrefs[i]; gebenNextHref = hrefs[i + 1] || null; break; }
  }
  expect("verbtrainer: geben знайдено у розділі", !!gebenHref && !!gebenNextHref, gebenHref + " → " + gebenNextHref);

  // «не знаю» біля Perfekt (geben): показує Perfekt синім і заблоковано; Präteritum лише надруковано (не поле).
  await go(gebenHref);
  const revealOk = await evalJs(`(() => {
    const rows = [...document.querySelectorAll('.block.verbtrainer .vt-row')];
    const g = rows.find((r) => r.querySelector('.vt-inf').textContent === 'geben');
    if (!g) return 'нема geben';
    const v = window.VERBS.find((x) => x.inf === 'geben');
    const noPratInput = g.querySelectorAll('.vt-field').length === 1; // лише поле Perfekt
    const pratShown = g.querySelector('.vt-prat-word') && g.querySelector('.vt-prat-word').textContent === v.prat;
    const perfBtn = g.querySelector('.vt-field .ghost-btn');
    perfBtn.click();
    const perf = g.querySelector('.vt-field .vt-input');
    return noPratInput && pratShown
      && perf.value === v.perf && perf.disabled && perf.classList.contains('revealed') && perfBtn.disabled;
  })()`);
  expect("verbtrainer: «не знаю» показує Perfekt, Präteritum надруковано", revealOk === true, String(revealOk));

  // Перенос: «не знаю» на Perfekt (geben вище) → слово зʼявляється як повторення (.is-review) у наступному розділі.
  await go(gebenNextHref);
  const carryOk = await evalJs(`(() => {
    const rows = [...document.querySelectorAll('.block.verbtrainer .vt-row')];
    const g = rows.find((r) => r.querySelector('.vt-inf').textContent === 'geben');
    if (!g) return 'нема geben у наступному розділі';
    return g.classList.contains('is-review');
  })()`);
  expect("verbtrainer: «не знаю» переносить слово в наступний розділ", carryOk === true, String(carryOk));

  // Поділ дієслів порівну: сума базових рядків по всіх розділах = 50, різниця розмірів ≤ 1.
  // (.is-review — це перенесені дієслова з «не знаю», вони додаються понад базовий поділ.)
  const sizes = [];
  for (const href of JSON.parse(ids)) {
    await go(href);
    sizes.push(await evalJs("document.querySelectorAll('.block.verbtrainer .vt-row:not(.is-review)').length"));
  }
  const total = sizes.reduce((a, b) => a + b, 0);
  const spread = Math.max(...sizes) - Math.min(...sizes);
  expect("verbtrainer: поділ порівну", total === 50 && spread <= 1, "сума " + total + ", розкид " + spread + " (" + sizes.join(",") + ")");

  // Umlaut-Tastenleiste: beim Fokus sichtbar, Taste fügt den Buchstaben am Cursor ein.
  await go("#/k/k2");
  const umlautOk = await evalJs(`(() => {
    const f = document.querySelector('#app input[type="text"]');
    if (!f) return 'нема поля';
    const bar = f.nextElementSibling;
    if (!bar || !bar.classList.contains('umlaut-bar')) return 'нема бару';
    const hiddenAtStart = getComputedStyle(bar).display === 'none';
    f.focus();
    const shownOnFocus = bar.classList.contains('show') && getComputedStyle(bar).display !== 'none';
    f.value = 'f'; f.setSelectionRange(1, 1);
    const key = [...bar.querySelectorAll('.umlaut-key')].find(b => b.textContent === 'ü');
    if (!key) return 'нема клавіші ü';
    key.click();
    return JSON.stringify({ hiddenAtStart, shownOnFocus, val: f.value });
  })()`);
  let uo = null; try { uo = JSON.parse(umlautOk); } catch (e) {}
  expect("умлаут-бар: схований без фокусу", !!uo && uo.hiddenAtStart === true, String(umlautOk));
  expect("умлаут-бар: показ при фокусі", !!uo && uo.shownOnFocus === true, String(umlautOk));
  expect("умлаут-бар: вставка ü на курсорі", !!uo && uo.val === "fü", String(umlautOk));

  await sleep(200);
  const newErrors = consoleErrors.slice(errBefore);
  expect("консоль чиста", newErrors.length === 0, newErrors.join(" | "));

  try { chrome.kill(); } catch (e) {}
  if (failures.length) { console.error("\nПРОВАЛИ: " + failures.length); process.exit(1); }
  console.log("\nУсе гаразд.");
  process.exit(0);
})().catch((e) => { console.error(e); try { chrome.kill(); } catch (x) {} process.exit(1); });
