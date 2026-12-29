import { When } from "@badeball/cypress-cucumber-preprocessor";

When("I press Enter in the {string} textbox", (textbox: string) => {
  cy.dataCy(textbox).type("{enter}");
});
