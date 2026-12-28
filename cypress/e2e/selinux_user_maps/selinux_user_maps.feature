Feature: SELinux user map manipulation
  Create, search for, enable, disable and delete SELinux user maps

  @test
  Scenario: Add a new SELinux user map
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I click on the "selinux-user-maps-button-add" button
    Then I should see "add-selinux-user-map-modal" modal

    When I type in the "modal-textbox-cn" textbox text "selinuxmap1"
    Then I should see "selinuxmap1" in the "modal-textbox-cn" textbox

    When I type in the "modal-textbox-ipaselinuxuser" textbox text "unconfined_u:s0-s0:c0.c1023"
    Then I should see "unconfined_u:s0-s0:c0.c1023" in the "modal-textbox-ipaselinuxuser" textbox

    When I click on the "modal-button-add" button
    Then I should not see "add-selinux-user-map-modal" modal
    And I should see "add-selinux-user-map-success" alert

    When I search for "selinuxmap1" in the data table
    Then I should see "selinuxmap1" entry in the data table
    And I should see "selinuxmap1" entry in the data table with attribute "SELinux User" set to "unconfined_u:s0-s0:c0.c1023"

  @cleanup
  Scenario: Cleanup: delete selinuxmap1
    Given I delete selinux user map "selinuxmap1"

  @test
  Scenario: Add button stays disabled until both required fields are filled
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I click on the "selinux-user-maps-button-add" button
    Then I should see "add-selinux-user-map-modal" modal
    And I should see the "modal-button-add" button is disabled

    When I type in the "modal-textbox-cn" textbox text "selinuxmap2"
    Then I should see the "modal-button-add" button is disabled

    When I type in the "modal-textbox-ipaselinuxuser" textbox text "unconfined_u:s0-s0:c0.c1023"
    Then I should see the "modal-button-add" button is enabled

    When I clear the "modal-textbox-cn" textbox
    Then I should see the "modal-button-add" button is disabled

  @test
  Scenario: Reject a SELinux user containing invalid characters
    # Rejected on the client, no request is sent
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I click on the "selinux-user-maps-button-add" button
    Then I should see "add-selinux-user-map-modal" modal

    When I type in the "modal-textbox-cn" textbox text "selinuxmap3"
    And I type in the "modal-textbox-ipaselinuxuser" textbox text "unconfined_u$s0"
    Then I should see the "modal-button-add" button is disabled

    When I clear the "modal-textbox-ipaselinuxuser" textbox
    And I type in the "modal-textbox-ipaselinuxuser" textbox text "unconfined_u%s0"
    Then I should see the "modal-button-add" button is disabled

    When I clear the "modal-textbox-ipaselinuxuser" textbox
    And I type in the "modal-textbox-ipaselinuxuser" textbox text "unconfined_u&s0"
    Then I should see the "modal-button-add" button is disabled

    When I clear the "modal-textbox-ipaselinuxuser" textbox
    And I type in the "modal-textbox-ipaselinuxuser" textbox text "unconfined_u:s0-s0:c0.c1023"
    Then I should see the "modal-button-add" button is enabled

  @test
  Scenario: Reject a SELinux user that is not in the ordering list
    # Passes the client-side check, the server rejects it
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I click on the "selinux-user-maps-button-add" button
    Then I should see "add-selinux-user-map-modal" modal

    When I type in the "modal-textbox-cn" textbox text "selinuxmap4"
    And I type in the "modal-textbox-ipaselinuxuser" textbox text "foo:s0"
    And I click on the "modal-button-add" button
    Then I should see "add-selinux-user-map-error" alert
    And I should see "add-selinux-user-map-modal" modal

  @test
  Scenario: Cancel creation of a SELinux user map
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I click on the "selinux-user-maps-button-add" button
    Then I should see "add-selinux-user-map-modal" modal

    When I type in the "modal-textbox-cn" textbox text "selinuxmap9"
    And I type in the "modal-textbox-ipaselinuxuser" textbox text "unconfined_u:s0-s0:c0.c1023"
    And I click on the "modal-button-cancel" button
    Then I should not see "add-selinux-user-map-modal" modal

    When I search for "selinuxmap9" in the data table
    Then I should not see "selinuxmap9" entry in the data table

  @test
  Scenario: Add a SELinux user map by pressing Enter
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I click on the "selinux-user-maps-button-add" button
    Then I should see "add-selinux-user-map-modal" modal

    When I type in the "modal-textbox-cn" textbox text "selinuxmap10"
    And I type in the "modal-textbox-ipaselinuxuser" textbox text "unconfined_u:s0-s0:c0.c1023"
    And I press Enter in the "modal-textbox-ipaselinuxuser" textbox
    Then I should not see "add-selinux-user-map-modal" modal
    And I should see "add-selinux-user-map-success" alert

    When I search for "selinuxmap10" in the data table
    Then I should see "selinuxmap10" entry in the data table

  @cleanup
  Scenario: Cleanup: delete selinuxmap10
    Given I delete selinux user map "selinuxmap10"

  @seed
  Scenario: Seed: create maps used by the search test
    Given selinux user map "selinuxmap11" exists
    And selinux user map "selinuxmap12" exists

  @test
  Scenario: Search for a SELinux user map
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I search for "selinuxmap11" in the data table
    Then I should see "selinuxmap11" entry in the data table
    And I should not see "selinuxmap12" entry in the data table

  @cleanup
  Scenario: Cleanup: delete the search test maps
    Given I delete selinux user map "selinuxmap11"
    And I delete selinux user map "selinuxmap12"

  @seed
  Scenario: Seed: create selinuxmap13
    Given selinux user map "selinuxmap13" exists

  @test
  Scenario: Disable a SELinux user map
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I search for "selinuxmap13" in the data table
    Then I should see "selinuxmap13" entry in the data table
    And I should see "selinuxmap13" entry in the data table with attribute "Status" set to "Enabled"

    When I select entry "selinuxmap13" in the data table
    Then I should see the "selinux-user-maps-button-disable" button is enabled
    And I should see the "selinux-user-maps-button-enable" button is disabled

    When I click on the "selinux-user-maps-button-disable" button
    Then I should see "selinux-user-maps-enable-disable-modal" modal

    When I click on the "modal-button-ok" button
    Then I should see "success" alert
    And I should not see "selinux-user-maps-enable-disable-modal" modal

    When I search for "selinuxmap13" in the data table
    Then I should see "selinuxmap13" entry in the data table with attribute "Status" set to "Disabled"

  @test
  Scenario: Re-enable a SELinux user map
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I search for "selinuxmap13" in the data table
    Then I should see "selinuxmap13" entry in the data table with attribute "Status" set to "Disabled"

    When I select entry "selinuxmap13" in the data table
    Then I should see the "selinux-user-maps-button-enable" button is enabled
    And I should see the "selinux-user-maps-button-disable" button is disabled

    When I click on the "selinux-user-maps-button-enable" button
    Then I should see "selinux-user-maps-enable-disable-modal" modal

    When I click on the "modal-button-ok" button
    Then I should see "success" alert

    When I search for "selinuxmap13" in the data table
    Then I should see "selinuxmap13" entry in the data table with attribute "Status" set to "Enabled"

  @cleanup
  Scenario: Cleanup: delete selinuxmap13
    Given I delete selinux user map "selinuxmap13"

  @seed
  Scenario: Seed: create maps for the bulk enable and disable test
    Given selinux user map "selinuxmap14" exists
    And selinux user map "selinuxmap15" exists

  @test
  Scenario: Disable and re-enable several SELinux user maps at once
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I select entry "selinuxmap14" in the data table
    Then I should see "selinuxmap14" entry selected in the data table
    When I select entry "selinuxmap15" in the data table
    Then I should see "selinuxmap15" entry selected in the data table

    When I click on the "selinux-user-maps-button-disable" button
    Then I should see "selinux-user-maps-enable-disable-modal" modal
    When I click on the "modal-button-ok" button
    Then I should see "success" alert

    When I search for "selinuxmap14" in the data table
    Then I should see "selinuxmap14" entry in the data table with attribute "Status" set to "Disabled"
    When I search for "selinuxmap15" in the data table
    Then I should see "selinuxmap15" entry in the data table with attribute "Status" set to "Disabled"

    When I select entry "selinuxmap14" in the data table
    And I select entry "selinuxmap15" in the data table
    And I click on the "selinux-user-maps-button-enable" button
    Then I should see "selinux-user-maps-enable-disable-modal" modal
    When I click on the "modal-button-ok" button
    Then I should see "success" alert

    When I search for "selinuxmap14" in the data table
    Then I should see "selinuxmap14" entry in the data table with attribute "Status" set to "Enabled"
    When I search for "selinuxmap15" in the data table
    Then I should see "selinuxmap15" entry in the data table with attribute "Status" set to "Enabled"

  @cleanup
  Scenario: Cleanup: delete the bulk enable and disable maps
    Given I delete selinux user map "selinuxmap14"
    And I delete selinux user map "selinuxmap15"

  @seed
  Scenario: Seed: create one enabled and one disabled map
    Given selinux user map "selinuxmap16" exists
    And selinux user map "selinuxmap17" exists
    And selinux user map "selinuxmap17" is disabled

  @test
  Scenario: Selecting maps of differing status disables both status buttons
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I select entry "selinuxmap16" in the data table
    Then I should see the "selinux-user-maps-button-disable" button is enabled
    And I should see the "selinux-user-maps-button-enable" button is disabled

    When I select entry "selinuxmap17" in the data table
    Then I should see the "selinux-user-maps-button-disable" button is disabled
    And I should see the "selinux-user-maps-button-enable" button is disabled

  @cleanup
  Scenario: Cleanup: delete the mixed status maps
    Given I delete selinux user map "selinuxmap16"
    And I delete selinux user map "selinuxmap17"

  @seed
  Scenario: Seed: create selinuxmap18
    Given selinux user map "selinuxmap18" exists

  @test
  Scenario: Delete a SELinux user map
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I search for "selinuxmap18" in the data table
    Then I should see "selinuxmap18" entry in the data table
    When I select entry "selinuxmap18" in the data table
    Then I should see "selinuxmap18" entry selected in the data table

    When I click on the "selinux-user-maps-button-delete" button
    Then I should see "selinux-user-maps-delete-modal" modal
    And I should see "selinuxmap18" entry in the data table

    When I click on the "modal-button-ok" button
    Then I should see "remove-selinux-user-maps-success" alert
    And I should not see "selinux-user-maps-delete-modal" modal
    And I should not see "selinuxmap18" entry in the data table

  @seed
  Scenario: Seed: create maps for the bulk delete test
    Given selinux user map "selinuxmap19" exists
    And selinux user map "selinuxmap20" exists

  @test
  Scenario: Delete many SELinux user maps
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I select entry "selinuxmap19" in the data table
    Then I should see "selinuxmap19" entry selected in the data table
    When I select entry "selinuxmap20" in the data table
    Then I should see "selinuxmap20" entry selected in the data table

    When I click on the "selinux-user-maps-button-delete" button
    Then I should see "selinux-user-maps-delete-modal" modal
    And I should see "selinuxmap19" entry in the data table
    And I should see "selinuxmap20" entry in the data table

    When I click on the "modal-button-ok" button
    Then I should see "remove-selinux-user-maps-success" alert
    And I should not see "selinux-user-maps-delete-modal" modal
    And I should not see "selinuxmap19" entry in the data table
    And I should not see "selinuxmap20" entry in the data table

  @seed
  Scenario: Seed: create selinuxmap21
    Given selinux user map "selinuxmap21" exists

  @test
  Scenario: Cancel the deletion of a SELinux user map
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I select entry "selinuxmap21" in the data table
    And I click on the "selinux-user-maps-button-delete" button
    Then I should see "selinux-user-maps-delete-modal" modal

    When I click on the "modal-button-cancel" button
    Then I should not see "selinux-user-maps-delete-modal" modal

    When I search for "selinuxmap21" in the data table
    Then I should see "selinuxmap21" entry in the data table

  @cleanup
  Scenario: Cleanup: delete selinuxmap21
    Given I delete selinux user map "selinuxmap21"

  # Commas are the character most likely to be mangled on the round trip

  @seed
  Scenario: Seed: allow a comma separated MCS SELinux user
    Given the selinux user map order also allows "foo:s0-s0:c0,c0,c0.c0"

  @test
  Scenario: Add a map with a comma separated MCS SELinux user
    Given I am logged in as admin
    And I am on "selinux-user-maps" page

    When I click on the "selinux-user-maps-button-add" button
    And I type in the "modal-textbox-cn" textbox text "selinuxmap25"
    And I type in the "modal-textbox-ipaselinuxuser" textbox text "foo:s0-s0:c0,c0,c0.c0"
    And I click on the "modal-button-add" button
    Then I should not see "add-selinux-user-map-modal" modal
    And I should see "add-selinux-user-map-success" alert

    When I search for "selinuxmap25" in the data table
    Then I should see "selinuxmap25" entry in the data table with attribute "SELinux User" set to "foo:s0-s0:c0,c0,c0.c0"

  @cleanup
  Scenario: Cleanup: delete selinuxmap25 and restore the order
    Given I delete selinux user map "selinuxmap25"
    And I restore the default selinux user map order
