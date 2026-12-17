import React from "react";
// PatternFly
import { PageSection, Tabs, Tab, TabTitleText } from "@patternfly/react-core";
// React Router DOM
import { useNavigate } from "react-router";
// Navigation
import { NotFound } from "src/components/errors/PageErrors";
// Hooks
import { useIpaServerSettings } from "src/hooks/useIpaServerSettingsData";
// Components
import TitleLayout from "src/components/layouts/TitleLayout";
import DataSpinner from "src/components/layouts/DataSpinner";
import BreadCrumb, {
  BreadCrumbItem,
} from "src/components/layouts/BreadCrumb/BreadCrumb";
import IpaServersSettings from "src/pages/Topology/IpaServersSettings";
import { CnParams, useSafeParams } from "src/utils/paramsUtils";

interface IpaServersTabsProps {
  section: string;
}

const IpaServersTabs = ({ section }: IpaServersTabsProps) => {
  const { cn } = useSafeParams<CnParams>(["cn"]);
  const navigate = useNavigate();
  const pathname = "ipa-servers";

  const serverSettingsData = useIpaServerSettings(cn);

  const breadcrumbItems: BreadCrumbItem[] = [
    { name: "IPA servers", url: "/" + pathname },
    { name: cn, url: "/" + pathname + "/" + cn, isActive: true },
  ];

  const handleTabClick = (
    _event: React.MouseEvent<HTMLElement, MouseEvent>,
    tabIndex: number | string
  ) => {
    if (tabIndex === "settings") {
      navigate("/" + pathname + "/" + cn);
    }
  };

  if (serverSettingsData.isLoading || !serverSettingsData.server) {
    return <DataSpinner />;
  }

  if (Object.keys(serverSettingsData.server).length === 0) {
    return <NotFound />;
  }

  return (
    <>
      <PageSection hasBodyWrapper={false}>
        <BreadCrumb breadcrumbItems={breadcrumbItems} />
        <TitleLayout
          id={cn}
          preText="IPA server:"
          text={cn}
          headingLevel="h1"
        />
      </PageSection>
      <PageSection hasBodyWrapper={false} type="tabs" isFilled>
        <Tabs
          activeKey={section}
          onSelect={handleTabClick}
          variant="secondary"
          isBox
          className="pf-v6-u-ml-lg"
          mountOnEnter
          unmountOnExit
        >
          <Tab
            eventKey={"settings"}
            name="settings-details"
            title={<TabTitleText>Settings</TabTitleText>}
          >
            <IpaServersSettings
              server={serverSettingsData.server}
              originalServer={serverSettingsData.originalServer}
              metadata={serverSettingsData.metadata}
              onServerChange={serverSettingsData.setServer}
              onRefresh={serverSettingsData.refetch}
              isModified={serverSettingsData.modified}
              isDataLoading={serverSettingsData.isFetching}
              modifiedValues={serverSettingsData.modifiedValues}
              onResetValues={serverSettingsData.resetValues}
              locationOptions={serverSettingsData.locationOptions}
              pathname={pathname}
            />
          </Tab>
        </Tabs>
      </PageSection>
    </>
  );
};

export default IpaServersTabs;
