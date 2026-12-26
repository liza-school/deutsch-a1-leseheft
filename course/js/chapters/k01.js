/* Kapitel 1: Laura kommt. Übungen 1–2 aus dem Leseheft. */
COURSE.addChapter({
  id: "k1",
  num: 1,
  title: "Laura kommt",
  subtitle: "Laura kommt aus Wien zurück",
  read: "Lies zuerst <b>Kapitel 1</b> in deinem Leseheft.",
  blocks: [
    {
      type: "wortigel",
      id: "k1-1",
      title: "Übung 1 · Im Hotel",
      center: "Hotel",
      given: ["Zimmer"],
      html: "Ergänze den Wortigel mit Wörtern zum Thema <b>Hotel</b>. Enter = prüfen. Tipp mit 💡 (zuerst Erklärung, dann erste Buchstaben).",
      targets: [
        { word: "Rezeption", de: "Hier bekommst du den Schlüssel", icon: "🛎" },
        { word: "Frühstück", de: "Das isst man am Morgen", icon: "🍳" },
        { word: "Schlüssel", de: "Damit öffnest du die Tür", icon: "🗝" },
        { word: "Restaurant", de: "Hier isst man zu Mittag", icon: "🍽" },
        { word: "Bett", de: "Darin schläfst du", icon: "🛏" },
        { word: "Bar", de: "Hier gibt es Cocktails", icon: "🍸" },
      ],
    },

    {
      type: "correct",
      id: "k1-2",
      title: "Übung 2 · Laura kommt zurück",
      instruction: "Was ist falsch? Schreib die Sätze richtig.",
      example: { text: "Laura kommt zurück aus München.", wrong: "München", right: "Wien" },
      sentences: [
        { text: "Sie hat ihre Cousine Clarissa besucht.", wrong: "Clarissa", right: ["Kati"] },
        { text: "Simon ist der Bruder.", wrong: "Bruder", right: ["beste Freund", "bester Freund", "der beste Freund", "Freund"] },
        { text: "Laura kommt am Morgen in München an.", wrong: "Morgen", right: ["Abend"] },
        { text: "Lauras Mutter holt sie vom Bahnhof ab.", wrong: "Lauras Mutter", right: ["Simon"] },
        { text: "Laura und Simon telefonieren.", wrong: "telefonieren", right: ["schreiben SMS", "schreiben eine SMS", "SMS"] },
      ],
    },

    {
      type: "summary",
      title: "Kapitel 1 · Das Wichtigste",
      html: "Laura kommt am <b>Abend</b> aus <b>Wien</b> zurück. Dort hat sie ihre Cousine <b>Kati</b> besucht. Am Bahnhof holt <b>Simon</b> sie ab — er ist ihr <b>bester Freund</b>. Laura und Simon <b>schreiben SMS</b>.",
    },
    {
      type: "verbtrainer",
      id: "k1-verbs",
    },
  ],
});
