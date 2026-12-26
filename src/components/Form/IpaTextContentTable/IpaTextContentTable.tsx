import React from "react";
// PatternFly
import { Table, Tbody, Td, Tr } from "@patternfly/react-table";
// React Router DOM
import { Link } from "react-router";

interface PropsToTextContentTable {
  dataCy: string;
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ipaObject: Record<string, any>;
  ariaLabel?: string;
  // Optional base path: each row links to '<link>/<value>'
  link?: string;
}

// Read-only, single-column table without header (one value per row)
const IpaTextContentTable = (props: PropsToTextContentTable) => {
  const value = props.ipaObject[props.name];
  const values: string[] =
    value === undefined || value === "" ? [] : [].concat(value);

  if (values.length === 0) {
    return null;
  }

  return (
    <Table
      data-cy={props.dataCy}
      aria-label={props.ariaLabel || props.name}
      variant="compact"
      borders
    >
      <Tbody>
        {values.map((item) => (
          <Tr key={item}>
            <Td data-cy={props.dataCy + "-row-" + item}>
              {props.link ? (
                <Link to={props.link + "/" + encodeURIComponent(item)}>
                  {item}
                </Link>
              ) : (
                item
              )}
            </Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
};

export default IpaTextContentTable;
