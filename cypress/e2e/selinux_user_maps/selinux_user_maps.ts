import { Then, When } from "@badeball/cypress-cucumber-preprocessor";
import { findEntryInTable } from "../common/settings_table";

// The shared "members table" steps drive a different component, which assumes
// a single unscoped search box. 'SettingsTableLayout' scopes its own.
When(
  "I search for {string} in the settings data table {string}",
  (name: string, table: string) => {
    findEntryInTable(name, table);
  }
);

When(
  "I clear the search in the settings data table {string}",
  (table: string) => {
    cy.dataCy("search-" + table)
      .find("input")
      .clear();
    cy.dataCy("search-" + table)
      .find("input")
      .should("have.value", "");
  }
);

// 'PaginationLayout' carries no data-cy, so the controls are reached through
// the Flex row holding the search box, which keeps the main page pagination
// out of reach.
const paginationNav = (table: string) =>
  cy.get(`[data-cy='search-${table}']`).closest(".pf-v6-l-flex");

When(
  "I go to the next page in the settings data table {string}",
  (table: string) => {
    paginationNav(table).find("button[data-action='next']").first().click();
  }
);

When(
  "I go to the previous page in the settings data table {string}",
  (table: string) => {
    paginationNav(table).find("button[data-action='previous']").first().click();
  }
);

When("I press Enter in the {string} textbox", (textbox: string) => {
  cy.dataCy(textbox).type("{enter}");
});

Then("I should see the {string} textbox is read only", (textbox: string) => {
  cy.dataCy(textbox).should("have.attr", "readonly");
});

Then(
  "I should see the {string} tab with count {string}",
  (tab: string, count: string) => {
    cy.dataCy(tab).find(".pf-v6-c-label__text").should("have.text", count);
  }
);
