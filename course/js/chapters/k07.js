/* Kapitel 7: Zweimal 25000 Euro. Übungen 15–17. */
COURSE.addChapter({
  id: "k7",
  num: 7,
  title: "Zweimal 25 000 Euro",
  subtitle: "Wie viel sind die Münzen wert?",
  read: "Lies <b>Kapitel 7</b> im Leseheft.",
  blocks: [
    {
      type: "open",
      id: "k7-15",
      title: "Übung 15 · Die Münzen",
      question:
        "Lies im Leseheft bis Seite 17, Zeile 14. Was denkst du: Findet Simon die Münzen im Internet? " +
        "Welche Vermutung passt? Schreib deine Meinung.<br>" +
        "1. Die Münzen sehen aus wie die Münzen aus dem Museum.<br>" +
        "2. Die Münzen sind sehr teuer. Opa Breuer hat sie vielleicht gestohlen.<br>" +
        "3. Simon findet die Münzen nicht im Internet.<br>" +
        "4. Die Münzen sind gar nicht aus richtigem Gold und kosten nicht viel.",
      rows: 4,
      model:
        "Individuelle Lösung. Beim Lesen zeigt sich: Vermutung <b>2</b> passt am besten — die Münzen sind sehr <b>teuer</b> (25 000 € pro Stück). " +
        "Aber: Opa Breuer hat sie <b>nicht</b> gestohlen.",
    },

    {
      type: "cloze",
      id: "k7-16",
      title: "Übung 16 · Sind das die Münzen aus dem Museum?",
      html: "Ergänze die Wörter.",
      bank: ["Onkel", "suchen", "Museum", "fotografieren", "Internet", "teuer", "Geld"],
      text:
        "Simon hat die Münzen noch nicht seinem ___ gegeben. " +
        "Er will sie zuerst im Internet ___. " +
        "Er denkt: Vielleicht sind das die Münzen aus dem ___. " +
        "Aber Laura hat eine Idee: Sie ___ die Münzen und geben sie dann Onkel Sven. " +
        "Der legt sie in den Safe. Laura und Simon finden die Münzen im ___: " +
        "Sie sind sehr alt und ___. Sie kosten 25 000 Euro pro Stück. " +
        "Das ist genug ___ für die Royal Academy of Music in London.",
      answers: [["Onkel"], ["suchen"], ["Museum"], ["fotografieren"], ["Internet"], ["teuer"], ["Geld"]],
    },

    {
      type: "whosaid",
      id: "k7-17",
      title: "Übung 17 · Woher kommen die Münzen?",
      html: "Welcher Satz passt zu wem?",
      people: ["Laura", "Simon", "Onkel Sven"],
      rows: [
        { text: "Sie kommen vielleicht aus dem Museum.", who: "Simon" },
        { text: "Ich rufe Polizist Moser an. Der soll die Münzen ansehen.", who: "Onkel Sven" },
        { text: "Aber es sind nur zwei Münzen. Im Museum fehlen 120!", who: "Laura" },
        { text: "Vielleicht hat Moritz 118 Münzen in seiner Gitarrentasche.", who: "Simon" },
      ],
    },

    {
      type: "summary",
      title: "Kapitel 7 · Das Wichtigste",
      html: "Die zwei Münzen sind sehr <b>teuer</b>: 25 000 Euro pro Stück. Onkel Sven legt sie in den <b>Safe</b> und will <b>Polizist Moser</b> anrufen. Aber im Museum fehlen 120 Münzen — hier sind nur zwei.",
    },
    {
      type: "verbtrainer",
      id: "k7-verbs",
    },
  ],
});
