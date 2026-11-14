export type SummarySections = { testing: string; measuring: string; for: string; cannot: string; questions: string; note: string };

export function splitSummary(text: string): SummarySections {
  // Section headings never keep ** markers (they would break the heading match),
  // but body lines keep them so the page can bold the lead phrase of each item.
  // Separator rules the model writes ("---", "***", "___") are dropped here so
  // they never render as stray hyphen lines inside the cards.
  const clean = text
    .split("\n")
    .filter((line) => !/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line))
    .map((line) =>
      /^\s*(?:\*\*)?\s*(?:\d\.\s*)?(WHAT THIS STUDY IS TESTING|WHAT THIS STUDY IS MEASURING|WHO THIS MIGHT BE FOR|WHO CANNOT JOIN|QUESTIONS TO ASK YOUR CARE TEAM)/i.test(line)
        ? line.replace(/\*\*/g, "")
        : line,
    )
    .join("\n")
    .replace(/^#+\s*/gm, "");
  const re = /^\s*(?:\d\.\s*)?(WHAT THIS STUDY IS TESTING|WHAT THIS STUDY IS MEASURING|WHO THIS MIGHT BE FOR|WHO CANNOT JOIN|QUESTIONS TO ASK YOUR CARE TEAM)[^\n]*\n?/gim;
  const parts: Record<string, string> = {};
  const marks = [...clean.matchAll(re)];
  marks.forEach((m, i) => {
    const start = m.index! + m[0].length;
    const end = i + 1 < marks.length ? marks[i + 1]!.index! : clean.length;
    parts[m[1]!.toUpperCase()] = clean.slice(start, end).trim();
  });
  let q = parts["QUESTIONS TO ASK YOUR CARE TEAM"] ?? "";
  let note = "";
  const ni = q.search(/This summary is for informational/i);
  if (ni >= 0) { note = q.slice(ni).replace(/[*_'"]+\s*$/g, "").trim(); q = q.slice(0, ni).trim(); }
  return {
    testing: parts["WHAT THIS STUDY IS TESTING"] ?? (marks.length ? "" : clean),
    measuring: parts["WHAT THIS STUDY IS MEASURING"] ?? "",
    for: parts["WHO THIS MIGHT BE FOR"] ?? "",
    cannot: parts["WHO CANNOT JOIN"] ?? "",
    questions: q.replace(/(\s*(-{3,}|\*+|_+)\s*)+$/, "").trim(),
    note,
  };
}

export type RenderLine = { text: string; bullet: boolean };

// Turns "1. foo", "- foo", "* foo", "• foo" into bullet rows; plain prose stays prose.
export function toRenderLines(text: string): RenderLine[] {
  return (text || "")
    .split("\n")
    .map((l) => l.trim())
    // Markdown separator rules ("---", "***", "___") must never render as text.
    .filter((l) => l && !/^(?:-{3,}|\*{3,}|_{3,})$/.test(l))
    .map((l) => {
      const m = l.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
      return m ? { text: m[1]!.trim(), bullet: true } : { text: l, bullet: false };
    });
}
