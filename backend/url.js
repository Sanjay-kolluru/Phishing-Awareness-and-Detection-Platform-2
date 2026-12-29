const net = require("net");

const BRANDS = {
  google: ["google.com", "google.co.in"],
  paypal: ["paypal.com"],
  amazon: ["amazon.com", "amazon.in"],
  microsoft: ["microsoft.com"],
  apple: ["apple.com"],
  facebook: ["facebook.com"],
  sbi: ["sbi.co.in", "onlinesbi.sbi"],
};
const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly"];

function level(score) {
  return score >= 50 ? "High" : score >= 20 ? "Medium" : "Low";
}

// Reads the link as text only. It is never opened.
function analyzeUrl(input) {
  const raw = input.trim();
  let url;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return { risk: "Medium", score: 20, reasons: ["This is not a valid web address"] };
  }
  const host = url.hostname.replace(/\.$/, "");
  const parts = host.split(".");
  const size = /\.(co|com|org|net|gov|ac)\.[a-z]{2}$/.test(host) ? 3 : 2;
  const domain = parts.slice(-size).join(".");
  const reasons = [];
  let score = 0;
  const flag = (points, reason) => { score += points; reasons.push(reason); };

  if (net.isIP(host.replace(/[[\]]/g, ""))) flag(50, "Uses an IP address instead of a domain name");
  else if (parts.length - size > 2) flag(20, "Has many subdomains");
  if (url.username || url.password) flag(40, "Contains @, which can hide the real destination");
  if (url.protocol !== "https:") flag(20, "Does not use HTTPS");
  if (SHORTENERS.includes(domain)) flag(25, "Uses a URL shortener that hides the destination");
  if (host.includes("xn--")) flag(40, "Uses special characters that can imitate other letters");
  if (/login|verify|secure|update|account/i.test(host + url.pathname)) {
    flag(10, "Contains words often used in phishing links");
  }
  const tokens = host.replace(/0/g, "o").replace(/1/g, "l").split(/[.-]/);
  for (const [brand, official] of Object.entries(BRANDS)) {
    if (tokens.includes(brand) && !official.includes(domain)) {
      flag(50, `Mentions "${brand}" but is not on its known official domain`);
    }
  }
  score = Math.min(score, 100);
  return { risk: level(score), score, reasons };
}

module.exports = { analyzeUrl, level };
