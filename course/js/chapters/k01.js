/* Kapitel 1: Laura kommt. Вправи 1–2 з Leseheft. */
COURSE.addChapter({
  id: "k1",
  num: 1,
  title: "Laura kommt",
  subtitle: "Лаура повертається з Відня",
  read: "Спершу прочитай <b>Kapitel 1</b> у своєму Leseheft, тоді розгадуй тут.",
  blocks: [
    {
      type: "wortigel",
      id: "k1-woerter",
      title: "Übung 1 · Im Hotel",
      center: "Hotel",
      given: ["Zimmer"],
      html: "Що є в готелі? Впиши німецькі слова по темі «Hotel». Enter — перевірити гілку. Застрягла — тисни 💡 (спершу переклад, тоді перші літери).",
      targets: [
        { word: "Rezeption", uk: "ресепшн", icon: "🛎" },
        { word: "Frühstück", uk: "сніданок", icon: "🍳" },
        { word: "Schlüssel", uk: "ключ", icon: "🗝" },
        { word: "Restaurant", uk: "ресторан", icon: "🍽" },
        { word: "Bett", uk: "ліжко", icon: "🛏" },
        { word: "Bar", uk: "бар", icon: "🍸" },
      ],
    },

    {
      type: "text",
      html:
        "<h3>Übung 2 · Laura kommt zurück</h3>" +
        "<p>У кожному реченні одне слово <b>неправильне</b>. Впиши правильне слово.</p>",
    },

    { type: "input", id: "k1-2-1", title: "Satz 1",
      question: "Laura kommt zurück aus <b>München</b>.<br><i>Виправ виділене слово:</i>",
      accept: ["Wien"], hint: "Куди Лаура їздила до двоюрідної сестри?" },

    { type: "input", id: "k1-2-2", title: "Satz 2",
      question: "Sie hat ihre Cousine <b>Clarissa</b> besucht.<br><i>Виправ виділене слово:</i>",
      accept: ["Kati"], hint: "Як звати двоюрідну сестру Лаури?" },

    { type: "input", id: "k1-2-3", title: "Satz 3",
      question: "Simon ist der <b>Bruder</b>.<br><i>Виправ виділене слово (ким Сімон є для Лаури?):</i>",
      accept: ["beste Freund", "bester Freund", "der beste Freund", "Freund"],
      hint: "Не брат, а… найкращий хто?" },

    { type: "input", id: "k1-2-4", title: "Satz 4",
      question: "Laura kommt am <b>Morgen</b> in München an.<br><i>Виправ виділене слово:</i>",
      accept: ["Abend"], hint: "Протилежність до «ранку»." },

    { type: "input", id: "k1-2-5", title: "Satz 5",
      question: "<b>Lauras Mutter</b> holt sie vom Bahnhof ab.<br><i>Виправ виділене (хто зустрічає її на вокзалі?):</i>",
      accept: ["Simon"], hint: "Найкращий друг Лаури." },

    { type: "input", id: "k1-2-6", title: "Satz 6",
      question: "Laura und Simon <b>telefonieren</b>.<br><i>Виправ виділене (що вони роблять замість дзвінків?):</i>",
      accept: ["schreiben SMS", "SMS schreiben", "schreiben eine SMS", "schreiben"],
      hint: "Вони пишуть одне одному… (SMS)." },

    {
      type: "summary",
      title: "Kapitel 1 — головне",
      html: "Лаура повертається ввечері з <b>Відня</b> від двоюрідної сестри <b>Каті</b>. На вокзалі її зустрічає <b>Сімон</b> — її найкращий друг. Вони пишуть одне одному SMS.",
    },
  ],
});
