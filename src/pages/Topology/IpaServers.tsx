import React from "react";
// PatternFly
import {
  Flex,
  FlexItem,
  PageSection,
  PaginationVariant,
  ToolbarItemVariant,
} from "@patternfly/react-core";
import {
  InnerScrollContainer,
  OuterScrollContainer,
} from "@patternfly/react-table";
// Data types
import { IpaServer } from "src/utils/datatypes/globalDataTypes";
// Hooks
import useUpdateRoute from "src/hooks/useUpdateRoute";
import useListPageSearchParams from "src/hooks/useListPageSearchParams";
import useApiError from "src/hooks/useApiError";
import useContextualHelpTopic from "src/hooks/useContextualHelpTopic";
import { toggleHelpPanel } from "src/store/Global/contextual-help-slice";
// Redux
import { useAppSelector, useAppDispatch } from "src/store/hooks";
// RPC
import { useGetIpaServersFullDataQuery } from "src/services/rpcTopology";
// Utils
import { apiToIpaServer } from "src/utils/ipaServerUtils";
// React router
import { useNavigate } from "react-router";
// Components
import ToolbarLayout, {
  ToolbarItem,
} from "src/components/layouts/ToolbarLayout";
import SearchInputLayout from "src/components/layouts/SearchInputLayout";
import SecondaryButton from "src/components/layouts/SecondaryButton";
import HelpTextWithIconLayout from "src/components/layouts/HelpTextWithIconLayout";
import PaginationLayout from "src/components/layouts/PaginationLayout";
import TitleLayout from "src/components/layouts/TitleLayout";
import GlobalErrors from "src/components/errors/GlobalErrors";
import MainTable from "src/components/tables/MainTable";

const IpaServers = () => {
  const navigate = useNavigate();

  const dispatch = useAppDispatch();
  useContextualHelpTopic("ipa-servers");

  useUpdateRoute({
    pathname: "ipa-servers",
  });

  const apiVersion = useAppSelector(
    (state) => state.global.environment.api_version
  ) as string;

  const { page, perPage, searchValue } = useListPageSearchParams();

  const globalErrors = useApiError([]);

  const firstIdx = (page - 1) * perPage;
  const lastIdx = page * perPage;

  const serversResponse = useGetIpaServersFullDataQuery({
    searchValue,
    apiVersion,
    sizelimit: 0,
    startIdx: firstIdx,
    stopIdx: lastIdx,
  });

  const { data, isFetching, error } = serversResponse;

  React.useEffect(() => {
    if (serversResponse.isFetching) {
      globalErrors.clear();
      return;
    }

    if (
      !serversResponse.isLoading &&
      serversResponse.isError &&
      serversResponse.error !== undefined
    ) {
      navigate("/login");
      window.location.reload();
    }
  }, [serversResponse, navigate, globalErrors]);

  const servers = React.useMemo(() => {
    if (serversResponse.isSuccess && serversResponse.data && data) {
      const listResult = data.result.results;
      const listSize = data.result.count;
      const elementsList: IpaServer[] = [];

      for (let i = 0; i < listSize; i++) {
        elementsList.push(apiToIpaServer(listResult[i].result));
      }

      return elementsList;
    }
    return [];
  }, [data, serversResponse.isSuccess, serversResponse.data]);

  const totalCount = React.useMemo(() => {
    if (serversResponse.isSuccess && serversResponse.data) {
      return serversResponse.data.result.totalCount;
    }
    return 0;
  }, [serversResponse.isSuccess, serversResponse.data]);

  const refreshData = () => {
    serversResponse.refetch();
  };

  const toolbarItems: ToolbarItem[] = [
    {
      key: 0,
      element: (
        <SearchInputLayout
          dataCy="search"
          name="search"
          ariaLabel="Search IPA servers"
          placeholder="Search IPA servers"
        />
      ),
      toolbarItemVariant: ToolbarItemVariant.label,
      toolbarItemGap: { default: "gapMd" },
    },
    {
      key: 1,
      toolbarItemVariant: ToolbarItemVariant.separator,
    },
    {
      key: 2,
      element: (
        <SecondaryButton
          dataCy="ipa-servers-button-refresh"
          onClickHandler={refreshData}
          isDisabled={isFetching}
        >
          Refresh
        </SecondaryButton>
      ),
    },
    {
      key: 3,
      toolbarItemVariant: ToolbarItemVariant.separator,
    },
    {
      key: 4,
      element: (
        <HelpTextWithIconLayout
          textContent="Help"
          onClick={() => dispatch(toggleHelpPanel())}
        />
      ),
    },
    {
      key: 5,
      element: (
        <PaginationLayout
          list={servers}
          totalCount={totalCount}
          widgetId="pagination-options-menu-top"
          isCompact={true}
        />
      ),
      toolbarItemAlignment: { default: "alignEnd" },
    },
  ];

  return (
    <div>
      <PageSection hasBodyWrapper={false}>
        <TitleLayout
          id="ipa-servers title"
          headingLevel="h1"
          text="IPA servers"
        />
      </PageSection>
      <PageSection hasBodyWrapper={false} isFilled={false}>
        <Flex direction={{ default: "column" }}>
          <FlexItem>
            <ToolbarLayout toolbarItems={toolbarItems} />
          </FlexItem>
          <FlexItem style={{ flex: "0 0 auto" }}>
            <OuterScrollContainer>
              <InnerScrollContainer
                style={{ height: "55vh", overflow: "auto" }}
              >
                {error !== undefined && error ? (
                  <GlobalErrors errors={globalErrors.getAll()} />
                ) : (
                  <MainTable
                    tableTitle="IPA servers table"
                    shownElementsList={servers}
                    pk="cn"
                    keyNames={[
                      "cn",
                      "ipamindomainlevel",
                      "ipamaxdomainlevel",
                      "iparepltopomanagedsuffix_topologysuffix",
                    ]}
                    columnNames={[
                      "Server name",
                      "Min domain level",
                      "Max domain level",
                      "Managed suffixes",
                    ]}
                    hasCheckboxes={false}
                    pathname="ipa-servers"
                    showTableRows={!isFetching}
                    showLink={false}
                  />
                )}
              </InnerScrollContainer>
            </OuterScrollContainer>
          </FlexItem>
          <FlexItem style={{ flex: "0 0 auto", position: "sticky", bottom: 0 }}>
            <PaginationLayout
              list={servers}
              totalCount={totalCount}
              variant={PaginationVariant.bottom}
              widgetId="pagination-options-menu-bottom"
            />
          </FlexItem>
        </Flex>
      </PageSection>
    </div>
  );
};

export default IpaServers;
