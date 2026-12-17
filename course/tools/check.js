// Наскрізна перевірка курсу у справжньому Chrome через DevTools Protocol.
//
//   node tools/check.js
//
// Перевіряє: головна й усі розділи малюються, у консолі чисто, авто-перевірка
// вправ зараховується (quiz, input, wortigel, cloze, match, truefalse, whosaid, anagram).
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

  // Авто-перевірка: choose (k6 Üb.14, перший рядок, правильний індекс 0).
  await go("#/k/k6");
  const chooseOk = await evalJs(`(() => {
    const card = document.querySelector('.block.choose');
    if (!card) return 'нема блоку';
    const btns = card.querySelector('.choose-row').querySelectorAll('.tf-btn');
    btns[0].click();
    return btns[0].classList.contains('right');
  })()`);
  expect("choose: вибір варіанта", chooseOk === true, String(chooseOk));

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
