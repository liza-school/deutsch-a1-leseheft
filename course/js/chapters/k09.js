/* Kapitel 9: Kati. Übungen 20–22. */
COURSE.addChapter({
  id: "k9",
  num: 9,
  title: "Kati",
  subtitle: "Lauras Plan gegen Clarissa",
  read: "Lies <b>Kapitel 9</b> im Leseheft.",
  blocks: [
    {
      type: "open",
      id: "k9-20",
      title: "Übung 20 · „Das glaubst du nie, Kati …!“",
      question:
        "Laura ruft Kati an und erzählt von der Ausstellung. Schreib den Dialog weiter. " +
        "Nutze: <i>mit Simon da · Modeschule in München · Ausstellung der Schüler · Tasche und Rock von dir · Clarissa sagt … · ein Foto schicken</i>",
      rows: 8,
      placeholder: "Laura: …\nKati: …",
      model:
        "Individuelle Lösung. Zum Beispiel:<br>" +
        "Laura: Hallo Kati, hier ist Laura.<br>" +
        "Kati: Hallo Laura, wie geht's?<br>" +
        "Laura: Kennst du „MODE-Kreation“?<br>" +
        "Kati: Klar, das ist eine Modeschule in München.<br>" +
        "Laura: Ich bin gerade mit Simon da. Wir sehen uns die Ausstellung der Schüler an.<br>" +
        "Laura: Hier gibt es eine Tasche und einen Rock von dir. Clarissa sagt, sie hat die Sachen gemacht. Aber ich glaube das nicht.<br>" +
        "Kati: Das kann ich nicht glauben.<br>" +
        "Laura: Ich schicke dir ein Foto … <br>" +
        "Kati: Oh. Ja, die sind wirklich von mir.",
    },

    {
      type: "truefalse",
      id: "k9-21",
      title: "Übung 21 · Warum hat Clarissa Katis Sachen?",
      html: "Ist das richtig oder falsch?",
      rows: [
        { text: "In Katis Schule war eine Modewoche.", answer: true },
        { text: "Kati zeigt dort ihren Rock und ihre Bluse.", answer: false },
        { text: "Tina findet Katis Sachen nicht gut.", answer: false },
        { text: "Tina heißt eigentlich Clarissa.", answer: true },
        { text: "Sie sagt: Ich zeige deine Sachen meinen Freunden.", answer: false },
        { text: "Kati möchte ihr Fotos geben.", answer: true },
        { text: "Tina sagt: Man muss die richtigen Sachen zeigen.", answer: true },
      ],
    },

    {
      type: "anagram",
      id: "k9-22",
      title: "Übung 22 · Lauras Plan",
      html: "Laura telefoniert mit Kati. Wie heißen die Wörter? Ordne die Buchstaben.",
      items: [
        { scramble: "leSeif", answer: "Selfie", sentence: "Du hast doch ein ___ gemacht, oder?" },
        { scramble: "umatD", answer: "Datum", sentence: "Da ist sicher auch das ___ drauf." },
        { scramble: "ooFt", answer: "Foto", sentence: "Schick mir das ___." },
        { scramble: "Pizilots", answer: "Polizist", sentence: "Ich zeige es ___ Moser und den Lehrern." },
        { scramble: "cheTsa", answer: "Tasche", sentence: "Dann wissen alle: Rock und ___ sind von dir." },
        { scramble: "Peblrmoe", answer: "Probleme", sentence: "Und Clarissa bekommt sicher ___." },
      ],
    },

    {
      type: "summary",
      title: "Kapitel 9 · Das Wichtigste",
      html: "Clarissa (eigentlich „Tina“) zeigt in der Ausstellung <b>Katis</b> Rock und Tasche als ihre eigenen. Laura hat einen <b>Plan</b>: Sie schickt ein <b>Selfie</b> mit dem <b>Datum</b> als Beweis an <b>Polizist Moser</b>.",
    },
    {
      type: "verbtrainer",
      id: "k9-verbs",
    },
  ],
});
