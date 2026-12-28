import { Given } from "@badeball/cypress-cucumber-preprocessor";
import { IPA_PREFIX } from "../../support/utils";

const DEFAULT_SELINUX_USER = "unconfined_u:s0-s0:c0.c1023";

const DEFAULT_SELINUX_USERMAP_ORDER = [
  "guest_u:s0",
  "xguest_u:s0",
  "user_u:s0",
  "staff_u:s0-s0:c0.c1023",
  "sysadm_u:s0-s0:c0.c1023",
  "unconfined_u:s0-s0:c0.c1023",
].join("$");

Given("selinux user map {string} exists", (mapName: string) => {
  cy.ipa({
    command: "selinuxusermap-add",
    name: mapName,
    specificOptions: `--selinuxuser=${DEFAULT_SELINUX_USER}`,
  });
});

Given("I delete selinux user map {string}", (mapName: string) => {
  cy.ipa({
    command: "selinuxusermap-del",
    name: mapName,
  });
});

Given("selinux user map {string} is disabled", (mapName: string) => {
  cy.ipa({ command: "selinuxusermap-disable", name: mapName });
});

Given(
  "I have user {string} in selinux user map {string}",
  (user: string, mapName: string) => {
    cy.ipa({
      command: "selinuxusermap-add-user",
      name: mapName,
      specificOptions: `--users=${user}`,
    });
  }
);

Given(
  "I have host {string} in selinux user map {string}",
  (host: string, mapName: string) => {
    cy.ipa({
      command: "selinuxusermap-add-host",
      name: mapName,
      specificOptions: `--hosts=${host}`,
    });
  }
);

Given(
  "selinux user map {string} has hbac rule {string}",
  (mapName: string, hbacRule: string) => {
    cy.ipa({
      command: "selinuxusermap-mod",
      name: mapName,
      specificOptions: `--hbacrule=${hbacRule}`,
    });
  }
);

Given("selinux user map {string} applies to anyone", (mapName: string) => {
  cy.ipa({
    command: "selinuxusermap-mod",
    name: mapName,
    specificOptions: "--usercat=all",
  });
});

// 'cy.ipa' always passes a positional argument and config-mod takes none.
const setSelinuxUserMapOrder = (order: string) =>
  cy.exec(`${IPA_PREFIX} config-mod --ipaselinuxusermaporder='${order}'`);

Given(
  "the selinux user map order also allows {string}",
  (selinuxUser: string) => {
    setSelinuxUserMapOrder(`${DEFAULT_SELINUX_USERMAP_ORDER}$${selinuxUser}`);
  }
);

Given("I restore the default selinux user map order", () => {
  setSelinuxUserMapOrder(DEFAULT_SELINUX_USERMAP_ORDER);
});
