/* Kapitel 5: Clarissa. Übungen 10–12. */
COURSE.addChapter({
  id: "k5",
  num: 5,
  title: "Clarissa",
  subtitle: "Mode, eine Modeschule und eine Ausstellung",
  read: "Lies <b>Kapitel 5</b> im Leseheft.",
  blocks: [
    {
      type: "cloze",
      id: "k5-10",
      title: "Übung 10 · Interessierst du dich für Mode?",
      html: "Ergänze die Nomen. (Satz 1 ist das Beispiel: <i>Mode-Ausstellung</i>.)",
      bank: ["Modeschule", "Kreation", "Mode-Sites", "Mode-Ausstellung"],
      text:
        "1. Ich besuche eine Mode-Ausstellung. Dort kann ich modische Kleider ansehen.<br>" +
        "2. Ich gehe im nächsten Jahr auf eine ___. Da kann ich alles über Mode lernen.<br>" +
        "3. Im Internet finde ich viele Infos über Mode. Ich sehe mir gerne ___ an.<br>" +
        "4. Ich habe dieses Kleid selbst gemacht. Das ist meine ___.",
      answers: [["Modeschule"], ["Mode-Sites"], ["Kreation"]],
    },

    {
      type: "multi",
      id: "k5-11",
      title: "Übung 11 · Clarissa",
      question: "Was ist richtig? Wähle alle richtigen Antworten. <br><b>Clarissa …</b>",
      options: [
        "findet Mode interessant.",
        "geht ab Herbst auf eine Modeschule.",
        "ist 17 Jahre alt.",
        "kennt sich gut mit Computern aus.",
        "braucht Simons Hilfe.",
        "ist eine Freundin von Laura.",
        "ist Gast im Hotel Sommer.",
      ],
      answers: [0, 1, 4, 6],
      explain: "Clarissa findet Mode interessant, geht ab Herbst auf eine Modeschule, braucht Simons Hilfe und ist Gast im Hotel.",
    },

    {
      type: "match",
      id: "k5-12",
      title: "Übung 12 · Die Ausstellung",
      html: "Was passt zusammen? Verbinde.",
      pairs: [
        { l: "Clarissa geht ab September", r: "auf die Modeschule „MODE-Kreation“." },
        { l: "Jedes Jahr gibt es nur", r: "30 neue Schüler." },
        { l: "Die neuen Schüler zeigen ihre Kreationen", r: "in einer Ausstellung." },
        { l: "Clarissa möchte sehr gern", r: "einen Preis gewinnen." },
        { l: "Die Ausstellung ist", r: "heute und morgen." },
        { l: "Man kann mit dem Bus", r: "vom Hotel zur Ausstellung fahren." },
      ],
    },

    {
      type: "summary",
      title: "Kapitel 5 · Das Wichtigste",
      html: "<b>Clarissa</b> ist Gast im Hotel und findet <b>Mode</b> interessant. Ab Herbst geht sie auf die Modeschule „MODE-Kreation“. Dort ist eine <b>Ausstellung</b> — heute und morgen. Clarissa braucht <b>Simons Hilfe</b>.",
    },
    {
      type: "verbtrainer",
      id: "k5-verbs",
    },
  ],
});
