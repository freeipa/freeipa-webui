import { ServerRole } from "./datatypes/globalDataTypes";
import { convertApiObj } from "./ipaObjectUtils";

const simpleValues = new Set(["server_server", "role_servrole", "status"]);
const dateValues = new Set([]);

export function apiToServerRole(
  apiRecord: Record<string, unknown>
): ServerRole {
  const converted = convertApiObj(
    apiRecord,
    simpleValues,
    dateValues
  ) as Partial<ServerRole>;
  return { server_server: "", role_servrole: "", status: "", ...converted };
}

// Same precedence as the legacy WebUI (plus "hidden", unknown to it)
const statusPriority: Record<string, number> = {
  absent: 0,
  configured: 1,
  hidden: 2,
  enabled: 3,
};

/**
 * server_role_find returns one row per server and role. Collapse them to one
 * row per role, keeping the highest-priority status across servers.
 */
export function mergeServerRoles(
  apiRecords: Record<string, unknown>[]
): ServerRole[] {
  const byRole = new Map<string, ServerRole>();
  for (const record of apiRecords) {
    const role = apiToServerRole(record);
    const stored = byRole.get(role.role_servrole);
    if (
      !stored ||
      (statusPriority[role.status] ?? -1) >=
        (statusPriority[stored.status] ?? -1)
    ) {
      byRole.set(role.role_servrole, role);
    }
  }
  return [...byRole.values()];
}
