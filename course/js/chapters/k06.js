/* Kapitel 6: Moritz spielt Gitarre. Übungen 13–14. */
COURSE.addChapter({
  id: "k6",
  num: 6,
  title: "Moritz spielt Gitarre",
  subtitle: "Hobbys, Pläne und Musik",
  read: "Lies <b>Kapitel 6</b> im Leseheft.",
  blocks: [
    {
      type: "text",
      html:
        "<h3>Übung 13 · Hobbys und Pläne</h3>" +
        "<p>Ergänze die Verben in der richtigen Form. Verben: " +
        "<b>spielen · hassen · gehen · spazieren gehen · wohnen · haben</b></p>",
    },
    { type: "input", id: "k6-13-1", title: "Satz 1",
      question: "Moritz möchte in London auf die Royal Academy of Music ___.", accept: ["gehen"], hint: "nach möchte: Infinitiv." },
    { type: "input", id: "k6-13-2", title: "Satz 2",
      question: "Das ist teuer und er ___ wenig Geld.", accept: ["hat"], hint: "haben → er …" },
    { type: "input", id: "k6-13-3", title: "Satz 3",
      question: "Er kann in London bei seiner Tante ___.", accept: ["wohnen"], hint: "nach kann: Infinitiv." },
    { type: "input", id: "k6-13-4", title: "Satz 4",
      question: "Laura findet die Schule o.k., aber sie ___ Mathematik.", accept: ["hasst"], hint: "hassen → sie …" },
    { type: "input", id: "k6-13-5", title: "Satz 5",
      question: "Lauras Hobbys sind Klettern und Fußball ___.", accept: ["spielen"], hint: "Fußball …" },
    { type: "input", id: "k6-13-6", title: "Satz 6",
      question: "Moritz ___ jeden Tag zwei Mal mit seinem Opa spazieren.", accept: ["geht"], hint: "spazieren gehen → er …" },

    {
      type: "choose",
      id: "k6-14",
      title: "Übung 14 · Musik ist mir wichtig!",
      html: "Was ist richtig, a oder b?",
      rows: [
        { text: "1. Moritz kann in London wohnen bei …", options: ["seiner Tante und seinem Onkel", "Freunden"], answer: 0 },
        { text: "2. Laura hört gern …", options: ["Klaviermusik", "Gitarrenmusik"], answer: 1 },
        { text: "3. Laura hört gern …", options: ["Rap-Songs", "englische Balladen"], answer: 1 },
        { text: "4. Moritz und Laura wollen vielleicht zusammen …", options: ["ausgehen", "Musik machen"], answer: 1 },
      ],
    },

    {
      type: "summary",
      title: "Kapitel 6 · Das Wichtigste",
      html: "Moritz möchte in London <b>Musik studieren</b> und kann bei seiner Tante wohnen — aber er hat wenig Geld. Laura hört gern <b>Gitarrenmusik</b> und <b>englische Balladen</b>. Vielleicht machen Moritz und Laura zusammen <b>Musik</b>.",
    },
    {
      type: "verbtrainer",
      id: "k6-verbs",
    },
  ],
});
