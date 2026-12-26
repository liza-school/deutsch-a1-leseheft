/* Kapitel 4: Die Goldmünzen. Übungen 8–9. */
COURSE.addChapter({
  id: "k4",
  num: 4,
  title: "Die Goldmünzen",
  subtitle: "Zwei Münzen in Opa Breuers Jacke",
  read: "Lies <b>Kapitel 4</b> im Leseheft.",
  blocks: [
    {
      type: "order",
      id: "k4-8",
      title: "Übung 8 · Die Münzen",
      question: "Wann passiert das? Bring die Sätze in die richtige Reihenfolge. (Die ersten Buchstaben ergeben ein Lösungswort.)",
      items: [
        "Laura und Simon gehen zur Reinigung.",
        "Sie finden zwei Münzen in Opa Breuers Jacke.",
        "Sie bringen die Jacke zur Reinigung.",
        "Sie kaufen am Kiosk eine Zeitung für Onkel Sven.",
        "Sie lesen von dem Chaos mit den Münzen im Museum.",
        "Sie diskutieren: Ist Opa Breuer ein Dieb?",
        "Sie gehen zurück ins Hotel, sie wollen Onkel Sven alles erzählen.",
      ],
      explain: "Lösungswort: ZEITUNG.",
    },

    {
      type: "open",
      id: "k4-9",
      title: "Übung 9 · Ist Opa Breuer der Münzen-Dieb?",
      question: "Was denkst du? Ist Opa Breuer der Dieb? Schreib deine Meinung (2–3 Sätze). Nutze: <i>Ich glaube … · Das stimmt nicht … · Er braucht Geld für … · Er ist zu alt …</i>",
      rows: 5,
      model:
        "Individuelle Lösung. Zum Beispiel:<br>" +
        "• „Ich glaube, Opa Breuer ist der Dieb. Er braucht viel Geld für Moritz. Moritz will an der Royal Academy studieren.“<br>" +
        "• „Das glaube ich nicht. Er ist alt und nett, und es sind nur zwei Münzen — im Museum fehlen 120.“",
    },

    {
      type: "cloze",
      id: "k4-redewendungen",
      title: "Extra · So sprechen Laura und Simon",
      html: "Ergänze die Sätze. Hilfe findest du unter „Übersetzung“.",
      bank: ["spinne", "Wort", "wirklich", "egal", "doch", "spinnst"],
      text:
        "<b>Laura:</b> Das ist doch ___!<br>" +
        "<b>Laura:</b> Simon, ___ du?<br>" +
        "<b>Laura:</b> Das sieht man ___.<br>" +
        "<b>Laura:</b> Simon, du spinnst ___!<br>" +
        "<b>Simon:</b> Vielleicht ___ ich, vielleicht auch nicht.<br>" +
        "<b>Laura:</b> Kein ___! Zu niemandem!",
      answers: [["egal"], ["spinnst"], ["doch"], ["wirklich"], ["spinne"], ["Wort"]],
      explain: "ich spinne · du spinnst",
    },

    {
      type: "fold",
      title: "Übersetzung",
      html:
        "<ol>" +
        "<li>Та яка різниця!</li>" +
        "<li>Сімоне, ти що, здурів?</li>" +
        "<li>Та це ж видно.</li>" +
        "<li>Сімоне, ти й справді здурів!</li>" +
        "<li>Може, я й здурів, а може, й ні.</li>" +
        "<li>Нікому ані слова!</li>" +
        "</ol>",
    },

    {
      type: "summary",
      title: "Kapitel 4 · Das Wichtigste",
      html: "Laura und Simon finden zwei <b>Goldmünzen</b> in Opa Breuers Jacke. In der <b>Zeitung</b> lesen sie: Im <b>Museum</b> fehlen 120 Münzen. Sie fragen sich: Ist Opa Breuer ein <b>Dieb</b>?",
    },
    {
      type: "verbtrainer",
      id: "k4-verbs",
    },
  ],
});
