Feature: SELinux user map settings manipulation
  Modify a SELinux user map, its members and its categories

  @seed
  Scenario: Seed: create the map used by the general section tests
    Given selinux user map "selinuxrule1" exists

  @test
  Scenario: The rule name is read only
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule1" page

    Then I should see "selinuxrule1" in the "selinux-usermaps-tab-settings-textbox-cn" textbox
    And I should see the "selinux-usermaps-tab-settings-textbox-cn" textbox is read only

  @test
  Scenario: Save stays disabled until something is modified
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule1" page

    Then I should see the "selinux-usermaps-tab-settings-button-save" button is disabled
    And I should see the "selinux-usermaps-tab-settings-button-revert" button is disabled

    When I type in the "selinux-usermaps-tab-settings-textbox-description" textbox text "a description"
    Then I should see the "selinux-usermaps-tab-settings-button-save" button is enabled
    And I should see the "selinux-usermaps-tab-settings-button-revert" button is enabled

  @test
  Scenario: Edit the description and save
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule1" page

    When I type in the "selinux-usermaps-tab-settings-textbox-description" textbox text "my description"
    And I click on the "selinux-usermaps-tab-settings-button-save" button
    Then I should see "save-success" alert

    When I click on the "selinux-usermaps-tab-settings-button-refresh" button
    Then I should see "my description" in the "selinux-usermaps-tab-settings-textbox-description" textbox

  @test
  Scenario: Revert discards unsaved changes
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule1" page

    When I type in the "selinux-usermaps-tab-settings-textbox-description" textbox text "this will be reverted"
    And I click on the "selinux-usermaps-tab-settings-button-revert" button
    Then I should see "revert-success" alert
    And I should see "my description" in the "selinux-usermaps-tab-settings-textbox-description" textbox
    And I should see the "selinux-usermaps-tab-settings-button-save" button is disabled

  @test
  Scenario: Change the SELinux user and save
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule1" page

    When I type in the "selinux-usermaps-tab-settings-textbox-ipaselinuxuser" textbox text "staff_u:s0-s0:c0.c1023"
    And I click on the "selinux-usermaps-tab-settings-button-save" button
    Then I should see "save-success" alert

    When I click on the "selinux-usermaps-tab-settings-button-refresh" button
    Then I should see "staff_u:s0-s0:c0.c1023" in the "selinux-usermaps-tab-settings-textbox-ipaselinuxuser" textbox

  @test
  Scenario: Saving a SELinux user outside the ordering list is rejected
    # The failing command sits inside a batch that answers HTTP 200
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule1" page

    When I type in the "selinux-usermaps-tab-settings-textbox-ipaselinuxuser" textbox text "foo:s0"
    And I click on the "selinux-usermaps-tab-settings-button-save" button
    Then I should see "save-error" alert

  @cleanup
  Scenario: Cleanup: delete selinuxrule1
    Given I delete selinux user map "selinuxrule1"

  @seed
  Scenario: Seed: create a map and an HBAC rule
    Given selinux user map "selinuxrule2" exists
    And hbac rule "selinuxhbac1" exists

  @test
  Scenario: Assign an HBAC rule to a map with no members
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule2" page

    When I select "selinuxhbac1" option in the "selinux-usermaps-tab-settings-dropdown-seealso-dropdown" selector
    And I click on the "selinux-usermaps-tab-settings-button-save" button
    Then I should see "save-success" alert

    When I click on the "selinux-usermaps-tab-settings-button-refresh" button
    Then I should see "selinuxhbac1" option in the "selinux-usermaps-tab-settings-dropdown-seealso-dropdown" selector

  @cleanup
  Scenario: Cleanup: delete selinuxrule2 and its HBAC rule
    Given I delete selinux user map "selinuxrule2"
    And I delete hbac rule "selinuxhbac1"

  @seed
  Scenario: Seed: create the map used by the user member tests
    Given selinux user map "selinuxrule3" exists

  @test
  Scenario: Add a user to the User category
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule3" page

    When I click on the "selinux-usermaps-tab-settings-tab-users" tab
    And I click on the "settings-button-add-user" button
    Then I should see "dual-list-modal" modal

    When I click on search link in dual list
    Then I should see "item-admin" dual list item on the left

    When I click on "item-admin" dual list item
    Then I should see "item-admin" dual list item selected

    When I click on the "dual-list-add-selected" button
    Then I should see "item-admin" dual list item on the right

    When I click on the "modal-button-add" button
    Then I should not see "dual-list-modal" modal
    And I should see "add-member-success" alert
    And I should see "admin" entry in the data table
    And I should see the "selinux-usermaps-tab-settings-tab-users" tab with count "1"

  @test
  Scenario: Remove a user from the User category
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule3" page

    When I click on the "selinux-usermaps-tab-settings-tab-users" tab
    Then I should see "admin" entry in the data table

    When I select entry "admin" in the settings data table "user"
    And I click on the "settings-button-delete-user" button
    Then I should see "remove-selinux-usermap-members-modal" modal
    And I should see "admin" entry in the data table

    When I click on the "modal-button-delete" button
    Then I should see "remove-member-success" alert
    And I should not see "admin" entry in the data table
    And I should see the "selinux-usermaps-tab-settings-tab-users" tab with count "0"

  @test
  Scenario: Cancel adding a user to the User category
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule3" page

    When I click on the "selinux-usermaps-tab-settings-tab-users" tab
    And I click on the "settings-button-add-user" button
    Then I should see "dual-list-modal" modal

    When I click on search link in dual list
    Then I should see "item-admin" dual list item on the left

    When I click on "item-admin" dual list item
    And I click on the "dual-list-add-selected" button
    Then I should see "item-admin" dual list item on the right

    When I click on the "modal-button-cancel" button
    Then I should not see "dual-list-modal" modal
    And I should not see "admin" entry in the data table
    And I should see the "selinux-usermaps-tab-settings-tab-users" tab with count "0"

  @test
  Scenario: Add a user group to the User category
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule3" page

    When I click on the "selinux-usermaps-tab-settings-tab-groups" tab
    And I click on the "settings-button-add-group" button
    Then I should see "dual-list-modal" modal

    When I click on search link in dual list
    Then I should see "item-admins" dual list item on the left

    When I click on "item-admins" dual list item
    And I click on the "dual-list-add-selected" button
    Then I should see "item-admins" dual list item on the right

    When I click on the "modal-button-add" button
    Then I should not see "dual-list-modal" modal
    And I should see "add-member-success" alert
    And I should see "admins" entry in the data table
    And I should see the "selinux-usermaps-tab-settings-tab-groups" tab with count "1"

  @test
  Scenario: Remove a user group from the User category
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule3" page

    When I click on the "selinux-usermaps-tab-settings-tab-groups" tab
    Then I should see "admins" entry in the data table

    When I select entry "admins" in the settings data table "group"
    And I click on the "settings-button-delete-group" button
    Then I should see "remove-selinux-usermap-members-modal" modal

    When I click on the "modal-button-delete" button
    Then I should see "remove-member-success" alert
    And I should not see "admins" entry in the data table

  @cleanup
  Scenario: Cleanup: delete selinuxrule3
    Given I delete selinux user map "selinuxrule3"

  @seed
  Scenario: Seed: create a map that already has a user
    Given selinux user map "selinuxrule4" exists
    And I have user "admin" in selinux user map "selinuxrule4"

  @test
  Scenario: Setting the User category to Anyone clears the assigned members
    # The server refuses the category while members remain, so the save has
    # to remove them first
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule4" page

    When I click on the "selinux-usermaps-tab-settings-tab-users" tab
    Then I should see "admin" entry in the data table

    When I click on the "selinux-usermaps-tab-settings-checkbox-usercategory" checkbox
    Then I should see the "selinux-usermaps-tab-settings-checkbox-usercategory" checkbox is checked
    And I should not see "selinux-usermaps-tab-settings-tab-users" tab
    And I should not see "selinux-usermaps-tab-settings-tab-groups" tab

    When I click on the "selinux-usermaps-tab-settings-button-save" button
    Then I should see "save-success" alert

    When I click on the "selinux-usermaps-tab-settings-button-refresh" button
    Then I should see the "selinux-usermaps-tab-settings-checkbox-usercategory" checkbox is checked
    And I should not see "selinux-usermaps-tab-settings-tab-users" tab

  @test
  Scenario: Unsetting the User category brings the member tabs back
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule4" page

    Then I should see the "selinux-usermaps-tab-settings-checkbox-usercategory" checkbox is checked

    When I click on the "selinux-usermaps-tab-settings-checkbox-usercategory" checkbox
    Then I should see the "selinux-usermaps-tab-settings-checkbox-usercategory" checkbox is unchecked
    And I should see "selinux-usermaps-tab-settings-tab-users" tab
    And I should see "selinux-usermaps-tab-settings-tab-groups" tab

    When I click on the "selinux-usermaps-tab-settings-button-save" button
    Then I should see "save-success" alert

  @cleanup
  Scenario: Cleanup: delete selinuxrule4
    Given I delete selinux user map "selinuxrule4"

  @seed
  Scenario: Seed: create the map and host used by the host member tests
    Given selinux user map "selinuxrule5" exists
    And host "selinuxhost1.ipa.test" exists

  @test
  Scenario: Add a host to the Host category
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule5" page

    When I click on the "selinux-usermaps-tab-settings-tab-hosts" tab
    And I click on the "settings-button-add-host" button
    Then I should see "dual-list-modal" modal

    When I click on search link in dual list
    Then I should see "item-selinuxhost1.ipa.test" dual list item on the left

    When I click on "item-selinuxhost1.ipa.test" dual list item
    And I click on the "dual-list-add-selected" button
    Then I should see "item-selinuxhost1.ipa.test" dual list item on the right

    When I click on the "modal-button-add" button
    Then I should not see "dual-list-modal" modal
    And I should see "add-member-success" alert
    And I should see "selinuxhost1.ipa.test" entry in the data table
    And I should see the "selinux-usermaps-tab-settings-tab-hosts" tab with count "1"

  @test
  Scenario: Remove a host from the Host category
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule5" page

    When I click on the "selinux-usermaps-tab-settings-tab-hosts" tab
    Then I should see "selinuxhost1.ipa.test" entry in the data table

    When I select entry "selinuxhost1.ipa.test" in the settings data table "host"
    And I click on the "settings-button-delete-host" button
    Then I should see "remove-selinux-usermap-members-modal" modal

    When I click on the "modal-button-delete" button
    Then I should see "remove-member-success" alert
    And I should not see "selinuxhost1.ipa.test" entry in the data table

  @cleanup
  Scenario: Cleanup: delete selinuxrule5 and its host
    Given I delete selinux user map "selinuxrule5"
    And I delete host "selinuxhost1.ipa.test"

  @seed
  Scenario: Seed: create a map that already has a host
    Given selinux user map "selinuxrule7" exists
    And host "selinuxhost2.ipa.test" exists
    And I have host "selinuxhost2.ipa.test" in selinux user map "selinuxrule7"

  @test
  Scenario: Setting the Host category to Any host clears the assigned members
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule7" page

    When I click on the "selinux-usermaps-tab-settings-tab-hosts" tab
    Then I should see "selinuxhost2.ipa.test" entry in the data table

    When I click on the "selinux-usermaps-tab-settings-checkbox-hostcategory" checkbox
    Then I should see the "selinux-usermaps-tab-settings-checkbox-hostcategory" checkbox is checked
    And I should not see "selinux-usermaps-tab-settings-tab-hosts" tab
    And I should not see "selinux-usermaps-tab-settings-tab-hostgroups" tab

    When I click on the "selinux-usermaps-tab-settings-button-save" button
    Then I should see "save-success" alert

    When I click on the "selinux-usermaps-tab-settings-button-refresh" button
    Then I should see the "selinux-usermaps-tab-settings-checkbox-hostcategory" checkbox is checked

  @test
  Scenario: Unsetting the Host category brings the member tabs back
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule7" page

    When I click on the "selinux-usermaps-tab-settings-checkbox-hostcategory" checkbox
    Then I should see the "selinux-usermaps-tab-settings-checkbox-hostcategory" checkbox is unchecked
    And I should see "selinux-usermaps-tab-settings-tab-hosts" tab
    And I should see "selinux-usermaps-tab-settings-tab-hostgroups" tab

    When I click on the "selinux-usermaps-tab-settings-button-save" button
    Then I should see "save-success" alert

  @cleanup
  Scenario: Cleanup: delete selinuxrule7 and its host
    Given I delete selinux user map "selinuxrule7"
    And I delete host "selinuxhost2.ipa.test"

  # Rejected by the server inside a batch that still answers HTTP 200

  @seed
  Scenario: Seed: create a map that already has an HBAC rule
    Given selinux user map "selinuxrule8" exists
    And hbac rule "selinuxhbac2" exists
    And selinux user map "selinuxrule8" has hbac rule "selinuxhbac2"

  @test
  Scenario: Adding a user to a map with an HBAC rule is rejected
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule8" page

    When I click on the "selinux-usermaps-tab-settings-tab-users" tab
    And I click on the "settings-button-add-user" button
    Then I should see "dual-list-modal" modal

    When I click on search link in dual list
    Then I should see "item-admin" dual list item on the left

    When I click on "item-admin" dual list item
    And I click on the "dual-list-add-selected" button
    Then I should see "item-admin" dual list item on the right

    When I click on the "modal-button-add" button
    Then I should see "add-member-error" alert
    And I should not see "admin" entry in the data table

  @cleanup
  Scenario: Cleanup: delete selinuxrule8 and its HBAC rule
    Given I delete selinux user map "selinuxrule8"
    And I delete hbac rule "selinuxhbac2"

  @seed
  Scenario: Seed: create a map that already has a user
    Given selinux user map "selinuxrule9" exists
    And hbac rule "selinuxhbac3" exists
    And I have user "admin" in selinux user map "selinuxrule9"

  @test
  Scenario: Setting an HBAC rule on a map that has a user is rejected
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule9" page

    When I select "selinuxhbac3" option in the "selinux-usermaps-tab-settings-dropdown-seealso-dropdown" selector
    And I click on the "selinux-usermaps-tab-settings-button-save" button
    Then I should see "save-error" alert

  @cleanup
  Scenario: Cleanup: delete selinuxrule9 and its HBAC rule
    Given I delete selinux user map "selinuxrule9"
    And I delete hbac rule "selinuxhbac3"

  @seed
  Scenario: Seed: create a map that applies to anyone
    Given selinux user map "selinuxrule10" exists
    And selinux user map "selinuxrule10" applies to anyone

  @test
  Scenario: The member tabs are hidden while the User category is Anyone
    # The server would reject an add, so the UI must not offer the tables
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule10" page

    Then I should see the "selinux-usermaps-tab-settings-checkbox-usercategory" checkbox is checked
    And I should not see "selinux-usermaps-tab-settings-tab-users" tab
    And I should not see "selinux-usermaps-tab-settings-tab-groups" tab

  @cleanup
  Scenario: Cleanup: delete selinuxrule10
    Given I delete selinux user map "selinuxrule10"

  # The four member tables share one component, so the users table stands in

  @seed
  Scenario: Seed: create a map with enough users to paginate
    Given selinux user map "selinuxrule12" exists
    And User "selinuxuser1" "Test" "One" exists and is using password "Secret123"
    And User "selinuxuser2" "Test" "Two" exists and is using password "Secret123"
    And User "selinuxuser3" "Test" "Three" exists and is using password "Secret123"
    And User "selinuxuser4" "Test" "Four" exists and is using password "Secret123"
    And User "selinuxuser5" "Test" "Five" exists and is using password "Secret123"
    And User "selinuxuser6" "Test" "Six" exists and is using password "Secret123"
    And I have user "selinuxuser1" in selinux user map "selinuxrule12"
    And I have user "selinuxuser2" in selinux user map "selinuxrule12"
    And I have user "selinuxuser3" in selinux user map "selinuxrule12"
    And I have user "selinuxuser4" in selinux user map "selinuxrule12"
    And I have user "selinuxuser5" in selinux user map "selinuxrule12"
    And I have user "selinuxuser6" in selinux user map "selinuxrule12"

  @test
  Scenario: Search filters the members table
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule12" page

    When I click on the "selinux-usermaps-tab-settings-tab-users" tab
    Then I should see "selinuxuser1" entry in the data table

    When I search for "selinuxuser3" in the settings data table "user"
    Then I should see "selinuxuser3" entry in the data table
    And I should not see "selinuxuser1" entry in the data table

    When I clear the search in the settings data table "user"
    Then I should see "selinuxuser1" entry in the data table

  @test
  Scenario: The members table paginates beyond the first page
    # Six members against a default of five per page
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule12" page

    When I click on the "selinux-usermaps-tab-settings-tab-users" tab
    Then I should see "selinuxuser1" entry in the data table
    And I should not see "selinuxuser6" entry in the data table

    When I go to the next page in the settings data table "user"
    Then I should see "selinuxuser6" entry in the data table
    And I should not see "selinuxuser1" entry in the data table

    When I go to the previous page in the settings data table "user"
    Then I should see "selinuxuser1" entry in the data table

  @test
  Scenario: Searching the members table resets the page and the selection
    Given I am logged in as admin
    And I am on "selinux-user-maps/selinuxrule12" page

    When I click on the "selinux-usermaps-tab-settings-tab-users" tab
    And I select entry "selinuxuser1" in the settings data table "user"
    Then I should see "selinuxuser1" entry selected in the data table
    And I should see the "settings-button-delete-user" button is enabled

    When I clear the search in the settings data table "user"
    And I search for "selinuxuser2" in the settings data table "user"
    Then I should see "selinuxuser2" entry in the data table
    And I should see the "settings-button-delete-user" button is disabled

  @cleanup
  Scenario: Cleanup: delete selinuxrule12 and its users
    Given I delete selinux user map "selinuxrule12"
    And I delete user "selinuxuser1"
    And I delete user "selinuxuser2"
    And I delete user "selinuxuser3"
    And I delete user "selinuxuser4"
    And I delete user "selinuxuser5"
    And I delete user "selinuxuser6"
