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

export function visibleLocations<T>(locations: T[], expanded: boolean): T[] {
  return expanded ? locations : locations.slice(0, 5);
}

export function cleanContact(contact: TrialContact): TrialContact | null {
  const rawName = contact.name?.trim();
  const name = rawName && !/^site\s*\d+$/i.test(rawName) ? rawName : undefined;
  const digits = contact.phone?.replace(/\D/g, "") ?? "";
  const phone = digits.length >= 10 && !/^(\d)\1+$/.test(digits) ? contact.phone?.trim() : undefined;
  const email = contact.email?.trim().includes("@") ? contact.email.trim() : undefined;
  if (!name && !phone && !email) return null;
  return {
    name: name ?? "Site contact",
    role: sentenceCase(contact.role),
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
export function studyTeamContact(centralContacts: TrialContact[] = []): TrialContact | null {
  return centralContacts[0] ? cleanContact(centralContacts[0]) : null;
}

export function locationContactRows(
  locations: Array<{ contacts?: TrialContact[]; contactName?: string | undefined; contactPhone?: string | undefined }>,
  centralContacts: TrialContact[] = [],
) {
  const hasCentral = studyTeamContact(centralContacts) !== null;
  return locations.map((location) => {
    const raw = location.contacts ?? [{ name: location.contactName, phone: location.contactPhone }];
    const contacts = raw.map(cleanContact).filter((contact): contact is TrialContact => contact !== null);
    return { contacts, noContact: !contacts.length && !hasCentral };
  });
}

/** PDF lists only the nearest sites. */
export const PDF_LOCATION_LIMIT = 15;
export function pdfLocationNote(total: number, id: string) {
  return `Showing the ${Math.min(total, PDF_LOCATION_LIMIT)} nearest of ${total} locations. See the full list at clinicaltrials.gov/study/${id}.`;
}

/** "PRINCIPAL_INVESTIGATOR" -> "Principal investigator". */
export function sentenceCase(value?: string): string | undefined {
  const v = value?.replace(/_/g, " ").trim().toLowerCase();
  return v ? v.charAt(0).toUpperCase() + v.slice(1) : undefined;
}
