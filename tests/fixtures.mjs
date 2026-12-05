import { readFileSync } from "node:fs";
export const pack = name => JSON.parse(readFileSync(new URL(`../rulepacks/${name}.json`, import.meta.url)));
export const AUTH = { zoning: "DCP", buildings: "DOB", fire: "FDNY", health: "DOHMH" };
export const maria = { business_type: "cafe", borough: "brooklyn", zoning_district: "C1-3", co_allows_eating_drinking: "unknown",
  renovation: "alteration", cooking: "grease_producing", indoor_occupancy: 40, outdoor_occupancy: 0,
  sign_area_sqft: 12, sign_illuminated: "yes", sign_projects_beyond_building_line: "no", has_entertainment: "no", frozen_desserts: "no" };
export const complete = { ...maria, co_allows_eating_drinking: "no" };
