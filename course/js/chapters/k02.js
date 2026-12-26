/* Kapitel 2: Im Eiscafé. Übungen 3–4 aus dem Leseheft. */
COURSE.addChapter({
  id: "k2",
  num: 2,
  title: "Im Eiscafé",
  subtitle: "Was wissen wir über Laura und Simon?",
  read: "Lies <b>Kapitel 2</b> im Leseheft (und schau noch einmal auf <b>Seite 4</b>).",
  blocks: [
    {
      type: "text",
      html: "<h3>Übung 3 · Laura und Simon</h3><p>Was weißt du schon? Schreib die Antworten. (Lies auch noch einmal Seite 4.)</p>",
    },

    { type: "input", id: "k2-3-1", title: "Laura",
      question: "Wie alt ist Laura?", accept: ["12", "zwölf", "12 Jahre", "zwölf Jahre"], hint: "zwölf" },
    { type: "input", id: "k2-3-2", title: "Laura",
      question: "Wo lebt Laura?", accept: ["München", "in München"], hint: "Eine Stadt in Deutschland." },
    { type: "input", id: "k2-3-3", title: "Lauras Cousine",
      question: "Wie heißt Lauras Cousine?", accept: ["Kati"], hint: "Sie lebt in Wien." },
    { type: "input", id: "k2-3-4", title: "Simon",
      question: "Wie alt ist Simon?", accept: ["13", "dreizehn", "13 Jahre", "dreizehn Jahre"], hint: "dreizehn" },
    { type: "input", id: "k2-3-5", title: "Onkel Sven",
      question: "Wo arbeitet Simons Onkel Sven?",
      accept: ["an der Rezeption", "Rezeption", "im Hotel Sommer", "im Hotel Sommer an der Rezeption", "Hotel Sommer"],
      hint: "Im Hotel Sommer, an der …" },

    {
      type: "text",
      html: "<h3>Übung 4 · Laura ist wieder in München</h3><p>Beantworte die Fragen.</p>",
    },

    { type: "input", id: "k2-4-1", title: "Frage 1",
      question: "Wo sind Laura und Simon?",
      accept: ["In einem Eiscafé", "in einem Eiscafe", "im Eiscafé", "im Eiscafe", "Eiscafé", "Eiscafe"],
      hint: "Dort isst man Eis." },
    { type: "input", id: "k2-4-2", title: "Frage 2",
      question: "Wo ist das Hotel Sommer?",
      accept: ["In der Ringstraße 53", "in der Ringstrasse 53", "Ringstraße 53", "Ringstrasse 53"],
      hint: "Ringstraße, Nummer 53." },
    { type: "input", id: "k2-4-3", title: "Frage 3",
      question: "Wann wollen Laura und Simon ins Hotel gehen?",
      accept: ["morgen"], hint: "Nicht heute, sondern …" },

    {
      type: "summary",
      title: "Kapitel 2 · Das Wichtigste",
      html: "Laura (12) und Simon (13) sitzen in einem <b>Eiscafé</b> in München. Das Hotel <b>Sommer</b> ist in der Ringstraße 53. Dort arbeitet Simons Onkel <b>Sven</b> an der Rezeption. <b>Morgen</b> gehen sie ins Hotel.",
    },
    {
      type: "verbtrainer",
      id: "k2-verbs",
    },
  ],
});
