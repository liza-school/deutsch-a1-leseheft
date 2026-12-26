/* Kapitel 10: Opa Breuer und der Safe. Übungen 23–24. */
COURSE.addChapter({
  id: "k10",
  num: 10,
  title: "Opa Breuer und der Safe",
  subtitle: "Polizist Moser fragt nach",
  read: "Lies <b>Kapitel 10</b> im Leseheft.",
  blocks: [
    {
      type: "choose",
      id: "k10-23",
      title: "Übung 23 · Polizei!",
      html: "Polizist Moser fragt Moritz. Was antwortet Moritz, a oder b?",
      rows: [
        { text: "1. Was wollen Sie mit den Münzen machen?", options: ["Ich will sie dem Museum zurück geben.", "Ich will sie verkaufen."], answer: 1 },
        { text: "2. Warum brauchen Sie so viel Geld?", options: ["Ich will eine neue Gitarre kaufen.", "Ich will in London Musik studieren."], answer: 1 },
        { text: "3. Woher hat Ihr Opa die Münzen?", options: ["Er hat sie von seinem Vater. Es gibt auch ein Zertifikat.", "Ich glaube, er hat sie im Park gefunden."], answer: 0 },
      ],
    },

    {
      type: "whosaid",
      id: "k10-24",
      title: "Übung 24 · Die Münzen im Safe",
      html: "Welcher Satz passt zu wem?",
      people: ["Laura", "Moritz", "Onkel Sven"],
      rows: [
        { text: "Mein Opa hat die Münzen an die Rezeption gebracht.", who: "Moritz" },
        { text: "Die Münzen sind jetzt im Safe. Aber Opa Breuer hat sie nicht gebracht.", who: "Onkel Sven" },
        { text: "Laura und Simon haben die Münzen in Opa Breuers Jacke gefunden.", who: "Onkel Sven" },
        { text: "Opa ist alt und vergisst viel.", who: "Moritz" },
        { text: "Moritz ist kein Dieb.", who: "Laura" },
      ],
    },

    {
      type: "summary",
      title: "Kapitel 10 · Das Wichtigste",
      html: "Die Münzen sind echt und gehören Opa Breuer — er hat sie von seinem <b>Vater</b>, es gibt ein <b>Zertifikat</b>. Moritz will sie <b>verkaufen</b>, um in London Musik zu studieren. Moritz ist <b>kein Dieb</b>.",
    },
    {
      type: "verbtrainer",
      id: "k10-verbs",
    },
  ],
});
