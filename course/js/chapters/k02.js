/* Kapitel 2: Im Eiscafé. Вправи 3–4 з Leseheft. */
COURSE.addChapter({
  id: "k2",
  num: 2,
  title: "Im Eiscafé",
  subtitle: "Що ми вже знаємо про Лауру й Сімона",
  read: "Прочитай <b>Kapitel 2</b> у Leseheft (і ще раз глянь на <b>Seite 4</b>).",
  blocks: [
    {
      type: "text",
      html:
        "<h3>Übung 3 · Laura und Simon</h3>" +
        "<p>Що ти вже знаєш про них? Впиши відповіді. Підказка на Seite 4 у Leseheft.</p>",
    },

    { type: "input", id: "k2-3-1", title: "Laura — скільки років",
      question: "Wie alt ist Laura?", accept: ["12", "zwölf", "12 Jahre", "zwölf Jahre"], hint: "zwölf" },
    { type: "input", id: "k2-3-2", title: "Laura — де живе",
      question: "Wo lebt Laura?", accept: ["München", "in München"], hint: "Місто, куди вона повернулась." },
    { type: "input", id: "k2-3-3", title: "Lauras Cousine",
      question: "Wie heißt Lauras Cousine?", accept: ["Kati"], hint: "Живе у Відні." },
    { type: "input", id: "k2-3-4", title: "Simon — скільки років",
      question: "Wie alt ist Simon?", accept: ["13", "dreizehn", "13 Jahre", "dreizehn Jahre"], hint: "dreizehn" },
    { type: "input", id: "k2-3-5", title: "Onkel Sven",
      question: "Wo arbeitet Simons Onkel Sven?",
      accept: ["an der Rezeption", "Rezeption", "im Hotel Sommer", "im Hotel Sommer an der Rezeption", "Hotel Sommer"],
      hint: "У готелі Sommer, на …" },

    {
      type: "text",
      html:
        "<h3>Übung 4 · Laura ist wieder in München</h3>" +
        "<p>Beantworte die Fragen — впиши відповідь німецькою.</p>",
    },

    { type: "input", id: "k2-4-1", title: "Frage 1",
      question: "Wo sind Laura und Simon?",
      accept: ["In einem Eiscafé", "in einem Eiscafe", "im Eiscafé", "im Eiscafe", "Eiscafé", "Eiscafe"],
      hint: "Там їдять морозиво." },
    { type: "input", id: "k2-4-2", title: "Frage 2",
      question: "Wo ist das Hotel Sommer?",
      accept: ["In der Ringstraße 53", "in der Ringstrasse 53", "Ringstraße 53", "Ringstrasse 53"],
      hint: "Ringstraße, номер 53." },
    { type: "input", id: "k2-4-3", title: "Frage 3",
      question: "Wann wollen Laura und Simon ins Hotel gehen?",
      accept: ["morgen"], hint: "Не сьогодні, а…" },

    {
      type: "summary",
      title: "Kapitel 2 — головне",
      html: "Лаура (12) і Сімон (13) сидять у <b>Eiscafé</b> в Мюнхені. Готель <b>Sommer</b> — у Ringstraße 53, там на ресепшн працює дядько Сімона <b>Sven</b>. Завтра вони підуть у готель.",
    },
  ],
});
