/**
 * Generate a semi-random mufa score based on name.
 * Same name produces different scores (within ~30-point range).
 */
export function generateMufaScore(name: string): number {
  // Step 1: Hash the name (sum of ASCII values)
  const hash = name
    .toUpperCase()
    .split('')
    .reduce((sum, char) => sum + char.charCodeAt(0), 0);

  // Step 2: Map hash to base range (0-100)
  const baseRange = hash % 100;

  // Step 3: Add randomization around that base (-15 to +15)
  const variance = Math.floor(Math.random() * 31) - 15;
  const finalScore = Math.max(0, Math.min(100, baseRange + variance));

  return finalScore;
}

/**
 * Map percentage score to category.
 */
export function getCategoryFromScore(score: number): string {
  if (score <= 30) return "AMULETO VIVIENTE";
  if (score <= 55) return "ESPECTADOR DE PALO";
  if (score <= 80) return "HELADERA SOCIAL";
  return "KIRICOCHO TOTAL";
}
