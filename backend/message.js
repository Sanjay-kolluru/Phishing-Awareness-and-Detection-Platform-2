const { analyzeUrl, level } = require("./url");

const RULES = [
  [/urgent|immediately|within \d+ hours|suspended|blocked|last chance/i, 25, "Uses urgent or threatening language"],
  [/password|\botp\b|\bpin\b|cvv|verify your (account|identity)|kyc/i, 30, "Mentions passwords, codes or identity checks"],
  [/you (have )?won|lottery|prize|reward|refund|gift card/i, 25, "Offers money or a prize"],
  [/pay now|payment|transfer|processing fee/i, 20, "Asks about payment"],
  [/dear (customer|user|sir|madam)/i, 10, "Uses a generic greeting"],
];
const site = (text) => text.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0];

function analyzeMessage(message) {
  const reasons = [];
  let score = 0;
  for (const [pattern, points, reason] of RULES) {
    if (pattern.test(message)) { score += points; reasons.push(reason); }
  }

  const links = message.match(/(https?:\/\/|www\.)[^\s<>"')\]]+/gi) || [];
  let worst = { score: 0, reasons: [] };
  for (const link of links.slice(0, 20)) {
    const result = analyzeUrl(link.replace(/[.,!?]+$/, ""));
    if (result.score > worst.score) worst = result;
  }
  score += worst.score;
  reasons.push(...worst.reasons.map((r) => `Link: ${r}`));

  // HTML or Markdown links whose visible address differs from the target
  const pairs = [
    ...[...message.matchAll(/<a [^<>]*href="([^"]+)"[^<>]*>([^<]+)<\/a>/gi)].map((m) => [m[2], m[1]]),
    ...[...message.matchAll(/\[([^\[\]]+)\]\(([^()\s]+)\)/g)].map((m) => [m[1], m[2]]),
  ];
  if (pairs.some(([text, href]) => /^(https?:\/\/|www\.)\S+$/i.test(text.trim()) && site(text.trim()) !== site(href))) {
    score += 40;
    reasons.push("A link shows one address but goes to another");
  }

  score = Math.min(score, 100);
  return { risk: level(score), score, reasons };
}

module.exports = { analyzeMessage };
