import { describe, expect, it } from "vitest";
import { opAlertTitle } from "./alertUtils";

describe("opAlertTitle", () => {
  it("names the entry when only one is affected", () => {
    expect(opAlertTitle("Disabled", "user account", "Users", ["jdoe"])).toBe(
      "Disabled user account 'jdoe'"
    );
  });

  it("uses the plural summary for several entries", () => {
    expect(opAlertTitle("Removed", "host", "Hosts", ["a", "b"])).toBe(
      "Hosts removed"
    );
  });
});
