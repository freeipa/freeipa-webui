import React, { useState } from "react";
// PatternFly
import {
  Button,
  Flex,
  Form,
  FormGroup,
  JumpLinks,
  JumpLinksItem,
  Sidebar,
  SidebarPanel,
  SidebarContent,
} from "@patternfly/react-core";
// Forms
import IpaTextArea from "src/components/Form/IpaTextArea";
// Layouts
import TitleLayout from "src/components/layouts/TitleLayout";
import HelpTextWithIconLayout from "src/components/layouts/HelpTextWithIconLayout";
import RuleCategorySection from "src/components/layouts/RuleCategorySection";

import TabLayout from "src/components/layouts/TabLayout";
// Utils
import { asRecord } from "../../utils/hostUtils";
// Redux
import { useAppDispatch } from "src/store/hooks";
// Hooks
import { addAlert } from "src/store/Global/alerts-slice";
import useUpdateRoute from "src/hooks/useUpdateRoute";
import useContextualHelpTopic from "src/hooks/useContextualHelpTopic";
import { toggleHelpPanel } from "src/store/Global/contextual-help-slice";
// Data types
import { HBACRule, Metadata } from "../../utils/datatypes/globalDataTypes";
// Tables
import RuleMemberTable from "src/components/tables/RuleMemberTable";
// Icons
import { OutlinedQuestionCircleIcon } from "@patternfly/react-icons";
// RPC
import { ErrorResult } from "src/services/rpc";
import {
  useSaveAndCleanHbacRuleMutation,
  useAddMembersToHbacRuleMutation,
  useRemoveMembersFromHbacRuleMutation,
  AllowAllPayload,
} from "src/services/rpcHBACRules";

interface PropsToSettings {
  rule: Partial<HBACRule>;
  originalRule: Partial<HBACRule>;
  metadata: Metadata;
  onRuleChange: (rule: Partial<HBACRule>) => void;
  onRefresh: () => void;
  isModified: boolean;
  isDataLoading?: boolean;
  modifiedValues: () => Partial<HBACRule>;
  onResetValues: () => void;
}

const HBACRulesSettings = (props: PropsToSettings) => {
  const dispatch = useAppDispatch();
  useContextualHelpTopic("hbac-rules-settings");

  // Contextual help panel

  // API
  const [saveRule] = useSaveAndCleanHbacRuleMutation();
  const [addMembers] = useAddMembersToHbacRuleMutation();
  const [removeMembers] = useRemoveMembersFromHbacRuleMutation();

  // Update current route data to Redux and highlight the current page in the Nav bar
  useUpdateRoute({ pathname: "hbac-rules", noBreadcrumb: true });

  const [cn, setRuleName] = useState<string>("");
  const [memberUsers, setMemberUsers] = useState<string[]>([]);
  const [memberGroups, setMemberGroups] = useState<string[]>([]);
  const [memberHosts, setMemberHosts] = useState<string[]>([]);
  const [memberHostGroups, setMemberHostGroups] = useState<string[]>([]);
  const [memberServices, setMemberServices] = useState<string[]>([]);
  const [memberServiceGroups, setMemberServiceGroups] = useState<string[]>([]);

  React.useEffect(() => {
    // Process the member users and hosts
    setRuleName(props.rule.cn ? props.rule.cn : "");
    if (props.rule.memberuser_user) {
      setMemberUsers(props.rule.memberuser_user);
    }
    if (props.rule.memberuser_group) {
      setMemberGroups(props.rule.memberuser_group);
    }
    if (props.rule.memberhost_host) {
      setMemberHosts(props.rule.memberhost_host);
    }
    if (props.rule.memberhost_hostgroup) {
      setMemberHostGroups(props.rule.memberhost_hostgroup);
    }
    if (props.rule.memberservice_hbacsvc) {
      setMemberServices(props.rule.memberservice_hbacsvc);
    }
    if (props.rule.memberservice_hbacsvcgroup) {
      setMemberServiceGroups(props.rule.memberservice_hbacsvcgroup);
    }
  }, [props.rule]);

  // Tabs
  const [userTabKey, setUserTabKey] = useState(0);
  const [hostTabKey, setHostTabKey] = useState(0);
  const [srvTabKey, setSrvTabKey] = useState(0);

  // Get 'ipaObject' and 'recordOnChange' to use in 'IpaTextInput'
  const { ipaObject, recordOnChange } = asRecord(
    props.rule,
    props.onRuleChange
  );

  // A category is being cleared when it differs from the saved value and is
  // now empty; the add command then has to unset it server-side first.
  const isCategoryBeingUnset = (
    category: "usercategory" | "hostcategory" | "servicecategory"
  ) =>
    ipaObject[category] !== props.originalRule[category] &&
    ipaObject[category] === "";

  // Props shared by every member table on this page
  const commonMemberTableProps = {
    id: cn,
    onRefresh: props.onRefresh,
    entityLabel: "HBAC rule",
    removeModalDataCy: "remove-hbac-rule-members-modal",
    onAddMembers: addMembers,
    onRemoveMembers: removeMembers,
  };

  // Props shared by every category section on this page
  const commonCategorySectionProps = {
    objectName: "hbacrule",
    metadata: props.metadata,
    ipaObject,
    recordOnChange,
  };

  const [isSaving, setSaving] = useState(false);

  // 'Save' handler method
  const onSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const modifiedValues = props.modifiedValues();
    const payload = {
      groupName: cn,
      users: memberUsers,
      groups: memberGroups,
      hosts: memberHosts,
      hostgroups: memberHostGroups,
      services: memberServices,
      servicegroups: memberServiceGroups,
      modifiedValues,
    } as AllowAllPayload;
    setSaving(true);

    saveRule(payload).then((response) => {
      if ("data" in response) {
        if (response.data?.result) {
          // Show toast notification: success
          dispatch(
            addAlert({
              name: "save-success",
              title: "HBAC rule modified",
              variant: "success",
            })
          );
          setHostTabKey(0);
          setUserTabKey(0);
          setSrvTabKey(0);
          props.onRefresh();
        } else if (response.data?.error) {
          // Show toast notification: error
          const errorMessage = response.data.error as ErrorResult;
          dispatch(
            addAlert({
              name: "save-error",
              title: errorMessage.message,
              variant: "danger",
            })
          );
          // Reset values. Disable 'revert' and 'save' buttons
          props.onResetValues();
        }
        setSaving(false);
      }
    });
  };

  // 'Revert' handler method
  const onRevert = () => {
    props.onRuleChange(props.originalRule);
    dispatch(
      addAlert({
        name: "revert-success",
        title: "HBAC rule data reverted",
        variant: "success",
      })
    );
  };

  // Toolbar
  const toolbarFields = [
    {
      key: 0,
      element: (
        <Button
          variant="secondary"
          data-cy="hbac-rules-tab-settings-button-refresh"
          onClick={props.onRefresh}
        >
          Refresh
        </Button>
      ),
    },
    {
      key: 1,
      element: (
        <Button
          variant="secondary"
          data-cy="hbac-rules-tab-settings-button-revert"
          isDisabled={!props.isModified}
          onClick={onRevert}
        >
          Revert
        </Button>
      ),
    },
    {
      key: 2,
      element: (
        <Button
          variant="primary"
          data-cy="hbac-rules-tab-settings-button-save"
          isDisabled={!props.isModified || isSaving}
          type="submit"
          form="hbac-rules-settings-form"
          isLoading={isSaving}
          spinnerAriaValueText="Saving"
          spinnerAriaLabel="Saving"
        >
          {isSaving ? "Saving" : "Save"}
        </Button>
      ),
    },
  ];

  // Render component
  return (
    <>
      <TabLayout id="settings-page" toolbarItems={toolbarFields}>
        <Sidebar isPanelRight>
          <SidebarPanel variant="sticky">
            <HelpTextWithIconLayout
              textContent="Help"
              icon={
                <OutlinedQuestionCircleIcon className="pf-v6-u-primary-color-100 pf-v6-u-mr-sm" />
              }
              onClick={() => dispatch(toggleHelpPanel())}
            />
            <JumpLinks
              isVertical
              label="Jump to section"
              scrollableSelector="#settings-page"
              expandable={{ default: "expandable", md: "nonExpandable" }}
            >
              <JumpLinksItem key={0} href="#hbacrule-settings">
                Settings
              </JumpLinksItem>
              <JumpLinksItem key={1} href="#usercategory">
                Who the rule applies to
              </JumpLinksItem>
              <JumpLinksItem key={2} href="#hostcategory">
                Gives access to
              </JumpLinksItem>
              <JumpLinksItem key={3} href="#servicecategory">
                Via the following services
              </JumpLinksItem>
            </JumpLinks>
          </SidebarPanel>
          <SidebarContent className="pf-v6-u-mr-xl">
            <Flex
              direction={{ default: "column" }}
              flex={{ default: "flex_1" }}
            >
              <TitleLayout
                key={0}
                headingLevel="h1"
                id="hbacrule-settings"
                text="HBAC rule settings"
              />
              <Form
                className="pf-v6-u-mt-sm pf-v6-u-mb-lg pf-v6-u-mr-md"
                id="hbac-rules-settings-form"
                onSubmit={onSave}
              >
                <FormGroup label="Description" fieldId="description">
                  <IpaTextArea
                    dataCy="hbac-rules-tab-settings-textbox-description"
                    name="description"
                    ipaObject={ipaObject}
                    onChange={recordOnChange}
                    objectName="hbacrule"
                    metadata={props.metadata}
                  />
                </FormGroup>
              </Form>
              <RuleCategorySection
                {...commonCategorySectionProps}
                id="usercategory"
                title="Who the rule applies to"
                categoryName="usercategory"
                categoryLabel="Allow anyone"
                checkboxDataCy="hbac-rules-tab-settings-checkbox-usercategory"
                headingClassName="pf-v6-u-mt-lg"
                activeTabKey={userTabKey}
                onTabSelect={setUserTabKey}
                tabs={[
                  {
                    key: 0,
                    name: "users",
                    dataCy: "hbac-rules-tab-settings-tab-users",
                    title: "Users",
                    members: memberUsers,
                    content: (
                      <RuleMemberTable
                        {...commonMemberTableProps}
                        from="user"
                        members={memberUsers}
                        unsetCategory={isCategoryBeingUnset("usercategory")}
                      />
                    ),
                  },
                  {
                    key: 1,
                    name: "groups",
                    dataCy: "hbac-rules-tab-settings-tab-groups",
                    title: "Groups",
                    members: memberGroups,
                    content: (
                      <RuleMemberTable
                        {...commonMemberTableProps}
                        from="group"
                        members={memberGroups}
                        unsetCategory={isCategoryBeingUnset("usercategory")}
                      />
                    ),
                  },
                ]}
              />
              <RuleCategorySection
                {...commonCategorySectionProps}
                id="hostcategory"
                title="Gives access to"
                categoryName="hostcategory"
                categoryLabel="Any host"
                checkboxDataCy="hbac-rules-tab-settings-checkbox-hostcategory"
                activeTabKey={hostTabKey}
                onTabSelect={setHostTabKey}
                tabs={[
                  {
                    key: 0,
                    name: "memberHosts",
                    dataCy: "hbac-rules-tab-settings-tab-hosts",
                    title: "Hosts",
                    members: memberHosts,
                    content: (
                      <RuleMemberTable
                        {...commonMemberTableProps}
                        from="host"
                        members={memberHosts}
                        unsetCategory={isCategoryBeingUnset("hostcategory")}
                      />
                    ),
                  },
                  {
                    key: 1,
                    name: "memberHostGroups",
                    dataCy: "hbac-rules-tab-settings-tab-hostgroups",
                    title: "Host groups",
                    members: memberHostGroups,
                    content: (
                      <RuleMemberTable
                        {...commonMemberTableProps}
                        from="hostgroup"
                        fromLabel="Host group"
                        members={memberHostGroups}
                        unsetCategory={isCategoryBeingUnset("hostcategory")}
                      />
                    ),
                  },
                ]}
              />
              <RuleCategorySection
                {...commonCategorySectionProps}
                id="servicecategory"
                title="Via the following services"
                categoryName="servicecategory"
                categoryLabel="Any service"
                checkboxDataCy="hbac-rules-tab-settings-checkbox-servicecategory"
                activeTabKey={srvTabKey}
                onTabSelect={setSrvTabKey}
                tabs={[
                  {
                    key: 0,
                    name: "services",
                    dataCy: "hbac-rules-tab-settings-tab-services",
                    title: "Services",
                    members: memberServices,
                    content: (
                      <RuleMemberTable
                        {...commonMemberTableProps}
                        from="hbacsvc"
                        fromLabel="Service"
                        members={memberServices}
                        unsetCategory={isCategoryBeingUnset("servicecategory")}
                      />
                    ),
                  },
                  {
                    key: 1,
                    name: "servicegroups",
                    dataCy: "hbac-rules-tab-settings-tab-servicegroups",
                    title: "Service groups",
                    members: memberServiceGroups,
                    content: (
                      <RuleMemberTable
                        {...commonMemberTableProps}
                        from="hbacsvcgroup"
                        fromLabel="Service group"
                        members={memberServiceGroups}
                        unsetCategory={isCategoryBeingUnset("servicecategory")}
                      />
                    ),
                  },
                ]}
              />
            </Flex>
          </SidebarContent>
        </Sidebar>
      </TabLayout>
    </>
  );
};

export default HBACRulesSettings;
