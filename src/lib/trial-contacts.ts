export type TrialContact = {
  name?: string | undefined;
  role?: string | undefined;
  phone?: string | undefined;
  phoneExt?: string | undefined;
  email?: string | undefined;
};

export const CONTACT_FALLBACK_NOTE = "Some sites do not list their own contact. The study team contact applies to all of them.";
export const CONTACT_SOURCE_NOTE = "Contact details come from ClinicalTrials.gov and are provided by the study team. Confirm with your care team before reaching out.";
export const NO_CONTACT = "No contact listed. Ask your care team to contact the study team.";
export const NO_SITE_CONTACT = "No site contact listed — use the study team contact above.";

export function visibleLocations<T>(locations: T[], expanded: boolean): T[] {
  return expanded ? locations : locations.slice(0, 3);
}

export type ContactDisplay = {
  /** Real person or team name; absent when the field holds a sentence or instruction. */
  name?: string | undefined;
  /** Sentence/instruction text shown plain, with no role word after it. */
  note?: string | undefined;
  /** Role only when it adds meaning; "Contact" is never shown. */
  role?: string | undefined;
  phone?: string | undefined;
  phoneExt?: string | undefined;
  email?: string | undefined;
};

/** Sentences, instructions and phone numbers are notes, not names. */
const NOTE_WORDS = /\b(calling|questions?|please|e-?mail|phone|toll[- ]?free|contact us|for more information|dial|reach)\b|\bcall\b(?!\s+center)/i;
const NOTE_PHONE = /\d[\d\s().-]{6,}\d/;
const DEGREE_ONLY = /^(?:(?:md|do|phd|mbbs|mbchb|msc|ms|rn|np|pa|mph|frcp|facp|facs|bs|bsc|ma|mba)[\s,]*)+$/i;

function looksLikeNote(value: string): boolean {
  return NOTE_PHONE.test(value) || NOTE_WORDS.test(value) || value.split(/\s+/).length > 6 || /[.:;]$/.test(value);
}

export function displayContact(contact: TrialContact): ContactDisplay | null {
  const rawName = contact.name?.trim();
  const digits = contact.phone?.replace(/\D/g, "") ?? "";
  let phone = digits.length >= 10 && !/^(\d)\1+$/.test(digits) ? contact.phone?.trim() : undefined;
  const email = contact.email?.trim().includes("@") ? contact.email.trim() : undefined;
  let name: string | undefined;
  let note: string | undefined;
  if (rawName && !/^site\s*\d+$/i.test(rawName) && !DEGREE_ONLY.test(rawName.replace(/\./g, ""))) {
    if (looksLikeNote(rawName)) note = rawName;
    else name = rawName;
  }
  let role = sentenceCase(contact.role);
  if (!role || role.toLowerCase() === "contact") role = undefined;
  // Do not repeat a phone number that already appears in the note.
  if (note && phone && note.replace(/\D/g, "").includes(digits)) phone = undefined;
  if (!name && !note && !phone && !email) return null;
  return {
    name,
    note,
    role,
    phone,
    phoneExt: phone ? contact.phoneExt?.trim() || undefined : undefined,
    email,
  };
}

export function contactPhoneLabel(contact: TrialContact) {
  return `${contact.phone ?? ""}${contact.phoneExt ? ` ext. ${contact.phoneExt}` : ""}`;
}

export function contactPhoneHref(contact: TrialContact) {
  const digits = contact.phone?.replace(/\D/g, "") ?? "";
  const extension = contact.phoneExt?.replace(/\D/g, "");
  return `tel:${contact.phone?.trim().startsWith("+") ? "+" : ""}${digits}${extension ? `;ext=${extension}` : ""}`;
}

// Study team contact is shown once above the list; each site shows only its own contact.
export function studyTeamContact(centralContacts: TrialContact[] = []): ContactDisplay | null {
  return centralContacts[0] ? displayContact(centralContacts[0]) : null;
}

export function locationContactRows(
  locations: Array<{ contacts?: TrialContact[]; contactName?: string | undefined; contactPhone?: string | undefined }>,
  centralContacts: TrialContact[] = [],
) {
  return locations.map((location) => {
    const raw = location.contacts ?? [{ name: location.contactName, phone: location.contactPhone }];
    const contacts = raw.map(displayContact).filter((contact): contact is ContactDisplay => Boolean(contact?.name));
    return { contacts, noContact: !contacts.length };
  });
}

/** PDF lists only the nearest sites. */
export const PDF_LOCATION_LIMIT = 5;
export function pdfLocationNote(total: number, id: string) {
  return `Showing the ${Math.min(total, PDF_LOCATION_LIMIT)} nearest of ${total} locations. See the full list at clinicaltrials.gov/study/${id}.`;
}

/** "PRINCIPAL_INVESTIGATOR" -> "Principal investigator". */
export function sentenceCase(value?: string): string | undefined {
  const v = value?.replace(/_/g, " ").trim().toLowerCase();
  return v ? v.charAt(0).toUpperCase() + v.slice(1) : undefined;
}
