// Replace only the cached question body; all other summary text stays byte-identical.
export function questionSection(summary: string): { prefix: string; questions: string; suffix: string } | undefined {
  const heading = /^(?:\s*#{1,6}\s*)?\s*(?:\*\*)?(?:\d+\.\s*)?QUESTIONS TO ASK YOUR CARE TEAM[^\n]*\n/gim.exec(summary);
  if (!heading) return undefined;
  const start = heading.index + heading[0].length;
  const tail = summary.slice(start);
  const note = tail.search(/(?:\n\s*)?(?:[*_'"])*This summary is for informational/i);
  const end = note < 0 ? summary.length : start + note;
  return { prefix: summary.slice(0, start), questions: summary.slice(start, end).trim(), suffix: summary.slice(end) };
}

export function replaceQuestions(summary: string, questions: string): string {
  const section = questionSection(summary);
  return section ? section.prefix + questions.trim() + section.suffix : summary;
}