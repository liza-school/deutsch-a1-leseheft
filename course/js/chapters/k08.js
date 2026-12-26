/* Kapitel 8: Die Ausstellung. Übungen 18–19. */
COURSE.addChapter({
  id: "k8",
  num: 8,
  title: "Die Ausstellung",
  subtitle: "Laura lernt Clarissa kennen — und denkt an Kati",
  read: "Lies <b>Kapitel 8</b> im Leseheft.",
  blocks: [
    {
      type: "match",
      id: "k8-18",
      title: "Übung 18 · Wer ist das Mädchen?",
      html: "Laura fragt, Simon antwortet. Ordne jeder Frage die Antwort zu.",
      pairs: [
        { l: "Wer ist das Mädchen?", r: "Das ist Clarissa." },
        { l: "Was macht sie in München?", r: "Sie will auf eine Modeschule gehen." },
        { l: "Wann ist die Ausstellung in der Modeschule?", r: "Heute und morgen." },
        { l: "Warum ist sie schon jetzt im Sommer in München?", r: "Die neuen Schüler machen eine Ausstellung." },
        { l: "Warum wohnt Clarissa im Hotel?", r: "Sie hat vielleicht noch keine Wohnung gefunden." },
      ],
    },

    {
      type: "text",
      html: "<h3>Übung 19 · Wer ist Kati?</h3><p>Was weißt du über Kati? Ergänze die Sätze. (Lies auch noch einmal Seite 4.)</p>",
    },
    { type: "input", id: "k8-19-1", title: "Satz 1",
      question: "Kati lebt in ___.", accept: ["Wien", "in Wien"], hint: "Die Hauptstadt von Österreich." },
    { type: "input", id: "k8-19-2", title: "Satz 2",
      question: "Kati ist ___ alt.", accept: ["elf", "11", "elf Jahre", "11 Jahre"], hint: "elf" },
    { type: "input", id: "k8-19-3", title: "Satz 3",
      question: "Katis Hobby ist ___.", accept: ["Mode"], hint: "Kleider, Taschen, Stil …" },
    { type: "input", id: "k8-19-4", title: "Satz 4",
      question: "Katis Lieblingsfarben sind ___.", accept: ["grün und blau", "grün, blau", "blau und grün"], hint: "zwei Farben." },
    { type: "input", id: "k8-19-5", title: "Satz 5",
      question: "Kati ist Lauras ___.", accept: ["Cousine"], hint: "keine Schwester, sondern …" },
    { type: "input", id: "k8-19-6", title: "Satz 6",
      question: "Laura hat Kati an ___ in Wien besucht.", accept: ["Ostern"], hint: "ein Fest im Frühling." },

    {
      type: "summary",
      title: "Kapitel 8 · Das Wichtigste",
      html: "Das Mädchen im Hotel ist <b>Clarissa</b>. Sie will auf eine Modeschule gehen; die Ausstellung ist heute und morgen. Lauras Cousine <b>Kati</b> (11, aus <b>Wien</b>) mag <b>Mode</b> — ihre Lieblingsfarben sind grün und blau.",
    },
    {
      type: "verbtrainer",
      id: "k8-verbs",
    },
  ],
});
