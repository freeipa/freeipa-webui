import React from "react";
// PatternFly
import {
  Button,
  Content,
  Form,
  FormGroup,
  Sidebar,
  SidebarContent,
  SidebarPanel,
} from "@patternfly/react-core";
// Redux
import { useAppDispatch } from "src/store/hooks";
import { toggleHelpPanel } from "src/store/Global/contextual-help-slice";
// Hooks
import useUpdateRoute from "src/hooks/useUpdateRoute";
import useContextualHelpTopic from "src/hooks/useContextualHelpTopic";
// RPC
import { useDomainLevelGetQuery } from "src/services/rpcTopology";
// Icons
import { OutlinedQuestionCircleIcon } from "@patternfly/react-icons";
// Components
import { NotFound } from "src/components/errors/PageErrors";
import DataSpinner from "src/components/layouts/DataSpinner";
import HelpTextWithIconLayout from "src/components/layouts/HelpTextWithIconLayout";
import PageWithGrayBorderLayout from "src/components/layouts/PageWithGrayBorderLayout";
import SetDomainLevelModal from "src/components/modals/DomainLevelModals/SetDomainLevelModal";

const DomainLevel = () => {
  const dispatch = useAppDispatch();
  useContextualHelpTopic("domain-level");

  // Update current route data to Redux and highlight the current page in the Nav bar
  useUpdateRoute({ pathname: "domain-level" });

  // API calls
  const domainLevelQuery = useDomainLevelGetQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const domain = domainLevelQuery.data;

  // States
  const [showSetModal, setShowSetModal] = React.useState(false);

  // Toolbar
  const toolbarFields = [
    {
      key: 0,
      element: (
        <Button
          variant="secondary"
          data-cy="domain-level-button-refresh"
          onClick={domainLevelQuery.refetch}
          isDisabled={domainLevelQuery.isFetching}
        >
          Refresh
        </Button>
      ),
    },
    {
      key: 1,
      element: (
        <Button
          variant="primary"
          data-cy="domain-level-button-set"
          onClick={() => setShowSetModal(true)}
          isDisabled={!domain || domainLevelQuery.isFetching}
        >
          Set domain level
        </Button>
      ),
    },
  ];

  if (domainLevelQuery.isLoading) {
    return <DataSpinner />;
  }

  if (!domain) {
    return <NotFound />;
  }

  return (
    <>
      <PageWithGrayBorderLayout
        id="domain-level-page"
        pageTitle="Domain level"
        toolbarItems={toolbarFields}
      >
        <Sidebar isPanelRight className="pf-v6-u-mb-0">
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
            <Form className="pf-v6-u-mb-lg" id="domain-level-form">
              <FormGroup label="Level" fieldId="ipadomainlevel">
                <Content
                  component="p"
                  id="ipadomainlevel"
                  data-cy="domain-level-text-level"
                >
                  {domain.level}
                </Content>
              </FormGroup>
            </Form>
          </SidebarContent>
        </Sidebar>
      </PageWithGrayBorderLayout>
      {showSetModal && (
        <SetDomainLevelModal
          onClose={() => setShowSetModal(false)}
          title="Set domain level"
          onRefresh={domainLevelQuery.refetch}
          currentLevel={domain.level}
        />
      )}
    </>
  );
};

export default DomainLevel;
