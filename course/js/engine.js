/* Рушій курсу читання: маршрути, відмалювання блоків, перевірка вправ, прогрес.
   Інтерфейс українською, матеріал німецькою. Без бібліотек і збірки. */

const COURSE = (function () {
  const STORE_KEY = "deutsch-a1-leseheft.v1";
  const chapters = [];

  let store = { done: {} };
  try {
    store = Object.assign(store, JSON.parse(localStorage.getItem(STORE_KEY) || "{}"));
  } catch (e) {
    /* зіпсоване сховище ігноруємо */
  }
  if (!store.done || typeof store.done !== "object" || Array.isArray(store.done)) store.done = {};

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch (e) {}
  }

  const isDone = (key) => Boolean(store.done[key]);

  function markDone(key) {
    if (store.done[key]) return;
    store.done[key] = true;
    save();
    refreshProgress();
  }

  /* ---------- помічники DOM ---------- */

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

  const CHEERS = ["Richtig!", "Genau so.", "Sehr gut!", "Точно.", "Саме так.", "Super!"];
  const randomOf = (list) => list[Math.floor(Math.random() * list.length)];

  /* Мʼяке порівняння: регістр, апостроф, зайві пробіли й крапка в кінці не рахуються.
     Німецькі умлаути й ß приймаємо і в простому записі (ä=ae, ö=oe, ü=ue, ß=ss). */
  function normalize(text) {
    return String(text)
      .toLowerCase()
      .replace(/[’'`ʼ]/g, "'")
      .replace(/\s+/g, " ")
      .replace(/[.,!?;:]+$/, "")
      .trim();
  }
  function loosen(text) {
    return normalize(text)
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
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

  const TAGS = {
    text: "текст", story: "історія", idea: "правило", summary: "підсумок",
    terms: "словник", quiz: "вибери", multi: "кілька", order: "по порядку",
    input: "впиши", wortigel: "слово-їжак", cloze: "пропуски", match: "зʼєднай",
    truefalse: "так / ні", whosaid: "хто каже", anagram: "збери слово", open: "творче",
  };

  /* Драбинка підказок: кожна запалена підказка показує рівно один крок. */
  function hintLadder(list) {
    const lines = el("div", { class: "hint-lines" });
    const button = el("button", { class: "ghost-btn candle", type: "button" });
    let lit = 0;
    function paint() {
      button.textContent = lit < list.length ? "Підказка (" + (lit + 1) + " з " + list.length + ")" : "Підказок більше немає";
      button.disabled = lit >= list.length;
    }
    button.addEventListener("click", () => {
      if (lit >= list.length) return;
      lines.append(el("div", { class: "hint-line" }, el("span", { class: "flame", text: "💡" }), el("span", { html: list[lit] })));
      lit += 1;
      paint();
    });
    paint();
    return el("div", { class: "hint-box" }, lines, el("div", { class: "toolbar" }, button));
  }

  function card(kind, title, corner, bodyKids) {
    return el(
      "section",
      { class: "block " + kind },
      el("div", { class: "block-head" }, el("span", { class: "tag", text: TAGS[kind] || kind }), el("span", { text: title }), corner),
      el("div", { class: "block-body" }, bodyKids)
    );
  }

  function doneCorner(ctx) {
    return el("span", { class: "done-mark", text: isDone(ctx.key) ? "✓" : "" });
  }

  /* ---------- блоки ---------- */

  const BLOCKS = {
    text: (b) => el("section", { class: "block plain", html: b.html }),
    story: (b) => card("story", b.title || "Історія", null, [el("div", { html: b.html })]),
    idea: (b) => card("idea", b.title || "Правило", null, [el("div", { html: b.html })]),
    summary: (b) => card("summary", b.title || "Головне", null, [el("div", { html: b.html })]),
    terms: (b) =>
      card("terms", b.title || "Словник", null, [
        el("table", { class: "terms" }, b.items.map((it) => el("tr", {}, el("td", { html: it.t }), el("td", { html: it.d })))),
      ]),
    fold: (b) => el("section", { class: "block plain" }, el("details", {}, el("summary", { text: b.title }), el("div", { html: b.html }))),
    image: (b) =>
      el("figure", { class: "figure" },
        el("img", { src: "img/" + b.src, alt: b.alt || b.caption || "" }),
        b.caption ? el("figcaption", { html: b.caption }) : null),

    /* Одна правильна відповідь. */
    quiz(b, ctx) {
      const verdict = el("div", { class: "verdict" });
      const doneMark = doneCorner(ctx);
      const options = el("div", { class: "options" });
      const letters = "АБВГДЕ";
      b.options.forEach((txt, index) => {
        const option = el("button", { class: "option", type: "button" }, el("span", { class: "letter", text: letters[index] }), el("span", { html: txt }));
        option.addEventListener("click", () => {
          for (const c of options.children) c.classList.remove("right", "wrong");
          if (index === b.answer) {
            option.classList.add("right");
            verdict.className = "verdict ok";
            verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
            doneMark.textContent = "✓";
            markDone(ctx.key);
          } else {
            option.classList.add("wrong");
            verdict.className = "verdict no";
            verdict.textContent = (b.wrong || "Не те.") + " Спробуй ще — за помилку нічого не буває.";
          }
        });
        options.append(option);
      });
      return card("quiz", b.title || "Вибери правильне", doneMark, [el("div", { html: b.question }), options, verdict]);
    },

    /* Кілька правильних відповідей. */
    multi(b, ctx) {
      const verdict = el("div", { class: "verdict" });
      const doneMark = doneCorner(ctx);
      const options = el("div", { class: "options" });
      const letters = "АБВГДЕЖЗ";
      const picked = new Set();
      b.options.forEach((txt, index) => {
        const option = el("button", { class: "option", type: "button" }, el("span", { class: "letter", text: letters[index] }), el("span", { html: txt }));
        option.addEventListener("click", () => {
          picked.has(index) ? picked.delete(index) : picked.add(index);
          option.classList.toggle("picked", picked.has(index));
          option.classList.remove("right", "wrong");
          verdict.className = "verdict";
          verdict.textContent = "";
        });
        options.append(option);
      });
      const checkBtn = el("button", { class: "btn", type: "button", text: "Перевірити ✓" });
      checkBtn.addEventListener("click", () => {
        if (!picked.size) {
          verdict.className = "verdict no";
          verdict.textContent = "Познач хоча б один варіант.";
          return;
        }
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
          doneMark.textContent = "✓";
          markDone(ctx.key);
        } else {
          verdict.className = "verdict no";
          verdict.textContent = "Ще ні. Зеленим — правильні. Прочитай і спробуй ще раз.";
          picked.clear();
        }
      });
      return card("multi", b.title || "Кілька відповідей", doneMark, [
        el("div", { html: b.question }),
        el("div", { html: "<i>Познач усі правильні, тоді «Перевірити».</i>" }),
        options,
        el("div", { class: "toolbar" }, checkBtn),
        verdict,
      ]);
    },

    /* Постав по порядку. */
    order(b, ctx) {
      const verdict = el("div", { class: "verdict" });
      const doneMark = doneCorner(ctx);
      const slots = el("div", { class: "slots" });
      const chips = el("div", { class: "chips" });
      let step = 0;
      function build() {
        step = 0;
        slots.textContent = "";
        chips.textContent = "";
        b.items.forEach((_, i) => slots.append(el("div", { class: "slot", text: i + 1 + ". …" })));
        shuffled(b.items.map((text, index) => ({ text, index }))).forEach((item) => {
          const chip = el("button", { class: "chip", type: "button", html: item.text });
          chip.addEventListener("click", () => {
            if (item.index !== step) {
              chip.classList.add("wrong");
              setTimeout(() => chip.classList.remove("wrong"), 600);
              verdict.className = "verdict no";
              verdict.textContent = "Не цей — спершу те, що раніше.";
              return;
            }
            chip.classList.add("used");
            chip.disabled = true;
            const slot = slots.children[step];
            slot.className = "slot filled";
            slot.innerHTML = step + 1 + ". " + item.text;
            step += 1;
            verdict.className = "verdict";
            verdict.textContent = "";
            if (step === b.items.length) {
              verdict.className = "verdict ok";
              verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
              doneMark.textContent = "✓";
              markDone(ctx.key);
            }
          });
          chips.append(chip);
        });
      }
      build();
      const resetBtn = el("button", { class: "ghost-btn", type: "button", text: "Спочатку ↺" });
      resetBtn.addEventListener("click", () => { verdict.className = "verdict"; verdict.textContent = ""; build(); });
      return card("order", b.title || "Постав по порядку", doneMark, [
        el("div", { html: b.question }), slots, chips, el("div", { class: "toolbar" }, resetBtn), verdict,
      ]);
    },

    /* Коротка письмова відповідь. */
    input(b, ctx) {
      const verdict = el("div", { class: "verdict" });
      const doneMark = doneCorner(ctx);
      const field = el("input", { class: "answer-input", type: "text", placeholder: b.placeholder || "Antwort", autocomplete: "off" });
      let tries = 0;
      const checkBtn = el("button", { class: "btn", type: "button", text: "Перевірити ✓" });
      checkBtn.addEventListener("click", () => {
        const mine = field.value.trim();
        if (!mine) { verdict.className = "verdict no"; verdict.textContent = "Впиши відповідь."; return; }
        if (matches(mine, b.accept)) {
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          doneMark.textContent = "✓";
          markDone(ctx.key);
        } else {
          tries += 1;
          verdict.className = "verdict no";
          verdict.textContent = tries === 1 ? "Ще ні. Спробуй знову." : "Не те. Підказка: " + (b.hint || "перечитай розділ.");
        }
      });
      field.addEventListener("keydown", (e) => { if (e.key === "Enter") checkBtn.click(); });
      return card("input", b.title || "Впиши відповідь", doneMark, [
        el("div", { html: b.question }), field, el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Слово-їжак: центр + гілки, у кожну впиши слово по темі. Підказки: іконка+переклад, тоді літери. */
    wortigel(b, ctx) {
      const doneMark = doneCorner(ctx);
      const found = new Set();
      const verdict = el("div", { class: "verdict" });
      const web = el("div", { class: "web" });
      const center = el("div", { class: "web-center", text: b.center });
      const rays = el("div", { class: "web-rays" });

      (b.given || []).forEach((w) => rays.append(el("div", { class: "ray solved given" }, el("span", { class: "ray-word", text: w }))));

      b.targets.forEach((t) => {
        const ray = el("div", { class: "ray" });
        const icon = el("span", { class: "ray-icon", text: "•" });
        const field = el("input", { class: "ray-input", type: "text", placeholder: "Wort…", autocomplete: "off" });
        const hintBtn = el("button", { class: "ghost-btn tiny", type: "button", text: "💡" });
        const hintText = el("span", { class: "ray-hint" });
        let tier = 0;
        hintBtn.addEventListener("click", () => {
          tier += 1;
          if (tier === 1) { icon.textContent = t.icon || "•"; hintText.textContent = t.uk || ""; }
          else { const n = t.word.length; hintText.textContent = (t.uk ? t.uk + " · " : "") + t.word[0] + " " + "_ ".repeat(Math.max(0, n - 1)).trim() + " (" + n + ")"; hintBtn.disabled = true; }
        });
        const solve = () => {
          ray.classList.add("solved");
          icon.textContent = t.icon || "✓";
          field.value = t.word;
          field.disabled = true;
          hintBtn.disabled = true;
          hintText.textContent = t.uk || "";
          found.add(t.word);
          if (found.size === b.targets.length) {
            verdict.className = "verdict ok";
            verdict.textContent = "Alle Wörter gefunden! " + randomOf(CHEERS);
            doneMark.textContent = "✓";
            markDone(ctx.key);
          }
        };
        field.addEventListener("keydown", (e) => {
          if (e.key !== "Enter") return;
          if (matches(field.value, [t.word, ...(t.also || [])])) solve();
          else { field.classList.add("shake"); setTimeout(() => field.classList.remove("shake"), 500); }
        });
        ray.append(icon, el("div", { class: "ray-body" }, field, hintBtn), hintText);
        rays.append(ray);
      });

      web.append(center, rays);
      const help = el("p", { class: "block-hint", html: b.html || "Впиши німецькі слова по темі «" + b.center + "». Enter — перевірити гілку. Застрягла — тисни 💡." });
      return card("wortigel", b.title || "Слово-їжак", doneMark, [help, web, verdict]);
    },

    /* Текст із пропусками: кожен пропуск — випадайка зі списку слів. */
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
      const checkBtn = el("button", { class: "btn", type: "button", text: "Перевірити ✓" });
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
          doneMark.textContent = "✓";
          markDone(ctx.key);
        } else {
          verdict.className = "verdict no";
          verdict.textContent = "Ще не все. Червоні пропуски — виправ.";
        }
      });
      return card("cloze", b.title || "Заповни пропуски", doneMark, [
        b.html ? el("p", { class: "block-hint", html: b.html }) : null,
        el("p", { class: "bank-label", text: "Слова:" }), bankView, wrap,
        el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Зʼєднай пари: клац ліворуч, тоді праворуч. */
    match(b, ctx) {
      const doneMark = doneCorner(ctx);
      const verdict = el("div", { class: "verdict" });
      const left = el("div", { class: "match-col" });
      const right = el("div", { class: "match-col" });
      let activeL = null;
      let solved = 0;
      b.pairs.forEach((p, i) => {
        const lb = el("button", { class: "match-item", type: "button", html: p.l, "data-i": String(i) });
        lb.addEventListener("click", () => {
          if (lb.classList.contains("locked")) return;
          if (activeL) activeL.classList.remove("active");
          activeL = lb; lb.classList.add("active");
        });
        left.append(lb);
      });
      shuffled(b.pairs.map((p, i) => ({ r: p.r, i }))).forEach((p) => {
        const rb = el("button", { class: "match-item", type: "button", html: p.r, "data-i": String(p.i) });
        rb.addEventListener("click", () => {
          if (rb.classList.contains("locked") || !activeL) return;
          if (activeL.dataset.i === rb.dataset.i) {
            activeL.classList.add("locked"); activeL.classList.remove("active");
            rb.classList.add("locked");
            solved += 1;
            activeL = null;
            if (solved === b.pairs.length) {
              verdict.className = "verdict ok";
              verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
              doneMark.textContent = "✓";
              markDone(ctx.key);
            }
          } else {
            rb.classList.add("wrong"); const a = activeL; a.classList.add("wrong");
            setTimeout(() => { rb.classList.remove("wrong"); a.classList.remove("wrong"); }, 500);
          }
        });
        right.append(rb);
      });
      return card("match", b.title || "Зʼєднай пари", doneMark, [
        b.html ? el("p", { class: "block-hint", html: b.html }) : null,
        el("div", { class: "match-grid" }, left, right), verdict,
      ]);
    },

    /* Richtig / falsch: рядки, у кожному дві кнопки. */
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
      const checkBtn = el("button", { class: "btn", type: "button", text: "Перевірити ✓" });
      checkBtn.addEventListener("click", () => {
        let ok = true;
        [...rows.children].forEach((rowEl, i) => {
          const [r, f] = rowEl.querySelectorAll(".tf-btn");
          r.classList.remove("right", "wrong"); f.classList.remove("right", "wrong");
          if (state[i] === null) { ok = false; return; }
          const correct = b.rows[i].answer;
          const chosen = state[i] === correct;
          (state[i] ? r : f).classList.add(chosen ? "right" : "wrong");
          if (!chosen) ok = false;
        });
        if (ok) {
          verdict.className = "verdict ok";
          verdict.textContent = randomOf(CHEERS) + " " + (b.explain || "");
          [...rows.querySelectorAll(".tf-btn")].forEach((x) => x.classList.add("locked"));
          doneMark.textContent = "✓";
          markDone(ctx.key);
        } else {
          verdict.className = "verdict no";
          verdict.textContent = "Ще ні. Познач усі рядки й перевір червоні.";
        }
      });
      return card("truefalse", b.title || "Richtig oder falsch?", doneMark, [
        b.html ? el("p", { class: "block-hint", html: b.html }) : null,
        rows, el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Хто це каже: кожна репліка → випадайка з іменами. */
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
      const checkBtn = el("button", { class: "btn", type: "button", text: "Перевірити ✓" });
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
          doneMark.textContent = "✓";
          markDone(ctx.key);
        } else {
          verdict.className = "verdict no";
          verdict.textContent = "Ще ні. Виправ червоні рядки.";
        }
      });
      return card("whosaid", b.title || "Хто це каже?", doneMark, [
        b.html ? el("p", { class: "block-hint", html: b.html }) : null,
        rows, el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Збери слово з переплутаних літер. */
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
      const checkBtn = el("button", { class: "btn", type: "button", text: "Перевірити ✓" });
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
          doneMark.textContent = "✓";
          markDone(ctx.key);
        } else {
          verdict.className = "verdict no";
          verdict.textContent = "Ще не всі. Переплутані літери дають слово — переклад у реченні.";
        }
      });
      return card("anagram", b.title || "Збери слово", doneMark, [
        b.html ? el("p", { class: "block-hint", html: b.html }) : null,
        list, el("div", { class: "toolbar" }, checkBtn), verdict,
      ]);
    },

    /* Творче завдання: пишеш сама, тоді звіряєшся зі взірцем і тиснеш «готово». */
    open(b, ctx) {
      const doneMark = doneCorner(ctx);
      const verdict = el("div", { class: "verdict" });
      const area = el("textarea", { class: "open-area", rows: String(b.rows || 4), placeholder: b.placeholder || "Schreib hier…" });
      const model = el("details", { class: "model" }, el("summary", { text: "Взірець відповіді (Lösungsvorschlag)" }), el("div", { html: b.model || "" }));
      const doneBtn = el("button", { class: "btn", type: "button", text: "Готово ✓" });
      doneBtn.addEventListener("click", () => {
        doneMark.textContent = "✓";
        verdict.className = "verdict ok";
        verdict.textContent = "Super! Звірилась зі взірцем — і далі.";
        markDone(ctx.key);
      });
      return card("open", b.title || "Напиши сама", doneMark, [
        el("div", { html: b.question }), area, model,
        el("div", { class: "toolbar" }, doneBtn), verdict,
      ]);
    },
  };

  /* ---------- прогрес ---------- */

  const CHECKABLE = new Set(["quiz", "multi", "order", "input", "wortigel", "cloze", "match", "truefalse", "whosaid", "anagram", "open"]);

  function blockKey(chapter, block, index) {
    return chapter.id + ":" + (block.id || block.type + index);
  }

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
  function refreshProgress() { progressWatchers.forEach((fn) => fn()); }

  /* ---------- сторінки ---------- */

  function renderIndex(app) {
    const overall = overallStats();
    const hero = el("div", { class: "hero" },
      el("div", { class: "crest", text: "🔍" }),
      el("div", { class: "kicker", text: "Beste Freunde A1 · Leseheft" }),
      el("h1", { text: "Geheimnis im Hotel" }),
      el("p", { class: "lead", html:
        "Детектив у готелі «Sommer». Читаєш розділ у книжці — тоді розгадуєш загадку тут: " +
        "вправи клікаються, перевірка сама, писати від руки не треба. Прогрес запамʼятовується." }),
      el("div", { class: "overall" },
        el("span", { class: "bar-label", text: "Зроблено вправ: " + overall.done + " з " + overall.total }),
        bar(overall.pct)));

    const cards = el("div", { class: "cards" });
    chapters.forEach((c) => {
      const s = chapterStats(c);
      cards.append(el("a", { class: "card", href: "#/k/" + c.id },
        el("div", { class: "num", text: "Kapitel " + c.num }),
        el("div", { class: "title", text: c.title }),
        el("div", { class: "sub", text: c.subtitle || "" }),
        el("div", { class: "stat", text: "Вправ: " + s.done + " / " + s.total }),
        bar(s.pct)));
    });

    const resetBtn = el("button", { class: "ghost-btn", type: "button", text: "Скинути весь прогрес" });
    resetBtn.addEventListener("click", () => {
      if (!confirm("Стерти позначки про виконані вправи?")) return;
      store = { done: {} }; save(); render();
    });

    app.append(hero, cards, el("footer", { class: "page-foot" }, resetBtn));
  }

  function renderChapter(app, chapter) {
    app.append(
      el("div", { class: "kicker", text: "Kapitel " + chapter.num }),
      el("h1", { text: chapter.title }),
      chapter.subtitle ? el("p", { class: "lead", text: chapter.subtitle }) : null);

    if (chapter.read) {
      app.append(el("div", { class: "read-note", html: "📖 " + chapter.read }));
    }

    const progressLine = el("div", { class: "score" });
    const drawScore = () => {
      const s = chapterStats(chapter);
      progressLine.textContent = "";
      progressLine.append(el("span", { class: "bar-label", text: "Вправ зроблено: " + s.done + " з " + s.total }), bar(s.pct));
    };
    drawScore();
    progressWatchers.push(drawScore);
    app.append(progressLine);

    chapter.blocks.forEach((block, index) => {
      const make = BLOCKS[block.type];
      if (make) app.append(make(block, { key: blockKey(chapter, block, index), chapter }));
    });

    const pos = chapters.indexOf(chapter);
    const prev = chapters[pos - 1], next = chapters[pos + 1];
    app.append(el("div", { class: "navrow" },
      prev ? el("a", { class: "ghost-btn", href: "#/k/" + prev.id, text: "← Kapitel " + prev.num }) : el("a", { class: "ghost-btn", href: "#/", text: "← На головну" }),
      next ? el("a", { class: "ghost-btn", href: "#/k/" + next.id, text: "Kapitel " + next.num + " →" }) : el("a", { class: "ghost-btn", href: "#/", text: "На головну →" })));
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
    window.scrollTo(0, 0);
    updateMini();
  }

  return {
    el,
    addChapter(chapter) { chapters.push(chapter); },
    start() { window.addEventListener("hashchange", render); render(); },
  };
})();
