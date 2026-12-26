/* Kapitel 11: Die E-Mail. Übungen 25–27. */
COURSE.addChapter({
  id: "k11",
  num: 11,
  title: "Die E-Mail",
  subtitle: "Das Ende der Geschichte",
  read: "Lies <b>Kapitel 11</b> im Leseheft.",
  blocks: [
    {
      type: "open",
      id: "k11-25",
      title: "Übung 25 · Wie geht es weiter?",
      question:
        "Was denkst du? Schreib deine Vermutung.<br>" +
        "1. Polizist Moser geht mit Laura zur Modeausstellung.<br>" +
        "2. Clarissa muss Kati Rock und Tasche zurück geben.<br>" +
        "3. Laura hat nicht genau geschaut: Es sind gar nicht Katis Sachen.<br>" +
        "4. Clarissa darf nicht mehr auf die Modeschule.",
      rows: 4,
      model: "Individuelle Lösung. Schreib, was du glaubst — und lies dann Kapitel 11, ob du Recht hast.",
    },

    {
      type: "choose",
      id: "k11-26",
      title: "Übung 26 · In der Ausstellung",
      html: "Was passt? Wähle das richtige Wort. (Im Heft: streiche das falsche durch.)",
      rows: [
        { text: "1. Polizist Moser geht mit ___ zur Ausstellung.", options: ["Onkel Sven", "Laura"], answer: 1 },
        { text: "2. Er sagt: Rock und Tasche sind nicht von ___.", options: ["Clarissa", "Kati"], answer: 0 },
        { text: "3. Dann zeigt er allen Katis ___.", options: ["Foto", "Rock"], answer: 0 },
        { text: "4. Clarissa ___ an der Modeschule bleiben.", options: ["darf", "darf nicht"], answer: 1 },
        { text: "5. Moritz wohnt jetzt in ___.", options: ["Paris", "London"], answer: 1 },
        { text: "6. Laura möchte Moritz ___ mit englischen Balladen schenken.", options: ["ein Buch", "eine CD"], answer: 0 },
      ],
    },

    {
      type: "open",
      id: "k11-27",
      title: "Übung 27 · Spielt die Szene",
      question:
        "Polizist Moser kommt mit Laura in die Modeschule und spricht mit Clarissa und einem Lehrer. " +
        "Bildet Gruppen zu viert, verteilt die Rollen (<i>Polizist Moser · Laura · ein Lehrer · Clarissa</i>) und bereitet das Gespräch vor. " +
        "Schreib hier Notizen für deine Rolle.",
      rows: 6,
      model: "Individuelle Lösung — ein kurzes Gespräch: Moser zeigt das Foto mit Datum, Laura erklärt, der Lehrer fragt nach, Clarissa muss die Wahrheit sagen.",
    },

    {
      type: "summary",
      title: "Kapitel 11 · Das Wichtigste",
      html: "Mit dem <b>Foto</b> (und dem Datum) ist alles klar: Rock und Tasche sind von <b>Kati</b>, nicht von Clarissa. Clarissa <b>darf nicht</b> an der Modeschule bleiben. Moritz wohnt jetzt in <b>London</b>, und Laura schenkt ihm ein <b>Buch</b> mit englischen Balladen. Geheimnis gelöst! 🔍",
    },
    {
      type: "verbtrainer",
      id: "k11-verbs",
    },
  ],
});
