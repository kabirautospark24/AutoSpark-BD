/**
 * Client-side shape of the JP Sheet decoder response.
 *
 * The API adapter lives in api/_decoder.ts. Keep this type in sync with
 * DecodedVehicle there; only serialisable, public fields are exposed.
 */

export type DecodedVehicleType = 'vin' | 'jdm_chassis' | 'unknown';

export type DecodedVehicle = {
  ok: true;
  input: string;
  type: DecodedVehicleType;
  headline: string;
  make: string;
  model: string;
  year: string;
  years: string;
  chassisCode: string;
  serial: string;
  series: string;
  trim: string;
  generation: string;
  body: string;
  doors: string;
  engine: string;
  engineLitres: string;
  cylinders: string;
  horsepower: string;
  power: string;
  fuel: string;
  transmission: string;
  drive: string;
  manufacturer: string;
  plantCity: string;
  plantCountry: string;
  wmi: string;
  wmiMake: string;
  wmiCountry: string;
  vds: string;
  checkDigit: string;
  yearCode: string;
  plantCode: string;
  source: string;
  attribution: string;
  cached: boolean;
  note: string;
};

/** Attribution URL required by the JP Sheet decoder terms. */
export const JP_SHEET_DECODER_URL = 'https://jpsheet.com/decoder-api/';

/** A concise display name that never invents a model. */
export function decodedVehicleName(decoded: DecodedVehicle): string {
  const headline = decoded.headline.trim();
  if (headline) return headline;
  const composed = [decoded.year || decoded.years, decoded.make, decoded.model]
    .filter(Boolean)
    .join(' ')
    .trim();
  return composed || decoded.input;
}
