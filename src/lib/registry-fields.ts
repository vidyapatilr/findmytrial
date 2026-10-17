// Explicit projection shared by list and single-study requests. Age, sex and
// start date remain necessary for the existing profile filters and sort.
export const REGISTRY_FIELDS = [
  "NCTId", "BriefTitle", "OverallStatus", "Phase", "Condition", "Keyword",
  "BriefSummary", "EligibilityCriteria", "MinimumAge", "MaximumAge", "Sex",
  "StartDate", "LastUpdatePostDate", "EnrollmentCount", "LeadSponsorName",
  "LocationFacility", "LocationCity",
  "LocationState", "LocationCountry", "LocationZip", "LocationGeoPoint",
  "LocationStatus", "LocationContact", "CentralContact", "OverallOfficial",
].join(",");

// Results displays every merged row (there is no UI pagination); fetch all
// pages in 100-row batches, retaining accurate counts, filters and sorting.
export const RESULTS_REQUEST_PAGE_SIZE = 50;