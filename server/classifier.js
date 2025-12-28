const { pipeline } = require('@xenova/transformers');

let classifier;
async function initClassifier() {
  if (!classifier) {
    classifier = await pipeline(
      'text-classification',
      'Xenova/distilbert-base-uncased-finetuned-sst-2-english'  // Real & fast model
    );
  }
}

async function getCredibilityScore(text) {
  await initClassifier();

  const truncated = text.slice(0, 1000);  // Keep it short for speed
  const results = await classifier(truncated);

  const result = results[0];  // e.g., { label: 'POSITIVE', score: 0.99 }

  if (result.label === 'POSITIVE') {
    return Math.round(result.score * 100);  // Positive language = higher credibility
  } else {
    return Math.round((1 - result.score) * 100);  // Negative = lower credibility
  }
}

const SUSPICIOUS_KEYWORDS = ["hoax", "conspiracy", "fake", "shocking", "breaking", "debunked", "clickbait", "unbelievable"];
const CREDIBLE_KEYWORDS = ["sources", "reported", "confirmed", "official", "according", "verified", "fact-checked", "researchers"];

function generateExplanation(text, score) {
  const lower = text.toLowerCase();
  const susCount = SUSPICIOUS_KEYWORDS.filter(w => lower.includes(w)).length;
  const credCount = CREDIBLE_KEYWORDS.filter(w => lower.includes(w)).length;

  let reasons = [];
  if (score >= 70) reasons.push("AI detected positive and reliable language patterns.");
  if (score <= 40) reasons.push("AI detected negative or sensational language patterns.");
  if (susCount > 0) reasons.push(`Found ${susCount} suspicious keyword(s) (e.g., hoax, shocking).`);
  if (credCount > 0) reasons.push(`Found ${credCount} credible phrase(s) (e.g., sources, confirmed).`);

  return reasons.length > 0 ? reasons.join(" • ") : "Neutral language detected.";
}

module.exports = { getCredibilityScore, generateExplanation };