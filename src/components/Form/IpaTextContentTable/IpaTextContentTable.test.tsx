import React from "react";
import { render, screen, cleanup } from "@testing-library/react";
import { describe, it, expect, afterEach } from "vitest";
import { MemoryRouter } from "react-router";
// Component
import IpaTextContentTable from "./IpaTextContentTable";

describe("IpaTextContentTable Component", () => {
  afterEach(cleanup);

  const ipaObject = { roles: ["CA server", "DNS server"] };

  it("renders one row per value without links", () => {
    render(
      <IpaTextContentTable dataCy="table" name="roles" ipaObject={ipaObject} />
    );
    expect(screen.getAllByRole("row")).toHaveLength(2);
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("renders links when 'link' is set", () => {
    render(
      <MemoryRouter>
        <IpaTextContentTable
          dataCy="table"
          name="roles"
          ipaObject={ipaObject}
          link="/server-roles"
        />
      </MemoryRouter>
    );
    expect(
      screen.getByRole("link", { name: "CA server" }).getAttribute("href")
    ).toBe("/server-roles/CA%20server");
  });

  it("renders nothing for an empty value", () => {
    const { container } = render(
      <IpaTextContentTable dataCy="table" name="roles" ipaObject={{}} />
    );
    expect(container.innerHTML).toBe("");
  });
});
