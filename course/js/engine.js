/* Kursmotor: Routen, Blöcke zeichnen, Aufgaben prüfen, Fortschritt.
   Alles auf Deutsch (A1). Keine Bibliotheken, kein Build. */

const COURSE = (function () {
  const STORE_KEY = "deutsch-a1-leseheft.v1";
  const chapters = [];

  let store = { done: {}, carry: {} };
  try {
    store = Object.assign(store, JSON.parse(localStorage.getItem(STORE_KEY) || "{}"));
  } catch (e) {}
  if (!store.done || typeof store.done !== "object" || Array.isArray(store.done)) store.done = {};
  if (!store.carry || typeof store.carry !== "object" || Array.isArray(store.carry)) store.carry = {};

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  const isDone = (key) => Boolean(store.done[key]);
  function markDone(key) {
    if (store.done[key]) return;
    store.done[key] = true;
    save();
    refreshProgress();
  }

  /* ---------- DOM-Helfer ---------- */

  function el(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs || {})) {
      if (value === undefined || value === null) continue;
      if (name === "class") node.className = value;
      else if (name === "html") node.innerHTML = value;
      else if (name === "text") node.textContent = value;
      else if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
      else node.setAttribute(name, value);
    }
    for (const kid of kids.flat(Infinity)) if (kid) node.append(kid);
    return node;
  }

  function bar(pct) {
    const fill = el("i");
    fill.style.width = pct + "%";
    return el("div", { class: "bar" }, fill);
  }

  const CHEERS = ["Richtig!", "Genau!", "Sehr gut!", "Super!", "Prima!", "Klasse!", "Stimmt!"];
  const randomOf = (list) => list[Math.floor(Math.random() * list.length)];
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* Weicher Vergleich: Groß/Klein, Apostroph, Leerzeichen und Schluss-Punkt egal.
     Umlaute auch als ae/oe/ue/ss erlaubt. */
  function normalize(text) {
    return String(text)
      .toLowerCase()
      .replace(/[’'`ʼ]/g, "'")
      .replace(/\s+/g, " ")
      .replace(/[.,!?;:]+$/, "")
      .trim();
  }
  function loosen(text) {
    return normalize(text).replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  }
  const matches = (mine, accept) => {
    const a = normalize(mine), b = loosen(mine);
    return accept.some((w) => a === normalize(w) || b === loosen(w));
  };

  function shuffled(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /* ---------- Umlaut-Tastenleiste ---------- */
  /* Kein deutsches Tastatur-Layout nötig: unter dem Feld, in dem du gerade
     schreibst, erscheinen Tasten für ä ö ü ß und die Großbuchstaben. */
  const UMLAUT_KEYS = ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"];
  function insertAtCursor(field, ch) {
    const start = field.selectionStart == null ? field.value.length : field.selectionStart;
    const end = field.selectionEnd == null ? field.value.length : field.selectionEnd;
    field.value = field.value.slice(0, start) + ch + field.value.slice(end);
    const pos = start + ch.length;
    try { field.setSelectionRange(pos, pos); } catch (e) { /* type ohne Selection */ }
    field.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function attachUmlautKeys(root) {
    root.querySelectorAll('input[type="text"], textarea').forEach((field) => {
      if (field.dataset.umlaut) return;
      field.dataset.umlaut = "1";
      const keys = UMLAUT_KEYS.map((ch) => {
        const key = el("button", { class: "umlaut-key", type: "button", tabindex: "-1", text: ch });
        key.addEventListener("mousedown", (e) => e.preventDefault()); // Fokus im Feld halten
        key.addEventListener("click", () => insertAtCursor(field, ch));
        return key;
      });
      const barEl = el("div", { class: "umlaut-bar" }, keys);
      field.after(barEl);
      field.addEventListener("focus", () => barEl.classList.add("show"));
      field.addEventListener("blur", () => barEl.classList.remove("show"));
    });
  }

  /* Український переклад спливає лише під час наведення (hover) — курс лишається німецьким.
     Слова зі словника js/glossary.js підкреслюються пунктиром; переклад у data-uk. */
  /* Unregelmäßige Verben (js/verbs.js). Werden gleichmäßig auf die Kapitel verteilt. */
  const VERBS = (typeof window !== "undefined" && Array.isArray(window.VERBS)) ? window.VERBS : [];
  /* Розподіл «через крок» (round-robin), а не алфавітним зрізом: інакше в 1-му уроці
     були б лише дієслова на «a». Кожен урок дістає мішанку літер; поділ стабільний і рівний. */
  function verbsForChapter(chapter) {
    const parts = chapters.length || 1;
    const idx = chapters.indexOf(chapter);
    if (idx < 0 || !VERBS.length) return [];
    const out = [];
    for (let i = idx; i < VERBS.length; i += parts) out.push(VERBS[i]);
    return out;
  }
  const participleOnly = (perf) => perf.replace(/^(hat|ist)\s+/i, "");
  /* A1: Liza tippt nur das Perfekt. Das Präteritum steht gedruckt da (sie kennt es eh nicht),
     mit einem Lesesatz als Beispiel — so sieht sie die Form im Kontext. */

  /* Weiß Liza das Perfekt nicht («не знаю»), wandert das Verb ins nächste Kapitel (store.carry).
     Dort erscheint es als Wiederholung, bis sie es richtig tippt — dann verschwindet es. */
  function carryNextId(chapter) {
    const pos = chapters.indexOf(chapter);
    const next = chapters[pos + 1];
    return next ? next.id : chapter.id; // letztes Kapitel: bleibt hier
  }
  function carrySet(inf, chapterId) { store.carry[inf] = chapterId; save(); }
  function carryClear(inf) { if (store.carry[inf]) { delete store.carry[inf]; save(); } }

  const GLOSS = (typeof window !== "undefined" && window.GLOSS) ? window.GLOSS : {};
  /* Іменник у словнику — об'єкт {g, pl, uk}: показуємо переклад, артикль у дужках і множину.
     Решта (дієслова, прикметники, мн. форми) — простий рядок. */
  function glossText(value) {
    if (value && typeof value === "object") {
      let gram = value.g || "";
      if (value.pl) gram += (gram ? ", " : "") + "мн. " + value.pl;
      return value.uk + (gram ? " (" + gram + ")" : "");
    }
    return value;
  }
  const glossLookup = (word) => {
    const k = word.toLowerCase();
    const v = GLOSS[k] || GLOSS[k.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")];
    return v == null ? null : glossText(v);
  };
  const GLOSS_SKIP_TAG = new Set(["INPUT", "TEXTAREA", "SELECT", "BUTTON", "OPTION", "SCRIPT", "STYLE"]);
  const GLOSS_SKIP_CLASS = new Set(["gloss", "tag", "letter", "scramble", "done-mark", "bar"]);
  function glossify(root) {
    if (!root || !Object.keys(GLOSS).length) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !/[A-Za-zÄÖÜäöüß]/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        for (let p = node.parentElement; p && p !== root.parentElement; p = p.parentElement) {
          if (GLOSS_SKIP_TAG.has(p.tagName)) return NodeFilter.FILTER_REJECT;
          for (const cls of GLOSS_SKIP_CLASS) if (p.classList.contains(cls)) return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const re = /[A-Za-zÄÖÜäöüß]+/g;
    nodes.forEach((node) => {
      const text = node.nodeValue;
      let last = 0, m, frag = null;
      re.lastIndex = 0;
      while ((m = re.exec(text))) {
        const uk = glossLookup(m[0]);
        if (!uk) continue;
        if (!frag) frag = document.createDocumentFragment();
        if (m.index > last) frag.append(document.createTextNode(text.slice(last, m.index)));
        const span = document.createElement("span");
        span.className = "gloss";
        span.setAttribute("data-uk", uk);
        span.textContent = m[0];
        frag.append(span);
        last = m.index + m[0].length;
      }
      if (frag) {
        if (last < text.length) frag.append(document.createTextNode(text.slice(last)));
        node.parentNode.replaceChild(frag, node);
      }
    });
  }

  const TAGS = {
    text: "Text", story: "Geschichte", idea: "Regel", summary: "Das Wichtigste",
    terms: "Wörter", quiz: "Wähle", multi: "Mehrere", order: "Reihenfolge",
    input: "Schreib", correct: "Korrigiere", wortigel: "Wortigel", cloze: "Lücken",
    match: "Verbinde", truefalse: "richtig / falsch", whosaid: "Wer sagt das?",
    anagram: "Wortsalat", choose: "a oder b", open: "Schreib selbst",
    verbtrainer: "Verben",
  };

  function card(kind, title, corner, bodyKids) {
    return el("section", { class: "block " + kind },
      el("div", { class: "block-head" }, el("span", { class: "tag", text: TAGS[kind] || kind }), el("span", { text: title }), corner),
      el("div", { class: "block-body" }, bodyKids));
  }
  const doneCorner = (ctx) => el("span", { class: "done-mark", text: isDone(ctx.key) ? "✓" : "" });

  /* ---------- Blöcke ---------- */

  const BLOCKS = {
    text: (b) => el("section", { class: "block plain", html: b.html }),
    story: (b) => card("story", b.title || "Geschichte", null, [el("div", { html: b.html })]),
    idea: (b) => card("idea", b.title || "Regel", null, [el("div", { html: b.html })]),
    summary: (b) => card("summary", b.title || "Das Wichtigste", null, [el("div", { html: b.html })]),
    terms: (b) => card("terms", b.title || "Wörter", null, [
      el("table", { class: "terms" }, b.items.map((it) => el("tr", {}, el("td", { html: it.t }), el("td", { html: it.d })))),
    ]),
    fold: (b) => el("section", { class: "block plain" }, el("details", {}, el("summary", { text: b.title }), el("div", { html: b.html }))),
    image: (b) => el("figure", { class: "figure" },
      el("img", { src: "img/" + b.src, alt: b.alt || b.caption || "" }),
      b.caption ? el("figcaption", { html: b.caption }) : null),

    /* Eine richtige Antwort: erst wählen, dann «Prüfen». */
    quiz(b, ctx) {
      const verdict = el("div", { class: "verdict" });
      const doneMark = doneCorner(ctx);
      const options = el("div", { class: "options" });
      const letters = "ABCDEF";
      let picked = null;
      b.options.forEach((txt, index) => {
        const option = el("button", { class: "option", type: "button" }, el("span", { class: "letter", text: letters[index] }), el("span", { html: txt }));
        option.addEventListener("click", () => {
          picked = index;
          for (const c of options.children) c.classList.remove("picked", "right", "wrong");
          option.classList.add("picked");
          verdict.className = "verdict"; verdict.textContent = "";
        });
        options.append(option);
      });
      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        if (picked === null) { verdict.className = "verdict no"; verdict.textContent = "Wähle zuerst eine Antwort."; return; }
        const option = options.children[picked];
        option.classList.remove("picked");
        if (picked === b.answer) {
          option.classList.add("right");
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          doneMark.textContent = "✓"; markDone(ctx.key);
        } else {
          option.classList.add("wrong");
          verdict.className = "verdict no";
          verdict.textContent = (b.wrong || "Nicht ganz.") + " Versuch es nochmal — Fehler kosten nichts.";
        }
      });
      return card("quiz", b.title || "Wähle die richtige Antwort", doneMark, [
        el("div", { html: b.question }), options, el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Mehrere richtige Antworten. */
    multi(b, ctx) {
      const verdict = el("div", { class: "verdict" });
      const doneMark = doneCorner(ctx);
      const options = el("div", { class: "options" });
      const letters = "ABCDEFGH";
      const picked = new Set();
      b.options.forEach((txt, index) => {
        const option = el("button", { class: "option", type: "button" }, el("span", { class: "letter", text: letters[index] }), el("span", { html: txt }));
        option.addEventListener("click", () => {
          picked.has(index) ? picked.delete(index) : picked.add(index);
          option.classList.toggle("picked", picked.has(index));
          option.classList.remove("right", "wrong");
          verdict.className = "verdict"; verdict.textContent = "";
        });
        options.append(option);
      });
      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        if (!picked.size) { verdict.className = "verdict no"; verdict.textContent = "Wähle mindestens eine Antwort."; return; }
        const right = new Set(b.answers);
        let ok = right.size === picked.size;
        right.forEach((i) => { if (!picked.has(i)) ok = false; });
        [...options.children].forEach((child, index) => {
          child.classList.remove("picked");
          if (picked.has(index)) child.classList.add(right.has(index) ? "right" : "wrong");
          else if (!ok && right.has(index)) child.classList.add("right");
        });
        if (ok) {
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          doneMark.textContent = "✓"; markDone(ctx.key);
        } else {
          verdict.className = "verdict no";
          verdict.textContent = "Noch nicht. Grün ist richtig — lies und versuch es nochmal.";
          picked.clear();
        }
      });
      return card("multi", b.title || "Wähle alle richtigen Antworten", doneMark, [
        el("div", { html: b.question }),
        el("div", { html: "<i>Wähle alle richtigen Antworten, dann «Prüfen».</i>" }),
        options, el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* In die richtige Reihenfolge bringen: anklicken füllt die Felder, dann «Prüfen». */
    order(b, ctx) {
      const verdict = el("div", { class: "verdict" });
      const doneMark = doneCorner(ctx);
      const slots = el("div", { class: "slots" });
      const chips = el("div", { class: "chips" });
      let placed = []; // Item-Indizes in Klick-Reihenfolge
      function build() {
        placed = []; slots.textContent = ""; chips.textContent = "";
        verdict.className = "verdict"; verdict.textContent = "";
        b.items.forEach((_, i) => slots.append(el("div", { class: "slot", text: i + 1 + ". …" })));
        shuffled(b.items.map((text, index) => ({ text, index }))).forEach((item) => {
          const chip = el("button", { class: "chip", type: "button", html: item.text });
          chip.addEventListener("click", () => {
            if (chip.classList.contains("used") || placed.length >= b.items.length) return;
            const pos = placed.length;
            placed.push(item.index);
            chip.classList.add("used"); chip.disabled = true;
            const slot = slots.children[pos];
            slot.className = "slot filled"; slot.innerHTML = pos + 1 + ". " + item.text;
            verdict.className = "verdict"; verdict.textContent = "";
          });
          chips.append(chip);
        });
      }
      build();
      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        if (placed.length < b.items.length) { verdict.className = "verdict no"; verdict.textContent = "Füll zuerst alle Felder."; return; }
        let ok = true;
        placed.forEach((itemIndex, pos) => {
          const slot = slots.children[pos];
          slot.classList.remove("wrong");
          if (itemIndex === pos) slot.classList.add("filled");
          else { slot.classList.remove("filled"); slot.classList.add("wrong"); ok = false; }
        });
        if (ok) {
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          doneMark.textContent = "✓"; markDone(ctx.key);
        } else {
          verdict.className = "verdict no";
          verdict.textContent = "Noch nicht. Rot steht an der falschen Stelle — «Nochmal» und versuch es neu.";
        }
      });
      const resetBtn = el("button", { class: "ghost-btn", type: "button", text: "Nochmal ↺" });
      resetBtn.addEventListener("click", build);
      return card("order", b.title || "Bring in die richtige Reihenfolge", doneMark, [
        el("div", { html: b.question }), slots, chips, el("div", { class: "toolbar" }, checkBtn, resetBtn), verdict,
      ]);
    },

    /* Kurze Antwort schreiben. */
    input(b, ctx) {
      const verdict = el("div", { class: "verdict" });
      const doneMark = doneCorner(ctx);
      const field = el("input", { class: "answer-input", type: "text", placeholder: b.placeholder || "Antwort", autocomplete: "off" });
      let tries = 0;
      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        const mine = field.value.trim();
        if (!mine) { verdict.className = "verdict no"; verdict.textContent = "Schreib eine Antwort."; return; }
        if (matches(mine, b.accept)) {
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          doneMark.textContent = "✓"; markDone(ctx.key);
        } else {
          tries += 1;
          verdict.className = "verdict no";
          verdict.textContent = tries === 1 ? "Noch nicht. Versuch es nochmal!" : "Nicht ganz. Tipp: " + (b.hint || "Lies das Kapitel nochmal.");
        }
      });
      field.addEventListener("keydown", (e) => { if (e.key === "Enter") checkBtn.click(); });
      return card("input", b.title || "Schreib die Antwort", doneMark, [
        el("div", { html: b.question }), field, el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Falsches Wort durchstreichen und richtig schreiben (wie im Leseheft). */
    correct(b, ctx) {
      const verdict = el("div", { class: "verdict" });
      const doneMark = doneCorner(ctx);
      const list = el("div", { class: "correct-list" });
      let n = 0;
      const rows = [];

      if (b.example) {
        n += 1;
        const sentence = el("span", { class: "correct-sentence" });
        b.example.text.split(" ").forEach((tok, i, arr) => {
          const isWrong = tok.replace(/[.,!?;:]+$/, "") === b.example.wrong;
          sentence.append(el("span", { class: "word" + (isWrong ? " struck" : ""), text: tok }));
          if (i < arr.length - 1) sentence.append(document.createTextNode(" "));
        });
        sentence.append(el("b", { class: "correct-fix", text: " " + b.example.right }));
        list.append(el("div", { class: "correct-row done example" },
          el("span", { class: "correct-num", text: n + "." }),
          el("div", { class: "correct-body" }, sentence)));
      }

      b.sentences.forEach((s) => {
        n += 1;
        const struck = new Set();
        const cores = [];
        const sentence = el("span", { class: "correct-sentence" });
        const parts = s.text.split(" ");
        parts.forEach((tok, i) => {
          const m = tok.match(/^(.*?)([.,!?;:]*)$/);
          const core = m[1], punct = m[2];
          cores[i] = core;
          const w = el("span", { class: "word", text: core });
          w.addEventListener("click", () => {
            if (w.classList.contains("locked")) return;
            if (struck.has(i)) { struck.delete(i); w.classList.remove("struck"); }
            else { struck.add(i); w.classList.add("struck"); }
          });
          sentence.append(w);
          if (punct) sentence.append(document.createTextNode(punct));
          if (i < parts.length - 1) sentence.append(document.createTextNode(" "));
        });
        const input = el("input", { class: "answer-input correct-input", type: "text", placeholder: "richtig?", autocomplete: "off" });
        const row = el("div", { class: "correct-row" },
          el("span", { class: "correct-num", text: n + "." }),
          el("div", { class: "correct-body" }, sentence, el("span", { class: "arrow", text: "→" }), input));
        list.append(row);
        rows.push({ s, struck, cores, input, row, sentence });
      });

      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        let ok = true;
        rows.forEach((r) => {
          r.row.classList.remove("right", "wrong");
          r.input.classList.remove("right", "wrong");
          const struckText = [...r.struck].sort((a, b) => a - b).map((i) => r.cores[i]).join(" ");
          const wordOk = struckText && matches(struckText, [r.s.wrong]);
          const fixOk = matches(r.input.value, r.s.right);
          if (wordOk && fixOk) {
            r.row.classList.add("right"); r.input.classList.add("right");
            r.sentence.querySelectorAll(".word").forEach((w) => w.classList.add("locked"));
          } else {
            r.row.classList.add("wrong"); ok = false;
            if (!fixOk) r.input.classList.add("wrong");
          }
        });
        if (ok) {
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          doneMark.textContent = "✓"; markDone(ctx.key);
        } else {
          verdict.className = "verdict no";
          verdict.textContent = "Noch nicht. Streich das falsche Wort durch (anklicken) und schreib rechts das richtige.";
        }
      });

      return card("correct", b.title || "Schreib die Sätze richtig", doneMark, [
        b.instruction ? el("p", { class: "block-hint", html: b.instruction }) : null,
        el("p", { class: "block-hint", text: "Klick das falsche Wort an (es wird durchgestrichen) und schreib rechts das richtige." }),
        list, el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Wortigel: Mitte + Äste, in jeden Ast ein Wort. Tipp: Erklärung, dann erste Buchstaben. */
    wortigel(b, ctx) {
      const doneMark = doneCorner(ctx);
      const found = new Set();
      const verdict = el("div", { class: "verdict" });
      const web = el("div", { class: "web" });
      const center = el("div", { class: "web-center", text: b.center });
      const rays = el("div", { class: "web-rays" });

      (b.given || []).forEach((w) => rays.append(el("div", { class: "ray solved given" }, el("span", { class: "ray-icon", text: "✓" }), el("span", { class: "ray-word", text: w }))));

      const solvers = [];
      b.targets.forEach((t) => {
        const ray = el("div", { class: "ray" });
        const icon = el("span", { class: "ray-icon", text: "•" });
        const field = el("input", { class: "ray-input", type: "text", placeholder: "Wort…", autocomplete: "off" });
        const hintBtn = el("button", { class: "ghost-btn tiny", type: "button", text: "💡" });
        const hintText = el("span", { class: "ray-hint" });
        let tier = 0;
        hintBtn.addEventListener("click", () => {
          tier += 1;
          if (tier === 1) { icon.textContent = t.icon || "•"; hintText.textContent = t.de || ""; }
          else {
            const n = t.word.length;
            hintText.textContent = (t.de ? t.de + " · " : "") + t.word[0] + " " + "_ ".repeat(Math.max(0, n - 1)).trim() + " (" + n + ")";
            hintBtn.disabled = true;
          }
        });
        const solve = () => {
          ray.classList.add("solved");
          icon.textContent = t.icon || "✓";
          field.value = t.word; field.disabled = true; hintBtn.disabled = true;
          field.classList.remove("wrong");
          hintText.textContent = t.de || "";
          found.add(t.word);
          if (found.size === b.targets.length) {
            verdict.className = "verdict ok";
            verdict.textContent = "Alle Wörter gefunden! " + randomOf(CHEERS);
            doneMark.textContent = "✓"; markDone(ctx.key);
          }
        };
        field.addEventListener("keydown", (e) => { if (e.key === "Enter") checkBtn.click(); });
        solvers.push({ t, field, solve });
        ray.append(icon, el("div", { class: "ray-body" }, field, hintBtn), hintText);
        rays.append(ray);
      });

      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        let anyChecked = false, anyWrong = false;
        solvers.forEach(({ t, field, solve }) => {
          if (field.disabled) return;
          field.classList.remove("wrong");
          if (!field.value.trim()) return;
          anyChecked = true;
          if (matches(field.value, [t.word, ...(t.also || [])])) solve();
          else { anyWrong = true; field.classList.add("wrong", "shake"); setTimeout(() => field.classList.remove("shake"), 500); }
        });
        if (found.size === b.targets.length) return; // solve() hat das Lob schon gesetzt
        if (!anyChecked) { verdict.className = "verdict no"; verdict.textContent = "Schreib zuerst Wörter in die Äste."; }
        else if (anyWrong) { verdict.className = "verdict no"; verdict.textContent = "Noch nicht alle. Grün ist richtig — probier die roten nochmal (💡 hilft)."; }
        else { verdict.className = "verdict ok"; verdict.textContent = randomOf(CHEERS) + " Weiter — es fehlen noch Wörter."; }
      });

      web.append(center, rays);
      const help = el("p", { class: "block-hint", html: b.html || "Schreib deutsche Wörter zum Thema «" + b.center + "». Dann «Prüfen» (oder Enter). Stuck? 💡" });
      return card("wortigel", b.title || "Wortigel", doneMark, [help, web, el("div", { class: "toolbar" }, checkBtn), verdict]);
    },

    /* Lückentext: jede Lücke ist ein Auswahlmenü mit den Wörtern. */
    cloze(b, ctx) {
      const doneMark = doneCorner(ctx);
      const verdict = el("div", { class: "verdict" });
      const wrap = el("div", { class: "cloze-text" });
      const selects = [];
      const parts = b.text.split("___");
      parts.forEach((piece, i) => {
        wrap.append(el("span", { html: piece }));
        if (i < parts.length - 1) {
          const sel = el("select", { class: "cloze-gap" }, el("option", { value: "", text: "— ? —" }),
            ...shuffled(b.bank).map((w) => el("option", { value: w, text: w })));
          selects.push({ sel, answers: b.answers[i] });
          wrap.append(sel);
        }
      });
      const bankView = el("div", { class: "bank" }, ...b.bank.map((w) => el("span", { class: "bank-word", text: w })));
      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        let ok = true;
        selects.forEach(({ sel, answers }) => {
          sel.classList.remove("right", "wrong");
          if (sel.value && matches(sel.value, answers)) sel.classList.add("right");
          else { sel.classList.add("wrong"); ok = false; }
        });
        if (ok) {
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          doneMark.textContent = "✓"; markDone(ctx.key);
        } else { verdict.className = "verdict no"; verdict.textContent = "Noch nicht alles. Rot = falsch, korrigiere."; }
      });
      return card("cloze", b.title || "Füll die Lücken", doneMark, [
        b.html ? el("p", { class: "block-hint", html: b.html }) : null,
        el("p", { class: "bank-label", text: "Wörter:" }), bankView, wrap,
        el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Paare verbinden: links anklicken, dann rechts — Nummer zeigt die Verbindung. Zum Schluss «Prüfen». */
    match(b, ctx) {
      const doneMark = doneCorner(ctx);
      const verdict = el("div", { class: "verdict" });
      const left = el("div", { class: "match-col" });
      const right = el("div", { class: "match-col" });
      let activeL = null;
      const linkByLeft = {}; // leftIndex -> rechter Button
      const leftButtons = [], rightButtons = [];

      const clearMarks = () => [...leftButtons, ...rightButtons].forEach((x) => x.classList.remove("right", "wrong"));
      function setBadge(btn, n) {
        let badge = btn.querySelector(".match-badge");
        if (!badge) { badge = el("span", { class: "match-badge" }); btn.append(badge); }
        badge.textContent = n ? String(n) : "";
        btn.classList.toggle("linked", Boolean(n));
      }

      b.pairs.forEach((p, i) => {
        const lb = el("button", { class: "match-item", type: "button", "data-i": String(i) },
          el("span", { class: "match-num", text: i + 1 + "." }), el("span", { class: "match-label", html: p.l }));
        lb.addEventListener("click", () => {
          if (lb.classList.contains("locked")) return;
          if (activeL) activeL.classList.remove("active");
          activeL = lb; lb.classList.add("active");
        });
        leftButtons.push(lb); left.append(lb);
      });

      shuffled(b.pairs.map((p, i) => ({ r: p.r, i }))).forEach((p) => {
        const rb = el("button", { class: "match-item", type: "button", "data-i": String(p.i) }, el("span", { class: "match-label", html: p.r }));
        rb.addEventListener("click", () => {
          if (rb.classList.contains("locked")) return;
          if (!activeL) { verdict.className = "verdict no"; verdict.textContent = "Wähle zuerst links ein Feld."; return; }
          const li = Number(activeL.dataset.i);
          if (linkByLeft[li]) setBadge(linkByLeft[li], 0);           // alte Verbindung dieses linken Felds lösen
          Object.keys(linkByLeft).forEach((k) => { if (linkByLeft[k] === rb) { setBadge(leftButtons[k], 0); delete linkByLeft[k]; } }); // rechtes Feld war woanders verbunden
          linkByLeft[li] = rb;
          setBadge(activeL, li + 1); setBadge(rb, li + 1);
          activeL.classList.remove("active"); activeL = null;
          clearMarks(); verdict.className = "verdict"; verdict.textContent = "";
        });
        rightButtons.push(rb); right.append(rb);
      });

      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        if (Object.keys(linkByLeft).length < b.pairs.length) { verdict.className = "verdict no"; verdict.textContent = "Verbinde zuerst alle Paare."; return; }
        clearMarks();
        let ok = true;
        b.pairs.forEach((p, i) => {
          const rb = linkByLeft[i];
          const correct = rb && Number(rb.dataset.i) === i;
          leftButtons[i].classList.add(correct ? "right" : "wrong");
          if (rb) rb.classList.add(correct ? "right" : "wrong");
          if (!correct) ok = false;
        });
        if (ok) {
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          [...leftButtons, ...rightButtons].forEach((x) => x.classList.add("locked"));
          doneMark.textContent = "✓"; markDone(ctx.key);
        } else {
          verdict.className = "verdict no";
          verdict.textContent = "Noch nicht. Rot ist falsch verbunden — klick neu und «Prüfen».";
        }
      });

      return card("match", b.title || "Verbinde", doneMark, [
        b.html ? el("p", { class: "block-hint", html: b.html }) : null,
        el("p", { class: "block-hint", text: "Klick links ein Feld an, dann rechts das passende. Die Nummer zeigt die Verbindung. Zum Schluss «Prüfen»." }),
        el("div", { class: "match-grid" }, left, right),
        el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Richtig / falsch pro Zeile. */
    truefalse(b, ctx) {
      const doneMark = doneCorner(ctx);
      const verdict = el("div", { class: "verdict" });
      const rows = el("div", { class: "tf-rows" });
      const state = b.rows.map(() => null);
      b.rows.forEach((row, i) => {
        const r = el("button", { class: "tf-btn", type: "button", text: "richtig" });
        const f = el("button", { class: "tf-btn", type: "button", text: "falsch" });
        function pick(val) {
          if (r.classList.contains("locked")) return;
          state[i] = val;
          r.classList.toggle("picked", val === true);
          f.classList.toggle("picked", val === false);
        }
        r.addEventListener("click", () => pick(true));
        f.addEventListener("click", () => pick(false));
        rows.append(el("div", { class: "tf-row" }, el("span", { class: "tf-text", html: row.text }), el("span", { class: "tf-choice" }, r, f)));
      });
      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        let ok = true;
        [...rows.children].forEach((rowEl, i) => {
          const [r, f] = rowEl.querySelectorAll(".tf-btn");
          r.classList.remove("right", "wrong"); f.classList.remove("right", "wrong");
          if (state[i] === null) { ok = false; return; }
          const chosen = state[i] === b.rows[i].answer;
          (state[i] ? r : f).classList.add(chosen ? "right" : "wrong");
          if (!chosen) ok = false;
        });
        if (ok) {
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          [...rows.querySelectorAll(".tf-btn")].forEach((x) => x.classList.add("locked"));
          doneMark.textContent = "✓"; markDone(ctx.key);
        } else { verdict.className = "verdict no"; verdict.textContent = "Noch nicht. Markiere alle Zeilen, rot ist falsch."; }
      });
      return card("truefalse", b.title || "Richtig oder falsch?", doneMark, [
        b.html ? el("p", { class: "block-hint", html: b.html }) : null,
        rows, el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* a oder b: pro Zeile eine Variante wählen, dann «Prüfen». */
    choose(b, ctx) {
      const doneMark = doneCorner(ctx);
      const verdict = el("div", { class: "verdict" });
      const rows = el("div", { class: "choose-rows" });
      const picks = b.rows.map(() => null);
      b.rows.forEach((row, ri) => {
        const opts = el("div", { class: "choose-opts" });
        row.options.forEach((opt, i) => {
          const btn = el("button", { class: "tf-btn", type: "button", html: opt });
          btn.addEventListener("click", () => {
            if (btn.classList.contains("locked")) return;
            picks[ri] = i;
            [...opts.children].forEach((c) => c.classList.remove("picked", "right", "wrong"));
            btn.classList.add("picked");
            verdict.className = "verdict"; verdict.textContent = "";
          });
          opts.append(btn);
        });
        rows.append(el("div", { class: "choose-row" }, el("span", { class: "tf-text", html: row.text }), opts));
      });
      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        if (picks.some((p) => p === null)) { verdict.className = "verdict no"; verdict.textContent = "Wähle in jeder Zeile eine Variante."; return; }
        let ok = true;
        [...rows.children].forEach((rowEl, ri) => {
          const opts = rowEl.querySelector(".choose-opts");
          [...opts.children].forEach((c) => c.classList.remove("picked", "right", "wrong"));
          const chosen = opts.children[picks[ri]];
          if (picks[ri] === b.rows[ri].answer) chosen.classList.add("right");
          else { chosen.classList.add("wrong"); ok = false; }
        });
        if (ok) {
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          [...rows.querySelectorAll(".tf-btn")].forEach((x) => { x.disabled = true; x.classList.add("locked"); });
          doneMark.textContent = "✓"; markDone(ctx.key);
        } else {
          verdict.className = "verdict no";
          verdict.textContent = "Noch nicht. Rot ist falsch — wähle neu und «Prüfen».";
        }
      });
      return card("choose", b.title || "Wähle: a oder b", doneMark, [
        b.html ? el("p", { class: "block-hint", html: b.html }) : null, rows,
        el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Wer sagt das: jede Zeile → Auswahlmenü mit Namen. */
    whosaid(b, ctx) {
      const doneMark = doneCorner(ctx);
      const verdict = el("div", { class: "verdict" });
      const rows = el("div", { class: "tf-rows" });
      const selects = [];
      b.rows.forEach((row) => {
        const sel = el("select", { class: "cloze-gap" }, el("option", { value: "", text: "— wer? —" }),
          ...b.people.map((p) => el("option", { value: p, text: p })));
        selects.push({ sel, who: row.who });
        rows.append(el("div", { class: "tf-row" }, el("span", { class: "tf-text", html: row.text }), sel));
      });
      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        let ok = true;
        selects.forEach(({ sel, who }) => {
          sel.classList.remove("right", "wrong");
          if (sel.value === who) sel.classList.add("right");
          else { sel.classList.add("wrong"); ok = false; }
        });
        if (ok) {
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          doneMark.textContent = "✓"; markDone(ctx.key);
        } else { verdict.className = "verdict no"; verdict.textContent = "Noch nicht. Rot ist falsch."; }
      });
      return card("whosaid", b.title || "Wer sagt das?", doneMark, [
        b.html ? el("p", { class: "block-hint", html: b.html }) : null,
        rows, el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Wortsalat: Buchstaben → Wort. */
    anagram(b, ctx) {
      const doneMark = doneCorner(ctx);
      const verdict = el("div", { class: "verdict" });
      const list = el("div", { class: "anagram-list" });
      const fields = [];
      b.items.forEach((it) => {
        const field = el("input", { class: "answer-input", type: "text", placeholder: "Wort…", autocomplete: "off" });
        fields.push({ field, answer: it.answer });
        list.append(el("div", { class: "anagram-row" },
          el("span", { class: "scramble", text: it.scramble }),
          el("span", { class: "anagram-sentence", html: it.sentence ? it.sentence.replace("___", "<b>___</b>") : "" }),
          field));
      });
      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        let ok = true;
        fields.forEach(({ field, answer }) => {
          field.classList.remove("right", "wrong");
          if (matches(field.value, [answer])) field.classList.add("right");
          else { field.classList.add("wrong"); ok = false; }
        });
        if (ok) {
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          doneMark.textContent = "✓"; markDone(ctx.key);
        } else { verdict.className = "verdict no"; verdict.textContent = "Noch nicht alle. Die Buchstaben ergeben ein Wort."; }
      });
      return card("anagram", b.title || "Wortsalat", doneMark, [
        b.html ? el("p", { class: "block-hint", html: b.html }) : null,
        list, el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Schreib selbst: eigener Text, dann mit dem Lösungsvorschlag vergleichen. */
    open(b, ctx) {
      const doneMark = doneCorner(ctx);
      const verdict = el("div", { class: "verdict" });
      const area = el("textarea", { class: "open-area", rows: String(b.rows || 4), placeholder: b.placeholder || "Schreib hier…" });
      const model = el("details", { class: "model" }, el("summary", { text: "Lösungsvorschlag" }), el("div", { html: b.model || "" }));
      const doneBtn = el("button", { class: "btn", type: "button", text: "Fertig ✓" });
      doneBtn.addEventListener("click", () => {
        doneMark.textContent = "✓";
        verdict.className = "verdict ok";
        verdict.textContent = "Super! Vergleich mit dem Lösungsvorschlag.";
        markDone(ctx.key);
      });
      return card("open", b.title || "Schreib selbst", doneMark, [
        el("div", { html: b.question }), area, model, el("div", { class: "toolbar" }, doneBtn), verdict,
      ]);
    },

    /* Verben-Trainer: Infinitiv + укр. gegeben, Präteritum und Perfekt schreiben.
       Die Verben kommen aus js/verbs.js (gleichmäßig pro Kapitel). Optional: v.ex = Satz
       aus der Geschichte mit «…» an der Stelle des Partizips. */
    verbtrainer(b, ctx) {
      const doneMark = doneCorner(ctx);
      const verdict = el("div", { class: "verdict" });
      const own = verbsForChapter(ctx.chapter);
      const ownInfs = new Set(own.map((v) => v.inf));
      // Verben aus früheren Kapiteln, die Liza nicht wusste und jetzt hierher wandern.
      const review = VERBS.filter((v) => store.carry[v.inf] === ctx.chapter.id && !ownInfs.has(v.inf));
      const reviewInfs = new Set(review.map((v) => v.inf));
      const nextId = carryNextId(ctx.chapter);
      const verbs = shuffle(own.concat(review)); // не за алфавітом
      const list = el("div", { class: "vt-list" });
      const rows = [];
      if (!verbs.length) return card("verbtrainer", b.title || "Verben-Trainer", doneMark, [el("p", { class: "block-hint", text: "Keine Verben." })]);

      const participle = (v) => participleOnly(v.perf);
      /* Präteritum по особах із надрукованої форми (= ich/er). Для A1 показуємо лише
         я/ти/він/ми: du +(e)st, wir/sie +(e)n. Відокремлюваний префікс лишаємо в кінці. */
      function pratPersons(v) {
        const parts = v.prat.split(" ");
        const base = parts[0];
        const suff = parts.length > 1 ? " " + parts.slice(1).join(" ") : "";
        const du = base + (/[sßzxtd]$/.test(base) ? "est" : "st") + suff;
        const pl = base + (/e$/.test(base) ? "n" : "en") + suff;
        return "ich/er/sie/es " + v.prat + " · du " + du + " · wir/sie/Sie " + pl;
      }
      // Речення у Präteritum для читання: *зірочки* виділяють форму (і відокремлений префікс).
      function starLine(text, hlClass) {
        const frag = document.createDocumentFragment();
        text.split("*").forEach((seg, i) => {
          if (!seg) return;
          frag.append(i % 2 ? el("b", { class: hlClass, text: seg }) : document.createTextNode(seg));
        });
        return frag;
      }
      verbs.forEach((v) => {
        const isReview = reviewInfs.has(v.inf);
        const perf = el("input", { class: "answer-input vt-input", type: "text", placeholder: "Perfekt", autocomplete: "off" });
        const hintBtn = el("button", { class: "ghost-btn tiny", type: "button", text: "💡", title: "Präsens zeigen" });
        const personBtn = el("button", { class: "ghost-btn tiny", type: "button", text: "особи", title: "Präteritum: ich / du / er / wir" });
        const hintText = el("span", { class: "vt-hint" });
        hintBtn.addEventListener("click", () => { hintText.textContent = "Präsens: er/sie/es " + v.pres; });
        personBtn.addEventListener("click", () => { hintText.textContent = "Prät.: " + pratPersons(v); });

        // Präteritum друкуємо (Ліза його не вписує) + речення-приклад із виділеною формою.
        const pratBadge = el("span", { class: "vt-prat-show" },
          el("span", { class: "vt-lab", text: "Prät." }), el("b", { class: "vt-prat-word", text: v.prat }));
        const exPrat = v.exPrat
          ? el("div", { class: "vt-ex vt-ex-prat" }, document.createTextNode("📖 "), starLine(v.exPrat, "vt-prat-hl"))
          : null;

        let exBlank = null, exSentence = null;
        if (v.ex && v.ex.indexOf("…") >= 0) {
          const cut = v.ex.indexOf("…");
          exBlank = el("b", { class: "vt-blank", text: "…" });
          exSentence = el("div", { class: "vt-ex" }, document.createTextNode("📖 " + v.ex.slice(0, cut)), exBlank, document.createTextNode(v.ex.slice(cut + 1)));
        }

        // «не знаю» біля Perfekt: показує форму (синім, заблоковано) і переносить у наступний урок.
        function revealField(input, value, btn) {
          input.value = value;
          input.classList.remove("right", "wrong");
          input.classList.add("revealed");
          input.disabled = true; btn.disabled = true;
        }
        const perfReveal = el("button", { class: "ghost-btn tiny", type: "button", text: "не знаю", title: "Perfekt zeigen" });
        perfReveal.addEventListener("click", () => { revealField(perf, v.perf, perfReveal); if (exBlank) exBlank.textContent = participle(v); carrySet(v.inf, nextId); });

        const row = el("div", { class: "vt-row" + (isReview ? " is-review" : "") },
          el("div", { class: "vt-prompt" },
            isReview ? el("span", { class: "vt-review", text: "↩", title: "з минулого уроку" }) : null,
            el("span", { class: "vt-inf", text: v.inf }), el("span", { class: "vt-uk", text: v.uk }),
            pratBadge, personBtn, hintBtn),
          hintText, exPrat,
          el("div", { class: "vt-fields" },
            el("span", { class: "vt-field" }, el("span", { class: "vt-lab", text: "Perf." }), perf, perfReveal)),
          exSentence);
        list.append(row);
        rows.push({ v, perf, exBlank });
      });

      const isRevealed = (input) => input.classList.contains("revealed");
      function checkField(input, answers, required) {
        if (isRevealed(input)) return { done: true, blocks: false, emptyReq: false };
        input.classList.remove("right", "wrong");
        if (!input.value.trim()) return required ? { done: false, blocks: true, emptyReq: true } : { done: true, blocks: false, emptyReq: false };
        if (matches(input.value, answers)) { input.classList.add("right"); input.disabled = true; return { done: true, blocks: false, emptyReq: false }; }
        input.classList.add("wrong"); return { done: false, blocks: true, emptyReq: false };
      }

      const checkBtn = el("button", { class: "btn", type: "button", text: "Prüfen ✓" });
      checkBtn.addEventListener("click", () => {
        let ok = true, anyEmpty = false, anyRevealed = false;
        rows.forEach((r) => {
          const pf = checkField(r.perf, [r.v.perf, participle(r.v)], true);
          if (pf.done && !isRevealed(r.perf)) carryClear(r.v.inf); // Perfekt richtig getippt → nicht mehr mitschleppen
          if (pf.blocks) ok = false;
          if (pf.emptyReq) anyEmpty = true;
          if (isRevealed(r.perf)) anyRevealed = true;
          if (pf.done && r.exBlank) r.exBlank.textContent = participle(r.v);
        });
        if (ok) {
          verdict.className = "verdict ok";
          verdict.textContent = anyRevealed ? "Fertig! Die blauen Formen übst du nochmal." : randomOf(CHEERS) + " Alle Verben richtig!";
          doneMark.textContent = "✓"; markDone(ctx.key);
        } else {
          verdict.className = "verdict no";
          verdict.textContent = anyEmpty ? "Füll das Perfekt. Stuck? «не знаю»." : "Noch nicht. Grün ist richtig, rot nochmal (💡 = Präsens, «не знаю» zeigt das Perfekt).";
        }
      });

      const help = el("p", { class: "block-hint", html: b.html ||
        "<b>Präteritum</b> уже надруковано синім — просто читай його в реченні 📖 (так бачиш форму в контексті). Твоє завдання — вписати <b>Perfekt</b>, тоді «Prüfen». Не знаєш Perfekt — тисни «не знаю» біля поля (покаже синім). 💡 покаже Präsens, «особи» — Präteritum для я/ти/він/ми. Дієслова не за алфавітом. Якщо Perfekt не знаєш (тиснеш «не знаю»), слово з ↩ зʼявиться ще раз у наступному уроці — поки не впишеш його правильно. Це додаткові неправильні дієслова, не лише з розділу." });
      return card("verbtrainer", b.title || "Verben-Trainer · unregelmäßige Verben", doneMark, [
        help, list, el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },
  };

  /* ---------- Fortschritt ---------- */

  const CHECKABLE = new Set(["quiz", "multi", "order", "input", "correct", "wortigel", "cloze", "match", "truefalse", "whosaid", "anagram", "choose", "open", "verbtrainer"]);
  const blockKey = (chapter, block, index) => chapter.id + ":" + (block.id || block.type + index);

  function chapterStats(chapter) {
    let done = 0, total = 0;
    chapter.blocks.forEach((block, index) => {
      if (!CHECKABLE.has(block.type)) return;
      total += 1;
      if (isDone(blockKey(chapter, block, index))) done += 1;
    });
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }
  function overallStats() {
    let done = 0, total = 0;
    chapters.forEach((c) => { const s = chapterStats(c); done += s.done; total += s.total; });
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  const progressWatchers = [];
  const refreshProgress = () => progressWatchers.forEach((fn) => fn());

  /* ---------- Seiten ---------- */

  function renderIndex(app) {
    const overall = overallStats();
    const hero = el("div", { class: "hero" },
      el("div", { class: "crest", text: "🔍" }),
      el("div", { class: "kicker", text: "Beste Freunde A1 · Leseheft" }),
      el("h1", { text: "Geheimnis im Hotel" }),
      el("p", { class: "lead", html:
        "Lies ein Kapitel in deinem Leseheft. Dann mach hier die Übungen dazu — " +
        "alles zum Klicken, mit sofortiger Kontrolle. Dein Fortschritt wird gespeichert." }),
      el("div", { class: "overall" },
        el("span", { class: "bar-label", text: "Aufgaben: " + overall.done + " von " + overall.total }),
        bar(overall.pct)));

    const cards = el("div", { class: "cards" });
    chapters.forEach((c) => {
      const s = chapterStats(c);
      cards.append(el("a", { class: "card", href: "#/k/" + c.id },
        el("div", { class: "num", text: "Kapitel " + c.num }),
        el("div", { class: "title", text: c.title }),
        el("div", { class: "sub", text: c.subtitle || "" }),
        el("div", { class: "stat", text: "Aufgaben: " + s.done + " / " + s.total }),
        bar(s.pct)));
    });

    const resetBtn = el("button", { class: "ghost-btn", type: "button", text: "Alles zurücksetzen" });
    resetBtn.addEventListener("click", () => {
      if (!confirm("Alle Häkchen wirklich löschen?")) return;
      store = { done: {}, carry: {} }; save(); render();
    });

    app.append(hero, cards, el("footer", { class: "page-foot" }, resetBtn));
  }

  function renderChapter(app, chapter) {
    app.append(
      el("div", { class: "kicker", text: "Kapitel " + chapter.num }),
      el("h1", { text: chapter.title }),
      chapter.subtitle ? el("p", { class: "lead", text: chapter.subtitle }) : null);

    if (chapter.read) app.append(el("div", { class: "read-note", html: "📖 " + chapter.read }));

    const progressLine = el("div", { class: "score" });
    const drawScore = () => {
      const s = chapterStats(chapter);
      progressLine.textContent = "";
      progressLine.append(el("span", { class: "bar-label", text: "Aufgaben: " + s.done + " von " + s.total }), bar(s.pct));
    };
    drawScore(); progressWatchers.push(drawScore);
    app.append(progressLine);

    chapter.blocks.forEach((block, index) => {
      const make = BLOCKS[block.type];
      if (make) app.append(make(block, { key: blockKey(chapter, block, index), chapter }));
    });

    const pos = chapters.indexOf(chapter);
    const prev = chapters[pos - 1], next = chapters[pos + 1];
    app.append(el("div", { class: "navrow" },
      prev ? el("a", { class: "ghost-btn", href: "#/k/" + prev.id, text: "← Kapitel " + prev.num }) : el("a", { class: "ghost-btn", href: "#/", text: "← Start" }),
      next ? el("a", { class: "ghost-btn", href: "#/k/" + next.id, text: "Kapitel " + next.num + " →" }) : el("a", { class: "ghost-btn", href: "#/", text: "Start →" })));
  }

  function updateMini() {
    const mini = document.getElementById("progressMini");
    if (!mini) return;
    const overall = overallStats();
    mini.textContent = overall.done + " / " + overall.total;
  }

  function render() {
    const app = document.getElementById("app");
    app.textContent = "";
    progressWatchers.length = 0;
    progressWatchers.push(updateMini);
    const match = (location.hash || "#/").match(/^#\/k\/(.+)$/);
    const chapter = match ? chapters.find((c) => c.id === match[1]) : null;
    if (chapter) renderChapter(app, chapter);
    else renderIndex(app);
    glossify(app);
    attachUmlautKeys(app);
    window.scrollTo(0, 0);
    updateMini();
  }

  return {
    el,
    addChapter(chapter) { chapters.push(chapter); },
    start() { window.addEventListener("hashchange", render); render(); },
  };
})();
