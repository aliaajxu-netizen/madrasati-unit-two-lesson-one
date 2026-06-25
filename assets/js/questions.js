/* Source-faithful activity registry for Unit Two — Lesson 1. */
(function () {
  "use strict";

  const fillItems = [
    {
      id: "u2l1-b-1",
      number: 1,
      before: "I ",
      after: " travelling, but I don’t like it anymore.",
      answer: "used to like"
    },
    {
      id: "u2l1-b-2",
      number: 2,
      before: "We ",
      after: " when we saw the police car.",
      answer: "were speeding"
    },
    {
      id: "u2l1-b-3",
      number: 3,
      before: "While my baggage was going through the X-ray machine, I ",
      after: " through the metal detector.",
      answer: "walked"
    },
    {
      id: "u2l1-b-4",
      number: 4,
      before: "We ",
      after: " security cameras, but now we have six of them.",
      answer: "didn’t use to have"
    },
    {
      id: "u2l1-b-5",
      number: 5,
      before: "I ",
      after: " my passport, so they didn’t let me get on the plane.",
      answer: "didn’t have"
    },
    {
      id: "u2l1-b-6",
      number: 6,
      before: "She ",
      after: " home from school when she heard the police siren.",
      answer: "was walking"
    },
    {
      id: "u2l1-b-7",
      number: 7,
      before: "I ",
      after: " action films on TV, but now I prefer documentaries.",
      answer: "used to watch"
    },
    {
      id: "u2l1-b-8",
      number: 8,
      before: "The security guard saw the thieves because he ",
      after: " the screen.",
      answer: "was watching"
    }
  ];

  const matchLeft = [
    { id: "a1", number: 1, text: "Security" },
    { id: "a2", number: 2, text: "Foot" },
    { id: "a3", number: 3, text: "Crime" },
    { id: "a4", number: 4, text: "Metal" },
    { id: "a5", number: 5, text: "Speed" },
    { id: "a6", number: 6, text: "Speeding" },
    { id: "a7", number: 7, text: "X-Ray" },
    { id: "a8", number: 8, text: "Finger" },
    { id: "a9", number: 9, text: "Security" },
    { id: "a10", number: 10, text: "Radar Speed" },
    { id: "a11", number: 11, text: "Conveyor" }
  ];

  const matchRight = [
    { id: "bA", letter: "A", text: "Guard" },
    { id: "bB", letter: "B", text: "Print" },
    { id: "bC", letter: "C", text: "Ticket" },
    { id: "bD", letter: "D", text: "Camera" },
    { id: "bE", letter: "E", text: "Belt" },
    { id: "bF", letter: "F", text: "Scene" },
    { id: "bG", letter: "G", text: "Machine" },
    { id: "bH", letter: "H", text: "Detector" },
    { id: "bI", letter: "I", text: "Limit" },
    { id: "bJ", letter: "J", text: "Gun" },
    { id: "bK", letter: "K", text: "Print" }
  ];

  const matchingKey = {
    a1: "bD",
    a2: "bB",
    a3: "bF",
    a4: "bH",
    a5: "bI",
    a6: "bC",
    a7: "bG",
    a8: "bK",
    a9: "bA",
    a10: "bJ",
    a11: "bE"
  };

  const activities = [
    {
      id: "activity-b-page-1",
      sourcePage: 1,
      sourceExerciseLabel: "B",
      sourceOrder: 1,
      type: "word-box-fill",
      sourceInstruction: "Complete each sentence with a word or phrase from the box.",
      wordBank: [
        "didn’t have",
        "didn’t use to have",
        "used to like",
        "used to watch",
        "walked",
        "was walking",
        "was watching",
        "were speeding"
      ],
      items: fillItems,
      components: fillItems.map((item) => ({
        id: item.id,
        kind: "fill",
        answer: item.answer,
        maxMarks: 5
      }))
    },
    {
      id: "activity-match-page-2",
      sourcePage: 2,
      sourceExerciseLabel: "",
      sourceOrder: 2,
      type: "matching",
      sourceInstruction: "Match the words in List A with the words in List B to make compound nouns.",
      left: matchLeft,
      right: matchRight,
      correctPairs: matchingKey,
      components: matchLeft.map((item, index) => ({
        id: `u2l1-match-${item.id}`,
        kind: "matching",
        leftId: item.id,
        answer: matchingKey[item.id],
        maxMarks: index < 10 ? 5.5 : 5
      }))
    }
  ];

  const totalMarks = Number(
    activities.flatMap((activity) => activity.components)
      .reduce((sum, component) => sum + component.maxMarks, 0)
      .toFixed(2)
  );

  window.SOURCE_ACTIVITIES = activities;
  window.SOURCE_METADATA = {
    platform: "منصة مدرسي",
    unit: "Unit Two",
    lesson: "Lesson 1",
    totalActivities: activities.length,
    totalComponents: activities.flatMap((activity) => activity.components).length,
    totalMarks
  };
}());
