// Vidya's exact summary prompt, shared by every summary path.
export const buildSummaryPrompt = (data: { briefTitle: string; briefSummary: string; eligibilityCriteria: string }) => `You are helping someone understand a clinical trial listing. Rewrite the following information in plain English for someone with no scientific background. Be warm, clear, and honest. Do not give health advice or make any recommendation about whether someone should join a trial. Do not use long dashes or hyphens as punctuation. Use commas or full stops instead.
TRIAL NAME: ${data.briefTitle}
WHAT THIS STUDY IS ABOUT: ${data.briefSummary}
WHO CAN JOIN (raw eligibility criteria): ${data.eligibilityCriteria}
Please write:
1. WHAT THIS STUDY IS TESTING (2-3 sentences, plain English)
2. WHO THIS MIGHT BE FOR (key requirements in plain language, bullet points, avoid jargon)
3. WHO CANNOT JOIN (main exclusions, plain language, bullet points, keep it short)
4. QUESTIONS TO ASK YOUR CARE TEAM (3-5 questions someone could bring to their next appointment)
For every eligibility item, wrap the first key phrase of 3 to 8 words in double asterisks, for example **Have type 2 diabetes** that has been treated with the same medicine for at least 3 months. Do not use dashes.
Keep each section brief. Replace all scientific jargon with plain language. If something is unclear, say so honestly. End with: 'This summary is for informational purposes only and is not health advice. Always speak with your care team before making any decisions.'`;
