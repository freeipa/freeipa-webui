import React from "react";
// PatternFly
import {
  Button,
  Flex,
  FlexItem,
  Form,
  FormGroup,
  Sidebar,
  SidebarContent,
  SidebarPanel,
} from "@patternfly/react-core";
// Icons
import { OutlinedQuestionCircleIcon } from "@patternfly/react-icons";
// React Router DOM
import { useNavigate } from "react-router";
// Data types
import { IpaServer } from "src/utils/datatypes/globalDataTypes";
import { Metadata } from "src/services/types/metadata";
// Redux
import { useAppDispatch } from "src/store/hooks";
// Hooks
import useUpdateRoute from "src/hooks/useUpdateRoute";
import useContextualHelpTopic from "src/hooks/useContextualHelpTopic";
import { toggleHelpPanel } from "src/store/Global/contextual-help-slice";
import { addAlert } from "src/store/Global/alerts-slice";
// Utils
import { asRecord } from "src/utils/ipaServerUtils";
// RPC
import { ErrorResult } from "src/services/rpc";
import {
  ServerModPayload,
  useServerDelMutation,
  useServerModMutation,
} from "src/services/rpcServer";
// Components
import IpaTextInput from "src/components/Form/IpaTextInput/IpaTextInput";
import IpaTextInputFromList from "src/components/Form/IpaTextInputFromList";
import IpaSelect from "src/components/Form/IpaSelect";
import IpaNumberInput from "src/components/Form/IpaNumberInput";
import IpaTextContentTable from "src/components/Form/IpaTextContentTable";
import TabLayout from "src/components/layouts/TabLayout";
import TitleLayout from "src/components/layouts/TitleLayout";
import HelpTextWithIconLayout from "src/components/layouts/HelpTextWithIconLayout";
import ConfirmationModal from "src/components/modals/ConfirmationModal";

interface PropsToIpaServersSettings {
  server: Partial<IpaServer>;
  originalServer: Partial<IpaServer>;
  metadata: Metadata;
  onServerChange: (server: Partial<IpaServer>) => void;
  onRefresh: () => void;
  isModified: boolean;
  isDataLoading?: boolean;
  modifiedValues: () => Partial<IpaServer>;
  onResetValues: () => void;
  locationOptions: string[];
  pathname: string;
}

const IpaServersSettings = (props: PropsToIpaServersSettings) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  useContextualHelpTopic("ipa-servers-settings");

  // Update current route data to Redux and highlight the current page in the Nav bar
  useUpdateRoute({ pathname: props.pathname, noBreadcrumb: true });

  const serverId = props.server.cn as string;

  const [isSaving, setIsSaving] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);

  const { ipaObject, recordOnChange } = asRecord(
    props.server,
    props.onServerChange
  );

  // API calls
  const [saveServer] = useServerModMutation();
  const [deleteServer] = useServerDelMutation();

  const onRevert = () => {
    props.onServerChange(props.originalServer);
    props.onRefresh();
    dispatch(
      addAlert({
        name: "revert-success",
        title: "Server data reverted",
        variant: "success",
      })
    );
  };

  const onSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const modifiedValues = props.modifiedValues();

    // Only location and service weight can be modified ('[]' clears the value)
    const payload: ServerModPayload = { cn: serverId };
    for (const key of ["ipalocation_location", "ipaserviceweight"] as const) {
      if (modifiedValues[key] !== undefined) {
        payload[key] =
          modifiedValues[key] === "" ? [] : String(modifiedValues[key]);
      }
    }

    setIsSaving(true);
    saveServer(payload)
      .then((response) => {
        if ("data" in response) {
          const data = response.data;
          if (data?.error) {
            dispatch(
              addAlert({
                name: "save-error",
                title: (data.error as ErrorResult).message,
                variant: "danger",
              })
            );
          } else if (data?.result) {
            dispatch(
              addAlert({
                name: "save-success",
                title: "Server '" + serverId + "' updated",
                variant: "success",
              })
            );
            // Refetch updates both current and original values
            props.onRefresh();
          }
        } else if ("error" in response) {
          dispatch(
            addAlert({
              name: "save-error",
              title: "Failed to update server '" + serverId + "'",
              variant: "danger",
            })
          );
        }
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  const onDelete = () => {
    setIsDeleting(true);
    deleteServer(serverId)
      .then((response) => {
        if ("data" in response) {
          const data = response.data;
          if (data?.error) {
            dispatch(
              addAlert({
                name: "delete-error",
                title: (data.error as ErrorResult).message,
                variant: "danger",
              })
            );
          } else if (data?.result) {
            dispatch(
              addAlert({
                name: "delete-success",
                title: "Server '" + serverId + "' deleted",
                variant: "success",
              })
            );
            setIsDeleteModalOpen(false);
            navigate("/" + props.pathname);
          }
        } else if ("error" in response) {
          dispatch(
            addAlert({
              name: "delete-error",
              title: "Failed to delete server '" + serverId + "'",
              variant: "danger",
            })
          );
        }
      })
      .finally(() => {
        setIsDeleting(false);
      });
  };

  const isBusy = isSaving || isDeleting || !!props.isDataLoading;

  // Toolbar
  const toolbarFields = [
    {
      key: 0,
      element: (
        <Button
          variant="secondary"
          data-cy="ipa-servers-tab-settings-button-refresh"
          onClick={props.onRefresh}
          isDisabled={isBusy}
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
          data-cy="ipa-servers-tab-settings-button-revert"
          isDisabled={!props.isModified || isBusy}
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
          data-cy="ipa-servers-tab-settings-button-save"
          isDisabled={!props.isModified || isBusy}
          isLoading={isSaving}
          type="submit"
          form="ipa-servers-settings-form"
        >
          Save
        </Button>
      ),
    },
    {
      key: 3,
      element: (
        <Button
          variant="danger"
          data-cy="ipa-servers-tab-settings-button-delete"
          isDisabled={isBusy}
          onClick={() => setIsDeleteModalOpen(true)}
        >
          Delete server
        </Button>
      ),
      toolbarItemAlignment: { default: "alignEnd" as const },
    },
  ];

  const deleteModalActions = [
    <Button
      key="delete-server"
      data-cy="ipa-servers-delete-modal-button-delete"
      variant="danger"
      type="submit"
      form="ipa-servers-delete-form"
      isLoading={isDeleting}
      isDisabled={isDeleting}
    >
      Delete
    </Button>,
    <Button
      key="cancel-delete-server"
      data-cy="ipa-servers-delete-modal-button-cancel"
      variant="link"
      onClick={() => setIsDeleteModalOpen(false)}
    >
      Cancel
    </Button>,
  ];

  return (
    <>
      <TabLayout id="settings-page" toolbarItems={toolbarFields}>
        <Sidebar isPanelRight>
          <SidebarPanel variant="sticky">
            <HelpTextWithIconLayout
              textContent="Help"
              onClick={() => dispatch(toggleHelpPanel())}
              icon={
                <OutlinedQuestionCircleIcon className="pf-v6-u-primary-color-100 pf-v6-u-mr-sm" />
              }
            />
          </SidebarPanel>
          <SidebarContent className="pf-v6-u-mr-xl">
            <TitleLayout
              id="server-settings"
              text="Server settings"
              headingLevel="h2"
              className="pf-v6-u-mt-lg pf-v6-u-mb-md"
            />
            <Flex direction={{ default: "column", lg: "row" }}>
              <FlexItem flex={{ default: "flex_1" }}>
                <Form
                  className="pf-v6-u-mb-lg"
                  id="ipa-servers-settings-form"
                  onSubmit={onSave}
                >
                  <FormGroup label="Server name" fieldId="cn">
                    <IpaTextInput
                      dataCy="ipa-servers-tab-settings-textbox-cn"
                      name="cn"
                      ariaLabel="Server name"
                      ipaObject={ipaObject}
                      onChange={recordOnChange}
                      objectName="server"
                      metadata={props.metadata}
                    />
                  </FormGroup>
                  <FormGroup
                    label="Min domain level"
                    fieldId="ipamindomainlevel"
                  >
                    <IpaTextInput
                      dataCy="ipa-servers-tab-settings-textbox-ipamindomainlevel"
                      name="ipamindomainlevel"
                      ariaLabel="Min domain level"
                      ipaObject={ipaObject}
                      onChange={recordOnChange}
                      objectName="server"
                      metadata={props.metadata}
                    />
                  </FormGroup>
                  <FormGroup
                    label="Max domain level"
                    fieldId="ipamaxdomainlevel"
                  >
                    <IpaTextInput
                      dataCy="ipa-servers-tab-settings-textbox-ipamaxdomainlevel"
                      name="ipamaxdomainlevel"
                      ariaLabel="Max domain level"
                      ipaObject={ipaObject}
                      onChange={recordOnChange}
                      objectName="server"
                      metadata={props.metadata}
                    />
                  </FormGroup>
                  <FormGroup
                    label="Managed suffixes"
                    fieldId="iparepltopomanagedsuffix_topologysuffix"
                  >
                    <IpaTextInputFromList
                      dataCy="ipa-servers-tab-settings-managed-suffixes"
                      name="iparepltopomanagedsuffix_topologysuffix"
                      elementsList={
                        props.server.iparepltopomanagedsuffix_topologysuffix ||
                        []
                      }
                      ipaObject={ipaObject}
                      metadata={props.metadata}
                      from="server"
                      hideButtons
                    />
                  </FormGroup>
                </Form>
              </FlexItem>
              <FlexItem flex={{ default: "flex_1" }}>
                {/* Block native submit on Enter (reloads the page); saving goes through the Save button */}
                <Form
                  className="pf-v6-u-mb-lg"
                  onSubmit={(e) => e.preventDefault()}
                >
                  <FormGroup label="Location" fieldId="ipalocation_location">
                    <IpaSelect
                      dataCy="ipa-servers-tab-settings-select-ipalocation_location"
                      id="ipalocation_location"
                      name="ipalocation_location"
                      ipaObject={ipaObject}
                      setIpaObject={recordOnChange}
                      objectName="server"
                      metadata={props.metadata}
                      options={props.locationOptions}
                    />
                  </FormGroup>
                  <FormGroup label="Service weight" fieldId="ipaserviceweight">
                    <IpaNumberInput
                      dataCy="ipa-servers-tab-settings-numberinput-ipaserviceweight"
                      id="ipaserviceweight"
                      name="ipaserviceweight"
                      ariaLabel="Service weight"
                      ipaObject={ipaObject}
                      onChange={recordOnChange}
                      objectName="server"
                      metadata={props.metadata}
                      numCharsShown={5}
                      minValue={0}
                      maxValue={65535}
                    />
                  </FormGroup>
                  <FormGroup
                    label="Enabled server roles"
                    fieldId="enabled_role_servrole"
                  >
                    <IpaTextContentTable
                      dataCy="ipa-servers-tab-settings-table-enabled_role_servrole"
                      name="enabled_role_servrole"
                      ariaLabel="Enabled server roles"
                      ipaObject={ipaObject}
                    />
                  </FormGroup>
                </Form>
              </FlexItem>
            </Flex>
          </SidebarContent>
        </Sidebar>
      </TabLayout>
      <ConfirmationModal
        dataCy="ipa-servers-delete-modal"
        title="Delete server"
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        actions={deleteModalActions}
        messageText="Deleting a server removes it permanently from the topology. Note that this is a non-reversible action."
        messageObj={serverId}
        formId="ipa-servers-delete-form"
        onSubmit={onDelete}
      />
    </>
  );
};

export default IpaServersSettings;
