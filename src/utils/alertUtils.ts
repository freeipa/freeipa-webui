// Success toast title for an operation on one or more entries.
// - One entry:  opAlertTitle("Removed", "host", "Hosts", ["web1"]) -> "Removed host 'web1'"
// - Several:    opAlertTitle("Removed", "host", "Hosts", ["a", "b"]) -> "Hosts removed"
export const opAlertTitle = (
  verb: string,
  entity: string,
  entities: string,
  names: string[]
): string =>
  names.length === 1
    ? `${verb} ${entity} '${names[0]}'`
    : `${entities} ${verb.toLowerCase()}`;
