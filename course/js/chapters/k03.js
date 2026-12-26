/* Kapitel 3: Freitagmorgen im Hotel. Übungen 5–7. */
COURSE.addChapter({
  id: "k3",
  num: 3,
  title: "Freitagmorgen im Hotel",
  subtitle: "Opa Breuer, Moritz und die Jacke",
  read: "Lies <b>Kapitel 3</b> im Leseheft.",
  blocks: [
    {
      type: "cloze",
      id: "k3-5",
      title: "Übung 5 · Was gibt es in einem Hotel?",
      html: "Ergänze die Sätze mit den Wörtern.",
      bank: ["Rezeption", "Schlüssel", "Zimmer", "frühstücken", "Restaurant", "Bar"],
      text:
        "1. Zuerst geht man zur ___.<br>" +
        "2. Dort bekommt man den ___ für sein ___.<br>" +
        "3. Am Morgen kann man ___.<br>" +
        "4. Zu Mittag isst man im ___.<br>" +
        "5. Am Abend kann man einen Cocktail in der ___ trinken.",
      answers: [["Rezeption"], ["Schlüssel"], ["Zimmer"], ["frühstücken"], ["Restaurant"], ["Bar"]],
    },

    {
      type: "match",
      id: "k3-6",
      title: "Übung 6 · Opa Breuer und Moritz",
      html: "Was passt zusammen? Verbinde.",
      pairs: [
        { l: "Opa Breuer ist mit", r: "seinem Enkel im Hotel." },
        { l: "Die beiden gehen jeden Tag", r: "zusammen spazieren." },
        { l: "Moritz übt jeden Tag", r: "in der Bar Gitarre." },
        { l: "Moritz möchte an der", r: "Royal Academy of Music in London studieren." },
        { l: "Moritz und sein Opa", r: "haben nicht viel Geld." },
      ],
    },

    {
      type: "quiz",
      id: "k3-7",
      title: "Übung 7 · Zur Reinigung bitte!",
      question: "Welcher Text ist richtig? Kreuze an.",
      options: [
        "Opa Breuer kommt zur Rezeption. Simon soll seine Jacke abholen und zur Reinigung bringen. Der Junge geht mit Laura zu Opa Breuers Zimmer. Dann bringen sie die Jacke zur Reinigung. Laura will den Bus nehmen, Simon zu Fuß gehen.",
        "Opa Breuer ruft bei der Rezeption an. Simon muss jetzt arbeiten. Er soll Opa Breuers Jacke zur Reinigung bringen. Laura und Simon gehen zu seinem Zimmer. Laura findet Opa Breuer und Moritz komisch, aber Simon findet sie nett.",
        "Opa Breuer ruft bei der Rezeption an. Simon soll seine Jacke abholen und zur Reinigung bringen. Laura kommt mit zu Opa Breuers Zimmer. Sie möchte ihn kennen lernen. Laura findet Opa Breuer und Moritz nett. Simon findet Moritz und Opa Breuer komisch. Dann gehen Simon und Laura zur Reinigung.",
      ],
      answer: 2,
      explain: "Opa Breuer ruft an, Laura findet die beiden nett, Simon findet sie komisch.",
      wrong: "Lies die Texte genau — wer ruft an, und wer findet wen nett?",
    },

    {
      type: "summary",
      title: "Kapitel 3 · Das Wichtigste",
      html: "Opa Breuer wohnt mit seinem Enkel <b>Moritz</b> im Hotel. Opa ruft an der Rezeption an: Simon soll die <b>Jacke</b> zur <b>Reinigung</b> bringen. Laura kommt mit und findet die beiden <b>nett</b>, Simon findet sie <b>komisch</b>.",
    },
    {
      type: "verbtrainer",
      id: "k3-verbs",
    },
  ],
});
