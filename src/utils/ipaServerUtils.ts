import { IpaServer } from "./datatypes/globalDataTypes";
import { convertApiObj } from "./ipaObjectUtils";

const simpleValues = new Set([
  "cn",
  "ipamindomainlevel",
  "ipamaxdomainlevel",
  "ipaserviceweight",
  "service_relative_weight",
  "dn",
]);
const dateValues = new Set([]);
// DNSName values are serialized as [{ __dns_name__: "..." }]
const complexValues = new Map([["ipalocation_location", "__dns_name__"]]);

export const asRecord = (
  element: Partial<IpaServer>,
  onElementChange: (element: Partial<IpaServer>) => void
) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ipaObject = element as Record<string, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function recordOnChange(ipaObject: Record<string, any>) {
    onElementChange(ipaObject as IpaServer);
  }

  return { ipaObject, recordOnChange };
};

export function apiToIpaServer(apiRecord: Record<string, unknown>): IpaServer {
  const converted = convertApiObj(
    apiRecord,
    simpleValues,
    dateValues,
    complexValues
  ) as Partial<IpaServer>;
  return partialIpaServerToIpaServer(converted);
}

function partialIpaServerToIpaServer(
  partialIpaServer: Partial<IpaServer>
): IpaServer {
  return { ...createEmptyIpaServer(), ...partialIpaServer };
}

export function createEmptyIpaServer(): IpaServer {
  return {
    cn: "",
    iparepltopomanagedsuffix: [],
    iparepltopomanagedsuffix_topologysuffix: [],
    ipamindomainlevel: 0,
    ipamaxdomainlevel: 0,
    ipalocation_location: "",
    ipaserviceweight: 0,
    service_relative_weight: "",
    enabled_role_servrole: [],
    dn: "",
  };
}
