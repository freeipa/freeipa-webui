import React, { useEffect, useState } from "react";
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
import IpaTextInput from "src/components/Form/IpaTextInput";
import IpaDropdownSearch from "src/components/Form/IpaDropdownSearch";
// Layouts
import TitleLayout from "src/components/layouts/TitleLayout";
import HelpTextWithIconLayout from "src/components/layouts/HelpTextWithIconLayout";

import TabLayout from "src/components/layouts/TabLayout";
// SELinux user map sections and tables
import SELinuxUserMapsCategorySection from "./SELinuxUserMapsCategorySection";
import SELinuxUserMapsMemberTable from "./SELinuxUserMapsMemberTable";
// Utils
import { asRecord } from "../../utils/selinuxUserMapUtils";
import { API_VERSION_BACKUP } from "src/utils/utils";
// Redux
import { useAppDispatch, useAppSelector } from "src/store/hooks";
// Hooks
import { addAlert } from "src/store/Global/alerts-slice";
import useUpdateRoute from "src/hooks/useUpdateRoute";
import useContextualHelpTopic from "src/hooks/useContextualHelpTopic";
import { toggleHelpPanel } from "src/store/Global/contextual-help-slice";
// Data types
import { SELinuxUserMap } from "../../utils/datatypes/globalDataTypes";
import { Metadata } from "src/services/types/metadata";
// Icons
import { OutlinedQuestionCircleIcon } from "@patternfly/react-icons";
// RPC
import { GenericPayload, useSearchEntriesMutation } from "src/services/rpc";
import {
  getBatchError,
  useSaveAndCleanSelinuxUserMapMutation,
  AllowAllPayload,
} from "src/services/rpcSelinuxUserMaps";

interface PropsToSettings {
  selinuxUserMap: Partial<SELinuxUserMap>;
  originalSelinuxUserMap: Partial<SELinuxUserMap>;
  metadata: Metadata;
  onSelinuxUserMapChange: (selinuxUserMap: Partial<SELinuxUserMap>) => void;
  onRefresh: () => void;
  isModified: boolean;
  isDataLoading?: boolean;
  modifiedValues: () => Partial<SELinuxUserMap>;
}

const SELinuxUserMapsSettings = (props: PropsToSettings) => {
  const dispatch = useAppDispatch();
  useContextualHelpTopic("selinux-user-maps-settings");

  const apiVersion = useAppSelector(
    (state) => state.global.environment.api_version
  ) as string;

  // API
  const [saveSelinuxUserMap] = useSaveAndCleanSelinuxUserMapMutation();

  // 'seealso' points at an HBAC rule, so these really are HBAC rules and not
  // a leftover from the HBAC rules page
  const [hbacRules, setHbacRules] = useState<string[]>([]);
  const [retrieveHbacRules] = useSearchEntriesMutation({});

  const fetchHbacRules = (searchValue = "") => {
    retrieveHbacRules({
      searchValue,
      sizeLimit: 1000,
      apiVersion: apiVersion || API_VERSION_BACKUP,
      startIdx: 0,
      stopIdx: 1000,
      entryType: "hbacrule",
    } as GenericPayload).then((result) => {
      if ("data" in result) {
        const rulesResult = result.data?.result.results || [];
        const rulesCount = result.data?.result.count || 0;
        const rulesList: string[] = [];
        for (let i = 0; i < rulesCount; i++) {
          rulesList.push(rulesResult[i].result.cn[0]);
        }
        setHbacRules(rulesList);
      }
    });
  };

  useEffect(() => {
    fetchHbacRules();
  }, []);

  // Update current route data to Redux and highlight the current page in the Nav bar
  useUpdateRoute({ pathname: "selinux-user-maps", noBreadcrumb: true });

  const [cn, setCn] = useState<string>("");
  const [memberUsers, setMemberUsers] = useState<string[]>([]);
  const [memberGroups, setMemberGroups] = useState<string[]>([]);
  const [memberHosts, setMemberHosts] = useState<string[]>([]);
  const [memberHostGroups, setMemberHostGroups] = useState<string[]>([]);

  React.useEffect(() => {
    setCn(props.selinuxUserMap.cn ? props.selinuxUserMap.cn : "");
    if (props.selinuxUserMap.memberuser_user) {
      setMemberUsers(props.selinuxUserMap.memberuser_user);
    }
    if (props.selinuxUserMap.memberuser_group) {
      setMemberGroups(props.selinuxUserMap.memberuser_group);
    }
    if (props.selinuxUserMap.memberhost_host) {
      setMemberHosts(props.selinuxUserMap.memberhost_host);
    }
    if (props.selinuxUserMap.memberhost_hostgroup) {
      setMemberHostGroups(props.selinuxUserMap.memberhost_hostgroup);
    }
  }, [props.selinuxUserMap]);

  // Tabs
  const [userTabKey, setUserTabKey] = useState(0);
  const [hostTabKey, setHostTabKey] = useState(0);

  // Get 'ipaObject' and 'recordOnChange' to use in 'IpaTextInput'
  const { ipaObject, recordOnChange } = asRecord(
    props.selinuxUserMap,
    props.onSelinuxUserMapChange
  );

  // A category is being cleared when it differs from the saved value and is
  // now empty; the add command then has to unset it server-side first.
  const isCategoryBeingUnset = (category: "usercategory" | "hostcategory") =>
    ipaObject[category] !== props.originalSelinuxUserMap[category] &&
    ipaObject[category] === "";

  // Props shared by every member table on this page
  const commonMemberTableProps = {
    id: cn,
    onRefresh: props.onRefresh,
  };

  // Props shared by every category section on this page
  const commonCategorySectionProps = {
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
      modifiedValues,
    } as AllowAllPayload;
    setSaving(true);

    saveSelinuxUserMap(payload).then((response) => {
      if ("data" in response) {
        // 'selinuxusermap_mod' can reject a value, an SELinux user missing
        // from the ordering list for instance, while the batch itself still
        // answers 200. The individual command results decide whether the
        // save worked, the outer 'result' is populated either way.
        const errorMessage = getBatchError(response.data);
        if (errorMessage !== null) {
          dispatch(
            addAlert({
              name: "save-error",
              title: errorMessage,
              variant: "danger",
            })
          );
          props.onRefresh();
        } else {
          dispatch(
            addAlert({
              name: "save-success",
              title: "SELinux user map modified",
              variant: "success",
            })
          );
          setHostTabKey(0);
          setUserTabKey(0);
          props.onRefresh();
        }
        setSaving(false);
      }
    });
  };

  // 'Revert' handler method
  const onRevert = () => {
    props.onSelinuxUserMapChange(props.originalSelinuxUserMap);
    dispatch(
      addAlert({
        name: "revert-success",
        title: "SELinux user map data reverted",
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
          data-cy="selinux-usermaps-tab-settings-button-refresh"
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
          data-cy="selinux-usermaps-tab-settings-button-revert"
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
          data-cy="selinux-usermaps-tab-settings-button-save"
          isDisabled={!props.isModified || isSaving}
          type="submit"
          form="selinux-usermaps-settings-form"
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
              <JumpLinksItem key={0} href="#selinuxusermap-settings">
                General
              </JumpLinksItem>
              <JumpLinksItem key={1} href="#usercategory">
                User
              </JumpLinksItem>
              <JumpLinksItem key={2} href="#hostcategory">
                Host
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
                id="selinuxusermap-settings"
                text="General"
              />
              <Form
                className="pf-v6-u-mt-sm pf-v6-u-mb-lg pf-v6-u-mr-md"
                id="selinux-usermaps-settings-form"
                onSubmit={onSave}
              >
                <FormGroup label="Rule name" fieldId="cn">
                  <IpaTextInput
                    dataCy="selinux-usermaps-tab-settings-textbox-cn"
                    name="cn"
                    ariaLabel="Rule name"
                    ipaObject={ipaObject}
                    onChange={recordOnChange}
                    objectName="selinuxusermap"
                    metadata={props.metadata}
                    readOnly
                  />
                </FormGroup>
                <FormGroup label="Description" fieldId="description">
                  <IpaTextArea
                    dataCy="selinux-usermaps-tab-settings-textbox-description"
                    name="description"
                    ipaObject={ipaObject}
                    onChange={recordOnChange}
                    objectName="selinuxusermap"
                    metadata={props.metadata}
                  />
                </FormGroup>
                <FormGroup
                  label="SELinux user"
                  fieldId="ipaselinuxuser"
                  isRequired
                >
                  <IpaTextInput
                    dataCy="selinux-usermaps-tab-settings-textbox-ipaselinuxuser"
                    name="ipaselinuxuser"
                    ariaLabel="SELinux user"
                    ipaObject={ipaObject}
                    onChange={recordOnChange}
                    objectName="selinuxusermap"
                    metadata={props.metadata}
                  />
                </FormGroup>
                <FormGroup label="HBAC rule" fieldId="seealso">
                  <IpaDropdownSearch
                    dataCy="selinux-usermaps-tab-settings-dropdown-seealso"
                    id="seealso"
                    name="seealso"
                    options={hbacRules}
                    ipaObject={ipaObject}
                    setIpaObject={recordOnChange}
                    objectName="selinuxusermap"
                    metadata={props.metadata}
                    onSearch={fetchHbacRules}
                    allowEmpty
                  />
                </FormGroup>
              </Form>
              <SELinuxUserMapsCategorySection
                {...commonCategorySectionProps}
                id="usercategory"
                title="User"
                categoryName="usercategory"
                categoryLabel="Anyone"
                checkboxDataCy="selinux-usermaps-tab-settings-checkbox-usercategory"
                headingClassName="pf-v6-u-mt-lg"
                activeTabKey={userTabKey}
                onTabSelect={setUserTabKey}
                tabs={[
                  {
                    key: 0,
                    name: "users",
                    dataCy: "selinux-usermaps-tab-settings-tab-users",
                    title: "Users",
                    members: memberUsers,
                    content: (
                      <SELinuxUserMapsMemberTable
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
                    dataCy: "selinux-usermaps-tab-settings-tab-groups",
                    title: "User groups",
                    members: memberGroups,
                    content: (
                      <SELinuxUserMapsMemberTable
                        {...commonMemberTableProps}
                        from="group"
                        fromLabel="User group"
                        members={memberGroups}
                        unsetCategory={isCategoryBeingUnset("usercategory")}
                      />
                    ),
                  },
                ]}
              />
              <SELinuxUserMapsCategorySection
                {...commonCategorySectionProps}
                id="hostcategory"
                title="Host"
                categoryName="hostcategory"
                categoryLabel="Any host"
                checkboxDataCy="selinux-usermaps-tab-settings-checkbox-hostcategory"
                activeTabKey={hostTabKey}
                onTabSelect={setHostTabKey}
                tabs={[
                  {
                    key: 0,
                    name: "memberHosts",
                    dataCy: "selinux-usermaps-tab-settings-tab-hosts",
                    title: "Hosts",
                    members: memberHosts,
                    content: (
                      <SELinuxUserMapsMemberTable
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
                    dataCy: "selinux-usermaps-tab-settings-tab-hostgroups",
                    title: "Host groups",
                    members: memberHostGroups,
                    content: (
                      <SELinuxUserMapsMemberTable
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
            </Flex>
          </SidebarContent>
        </Sidebar>
      </TabLayout>
    </>
  );
};

export default SELinuxUserMapsSettings;
