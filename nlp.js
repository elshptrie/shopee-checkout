// NLP MODULE - GRACE MAKAPIA
// Team 2 - Shopee Checkout Study
// Source: Team2_Shopee_NLP_Final_Combined_EN.xlsx

(() => {
  "use strict";

  // Positive lexicon
  const positiveWords = new Set([
    "butuh", "perlu", "ingin", "pengen", "mau",
    "suka", "lucu", "murah", "diskon", "voucher",
    "gratis", "cocok", "sesuai", "terjangkau",
    "bermanfaat", "membantu", "urgent", "tren",
    "baik", "bagus", "mudah", "jangkau", "flash",
    "sale", "beneficial", "keperluan", "gampang",
    "disuka", "need", "bantu"
  ]);

  // Negative and negation lexicon
  const negativeLexicon = new Set([
    "mahal", "kemahalan", "lama", "kurang",
    "dompet", "uang", "ekonomi", "keluar",
    "tahan", "tidak", "belum", "takda", "gada",
    "tak", "tdk", "enggak", "nggak", "gak",
    "bukan", "jelek", "tidak_sesuai"
  ]);

  // Shared stopword list
  const stopwords = new Set([
    "ada", "aja", "aku", "atau", "bisa",
    "cukup", "dan", "dapat", "dari", "dengan",
    "dgn", "di", "hanya", "ini", "itu", "jadi",
    "jauh", "jika", "juga", "kalau", "kami",
    "karena", "karna", "ke", "kita", "lagi",
    "lebih", "mana", "masih", "nya", "pada",
    "pun", "saat", "saja", "sangat", "saya",
    "sekadar", "sudah", "tersebut", "udah",
    "untuk", "utk", "yang", "yg", "a", "alasan",
    "an", "and", "as", "bcs", "be", "because",
    "but", "do", "for", "i", "if", "is", "kalo",
    "klo", "my", "of", "or", "so", "that", "the",
    "their", "there", "they", "this", "to",
    "we", "when"
  ]);

  const protectedWords = new Set([
    "belum", "blom", "bukan", "enggak", "gada",
    "gak", "ingin", "mau", "nggak", "pengen",
    "suka", "tak", "takda", "tapi", "tdk",
    "tetapi", "tidak"
  ]);

  const negationWords = new Set([
    "tidak", "belum", "bukan", "tak", "takda",
    "gada", "gak", "nggak", "enggak", "tdk",
    "blom", "ngga", "engga"
  ]);

  const directNegative = new Set([
    "mahal", "kemahalan", "lama", "kurang", "jelek"
  ]);

  // Lightweight stemming and normalization
  const stemmingMap = {
    membeli: "beli",
    dibutuhkan: "butuh",
    membutuhkan: "butuh",
    butuhkan: "butuh",
    kebutuhan: "butuh",
    dibutuhin: "butuh",
    butuhnya: "butuh",
    diperlukan: "perlu",
    memerlukan: "perlu",
    kemahalan: "mahal",
    mahalnya: "mahal",
    ongkirnya: "ongkir",
    harganya: "harga",
    diskonnya: "diskon",
    mengikuti: "ikut",
    trend: "tren",
    terjangkau: "jangkau",
    pelayanan: "layan",
    ulasan: "ulas",
    kepengen: "pengen",
    menahan: "tahan",
    pengeluaran: "keluar",
    membantu: "bantu",
    need: "butuh"
  };

  // Five stages of NLP preprocessing
  function preprocess(text) {

    // Case folding, punctuation removal, tokenization
    const tokens = text.toLowerCase()
      .replace(/[^\p{L}\s]/gu, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    // Stopword removal and normalization
    return tokens
      .filter(word =>
        protectedWords.has(word) ||
        negationWords.has(word) ||
        !stopwords.has(word)
      )
      .map(word =>
        Object.hasOwn(stemmingMap, word)
          ? stemmingMap[word]
          : word
      );
  }

  const distinct = words => [...new Set(words)];
  const has = (text, pattern) => pattern.test(text);

  // New factor detection
  function detectNewFactors(text) {

    const factors = [];

    const t = text.toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ");

    if (has(t, /\b(uang|duit|budget|dompet|ekonomi|economy|pengeluaran)\b/)) {
      factors.push("Financial condition / Personal budget");
    }

    if (has(t, /\b(tren|trend|viral)\b/)) {
      factors.push("Trend / Social influence");
    }

    if (has(t, /\b(pelayanan|layanan)\b|\b(?:respons|respon)\s+(?:penjual|seller)\b/)) {
      factors.push("Seller service");
    }

    if (has(t, /\b(lucu|suka|disuka|disukai)\b|\b(?:pengen|ingin)\s+punya\b/)) {
      factors.push("Personal preference / Product appearance");
    }

    if (has(t, /\bpenasaran\b/)) {
      factors.push("Curiosity");
    }

    if (has(t, /\b(?:gampang|mudah)\s+diakses\b/)) {
      factors.push("Online shopping convenience");
    }

    if (has(t, /\b(?:harga|barang)\b.*\blebih baik\b/)) {
      factors.push("Comparison with alternatives");
    }

    if (has(t, /\blama\s+(?:sampai|pengiriman|dikirim|nyampe)\b|\bpengiriman(?:nya)?\s+lama\b/)) {
      factors.push("Long delivery time");
    }

    if (has(t, /\btoko\s+lain\b/)) {
      factors.push("Comparison with other stores");
    }

    return factors;
  }

  // Lexicon-based sentiment analysis
  function analyzeSentiment(text) {

    const raw = text.toLowerCase();
    const processed = preprocess(text);

    const positive = processed.filter(word =>
      positiveWords.has(word)
    );

    const negative = processed.filter(word =>
      negativeLexicon.has(word) ||
      negationWords.has(word)
    );

    const posSignals = [];
    const negSignals = [];

    const clauses = raw.split(
      /[.!?;:/,\n]+|\b(?:tapi|tetapi|namun|sedangkan|tp|tpi)\b/
    );

    const modifiers = new Set([
      "terlalu", "seberapa", "begitu",
      "akan", "sungguh", "benar"
    ]);

    const contextualPositive = new Set([
      ...positiveWords,
      "sebutuh", "tertarik", "minat",
      "disukai", "inginkan"
    ]);

    const refusal = new Set([
      "beli", "checkout", "membelinya"
    ]);

    for (const clause of clauses) {

      const words = preprocess(clause);

      for (let i = 0; i < words.length; i++) {

        const word = words[i];

        // Negation handling
        if (negationWords.has(word)) {

          let j = i + 1;

          while (modifiers.has(words[j])) j++;

          const next = words[j];

          if (
            contextualPositive.has(next) ||
            refusal.has(next)
          ) {
            negSignals.push(
              words.slice(i, j + 1).join(" ")
            );

            i = j;
            continue;
          }

          if (directNegative.has(next)) {

            posSignals.push(
              words.slice(i, j + 1).join(" ")
            );

            i = j;
            continue;
          }

          continue;
        }

        if (
          word === "kurang" &&
          contextualPositive.has(words[i + 1])
        ) {
          negSignals.push(
            "kurang " + words[i + 1]
          );

          i++;
          continue;
        }

        if (positiveWords.has(word)) {
          posSignals.push(word);
        }

        if (directNegative.has(word)) {
          negSignals.push(word);
        }
      }

      // Contextual financial constraints
      const c = clause
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .replace(/\s+/g, " ");

      const money =
        /\b(uang|duit|budget|dompet)\b/;

      const lack =
        /\b(?:takda|gada|tidak ada|tidak punya|nggak punya|gak punya|kurang|habis)\b/;

      if (
        (money.test(c) && lack.test(c)) ||
        /\bkeadaan dompet\b/.test(c)
      ) {
        negSignals.push("financial constraint");
      }

      if (
        /\b(?:menahan|tahan)\s+pengeluaran\b/.test(c)
      ) {
        negSignals.push("spending control");
      }

      if (/\b(?:gajadi|gjdi)\s+beli\b/.test(c)) {
        negSignals.push("not buying");
      }

      if (
        /\b(?:mending|lebih baik|lebih memilih)\s+beli\b/.test(c)
      ) {
        posSignals.push("purchase preference");
      }
    }

    // Phrase-level sentiment
    // Ongkir alone is a neutral topic.
    const adjacent = processed.join(" ");

    if (
      /\bgratis ongkir\b|\bongkir gratis\b/.test(adjacent)
    ) {
      positive.push("gratis ongkir");
    }

    if (
      /\bmahal ongkir\b|\bongkir mahal\b/.test(adjacent)
    ) {
      negative.push("mahal ongkir");
    }

    // Conditional or unclear answers
    const notBuying =
      /\b(?:tidak|tak|gak|nggak|engga|enggak|tdk)\s+(?:jadi\s+)?(?:beli|membeli)\b|\btak jadi\b|\b(?:gjdi|gajadi)\b/g;

    const affirmativeText =
      raw.replace(notBuying, " ");

    const bothOutcomes =
      /\b(?:beli|membeli)\b/.test(affirmativeText) &&
      affirmativeText !== raw;

    const uncertain =
      /\bseberapa (?:perlu|butuh)\b|\bbutuh\s*[\/ ]+tidaknya\b|\bmau gimana\b|\bbutuh\s+atau\s+(?:hanya\s+)?(?:sekedar\s+|sekadar\s+)?pengen\b/.test(raw);

    const conditionalAlternatives =
      /\b(?:kalau|kalo|klo|jika)\b/.test(raw) &&
      /\b(?:tapi|tetapi|tpi|tp|sedangkan)\b/.test(raw);

    let sentiment = "Neutral";

    let explanation =
      "No clear positive or negative reason was identified.";

    if (posSignals.length && negSignals.length) {

      explanation =
        "The reason contains both positive and negative expressions.";

    } else if (
      bothOutcomes ||
      uncertain ||
      conditionalAlternatives
    ) {

      explanation =
        "The reason is mixed, conditional, or unclear.";

    } else if (posSignals.length) {

      sentiment = "Positive";

      explanation =
        "Positive expressions or a favourable purchase reason were identified.";

    } else if (negSignals.length) {

      sentiment = "Negative";

      explanation =
        "Negative expressions, negation, or a stated barrier were identified.";
    }

    return {
      sentiment,
      positive: distinct(positive),
      negative: distinct(negative),
      factors: detectNewFactors(text),
      processed,
      explanation
    };
  }

  // Support local testing
  if (
    typeof module !== "undefined" &&
    module.exports
  ) {
    module.exports = {
      preprocess,
      analyzeSentiment,
      detectNewFactors
    };
  }

  if (typeof document === "undefined") return;

  // Connect NLP to the website
  const nlpForm =
    document.getElementById("nlp-form");

  const nlpInput =
    document.getElementById("nlp-input");

  const nlpResult =
    document.getElementById("nlp-result");

  if (!nlpForm || !nlpInput || !nlpResult) return;

  nlpForm.addEventListener("submit", event => {

    event.preventDefault();

    const text = nlpInput.value.trim();

    if (!text) {
      alert("Please enter your reason.");
      return;
    }

    const result = analyzeSentiment(text);

    document.getElementById("nlp-sentiment")
      .textContent = result.sentiment;

    document.getElementById("nlp-positive")
      .textContent =
        result.positive.join(", ") || "None";

    document.getElementById("nlp-negative")
      .textContent =
        result.negative.join(", ") || "None";

    document.getElementById("nlp-factors")
      .textContent =
        result.factors.join("; ") || "None detected";

    document.getElementById("nlp-processed")
      .textContent =
        result.processed.join(", ") || "None";

    document.getElementById("nlp-explanation")
      .textContent = result.explanation;

    nlpResult.className =
      "nlp-result " + result.sentiment.toLowerCase();

    nlpResult.hidden = false;
  });

  nlpForm.addEventListener("reset", () => {
    nlpResult.hidden = true;
  });

  nlpInput.addEventListener("input", () => {
    nlpResult.hidden = true;
  });

})();