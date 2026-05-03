/* =============================================================================
 * OSINT — UNIFIED ENTRYPOINT
 * -----------------------------------------------------------------------------
 * The single function the UI calls. It detects the input type and dispatches
 * to the right engine. If the type is forced (e.g. user is on the dedicated
 * "Username OSINT" page) pass `forcedType` to skip detection.
 * =========================================================================== */

import type { OsintReport, OsintInputType } from "./_shared/types";
import { detectInputType } from "./_shared/detectInput";
import { runUsernameEngine } from "./engines/usernameEngine";
import { runEmailEngine } from "./engines/emailEngine";
import { runImageEngine } from "./engines/imageEngine";
import { runUrlEngine } from "./engines/urlEngine";
import { runPhoneEngine } from "./engines/phoneEngine";

export const runOsint = async (
  input: string | File,
  forcedType?: OsintInputType,
): Promise<OsintReport> => {
  const type = forcedType ?? detectInputType(input);

  switch (type) {
    case "username":
      return runUsernameEngine(input);
    case "email":
      return runEmailEngine(input);
    case "image":
      return runImageEngine(input);
    case "url":
      return runUrlEngine(input);
    case "phone":
      return runPhoneEngine(input);
    default:
      throw new Error(
        "Could not detect input type. Provide a username, email, URL, phone number, or image.",
      );
  }
};

export type { OsintReport, OsintInputType } from "./_shared/types";
export { detectInputType } from "./_shared/detectInput";
