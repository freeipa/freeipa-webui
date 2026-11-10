import React from "react";
// PatternFly
import {
  Content,
  ContentVariants,
  Label,
  Tab,
  Tabs,
  TabTitleText,
  Title,
} from "@patternfly/react-core";
// Forms
import IpaCheckbox from "src/components/Form/IpaCheckbox";
// Data types
import { Metadata } from "src/services/types/metadata";

interface CategoryTab {
  /** Tab index, also the `eventKey`. */
  key: number;
  /** `name` attribute of the tab. */
  name: string;
  dataCy: string;
  /** Visible tab title, e.g. "Host groups". */
  title: string;
  /** Drives the count badge on the tab. */
  members: string[];
  /** Usually a `SELinuxUserMapsMemberTable`. */
  content: React.ReactNode;
}

interface CategorySectionProps {
  /** Anchor id, matching the `JumpLinksItem` href. */
  id: string;
  /** Section heading, e.g. "User". */
  title: string;
  /** Category attribute name, either "usercategory" or "hostcategory". */
  categoryName: string;
  /** Label of the "applies to everyone" checkbox, e.g. "Anyone". */
  categoryLabel: string;
  checkboxDataCy: string;
  metadata: Metadata;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ipaObject: Record<string, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  recordOnChange: (ipaObject: Record<string, any>) => void;
  activeTabKey: number;
  onTabSelect: (tabIndex: number) => void;
  /** Extra classes for the heading, used to vary the top margin. */
  headingClassName?: string;
  tabs: CategoryTab[];
}

/**
 * A SELinux user map category section: a heading, the "applies to everyone"
 * category checkbox, and the member tables shown while no category is set.
 *
 * The User and the Host sections share this layout, so it only has to be
 * described once; the caller injects the names, the data and the member tables.
 */
const SELinuxUserMapsCategorySection = (props: CategorySectionProps) => {
  const categoryLabelNode = (
    <Content component={ContentVariants.small}>{props.categoryLabel}</Content>
  );

  return (
    <>
      <Content key={props.categoryName}>
        <Title
          headingLevel="h2"
          id={props.id}
          className={
            (props.headingClassName ?? "pf-v6-u-mt-xl") +
            " pf-v6-u-display-flex"
          }
        >
          {props.title}
          <IpaCheckbox
            dataCy={props.checkboxDataCy}
            name={props.categoryName}
            value={props.categoryName}
            text={props.categoryLabel}
            textNode={categoryLabelNode}
            className="pf-v6-u-ml-lg pf-v6-u-mt-xs"
            ipaObject={props.ipaObject}
            onChange={props.recordOnChange}
            objectName="selinuxusermap"
            metadata={props.metadata}
            altTrue="all"
            altFalse={""}
          />
        </Title>
      </Content>
      {props.ipaObject[props.categoryName] === "" && (
        <Tabs
          activeKey={props.activeTabKey}
          onSelect={(_event, tabIndex) => props.onTabSelect(tabIndex as number)}
          className="pf-v6-u-ml-md pf-v6-u-mr-md"
        >
          {props.tabs.map((tab) => (
            <Tab
              key={tab.key}
              eventKey={tab.key}
              name={tab.name}
              data-cy={tab.dataCy}
              title={
                <TabTitleText>
                  {tab.title} <Label isCompact>{tab.members.length}</Label>
                </TabTitleText>
              }
            >
              {tab.content}
            </Tab>
          ))}
        </Tabs>
      )}
    </>
  );
};

export default SELinuxUserMapsCategorySection;
