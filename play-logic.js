// Pure functions for the "놀이터" page (no page elements here, so they can be tested).
// (Works in the browser, and in Node.js for tests.)

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PlayLogic = factory();
})(this, function () {

  const LETTER_POSITION = { E: 0, I: 0, S: 1, N: 1, T: 2, F: 2, J: 3, P: 3 };

  // Quiz: count how many answered letters match each member's MBTI letters.
  // answers = array of letters, for example ["E", "N", "T", "P", ...]
  // Returns the members sorted from the closest to the farthest.
  function scoreQuiz(members, answers) {
    const scored = members.map(function (m, index) {
      let score = 0;
      answers.forEach(function (letter) {
        if (m.mbti.charAt(LETTER_POSITION[letter]) === letter) score += 1;
      });
      return { member: m, score: score, order: index };
    });
    scored.sort(function (a, b) {
      return b.score - a.score || a.order - b.order; // same score: the first member in the list
    });
    return scored;
  }

  // Card draw: 70% of the time pick a card you do not have yet (if there is one).
  // random is a function that gives a number from 0 to 1 (Math.random).
  function pickCard(cards, owned, random) {
    const missing = cards.filter(function (c) { return !owned.includes(c.id); });
    const pool = missing.length > 0 && random() < 0.7 ? missing : cards;
    return pool[Math.min(Math.floor(random() * pool.length), pool.length - 1)];
  }

  // Pair key: the two member keys in the fixed order of the list
  function pairKey(order, a, b) {
    return order.indexOf(a) < order.indexOf(b) ? a + "-" + b : b + "-" + a;
  }

  // Dictionary search: the word or the text contains the search text,
  // and the category matches (an empty category means all)
  function filterWords(words, search, category) {
    const q = (search || "").trim().toLowerCase();
    return words.filter(function (w) {
      const okCat = !category || w.cat === category;
      const okText = !q || (w.term + " " + w.text).toLowerCase().indexOf(q) !== -1;
      return okCat && okText;
    });
  }

  return { scoreQuiz: scoreQuiz, pickCard: pickCard, pairKey: pairKey, filterWords: filterWords };
});
