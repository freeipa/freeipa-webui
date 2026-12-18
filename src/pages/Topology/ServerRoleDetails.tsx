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
// Hooks
import useUpdateRoute from "src/hooks/useUpdateRoute";
import useListPageSearchParams from "src/hooks/useListPageSearchParams";
import useApiError from "src/hooks/useApiError";
// Redux
import { useAppSelector } from "src/store/hooks";
// RPC
import { useGetServerRolesQuery } from "src/services/rpcTopology";
// Utils
import { apiToServerRole } from "src/utils/serverRoleUtils";
import { encodeRouteId } from "src/utils/routeUtils";
import { useSafeParams } from "src/utils/paramsUtils";
// Components
import ToolbarLayout, {
  ToolbarItem,
} from "src/components/layouts/ToolbarLayout";
import SearchInputLayout from "src/components/layouts/SearchInputLayout";
import SecondaryButton from "src/components/layouts/SecondaryButton";
import PaginationLayout from "src/components/layouts/PaginationLayout";
import TitleLayout from "src/components/layouts/TitleLayout";
import BreadCrumb, {
  BreadCrumbItem,
} from "src/components/layouts/BreadCrumb/BreadCrumb";
import DataSpinner from "src/components/layouts/DataSpinner";
import GlobalErrors from "src/components/errors/GlobalErrors";
import { NotFound } from "src/components/errors/PageErrors";
import MainTable from "src/components/tables/MainTable";

const ServerRoleDetails = () => {
  const { role_servrole } = useSafeParams<{ role_servrole: string }>([
    "role_servrole",
  ]);
  const pathname = "server-roles";

  useUpdateRoute({ pathname, noBreadcrumb: true });

  const apiVersion = useAppSelector(
    (state) => state.global.environment.api_version
  ) as string;

  const { page, perPage, searchValue, setPage } = useListPageSearchParams();

  const globalErrors = useApiError([]);

  const firstIdx = (page - 1) * perPage;
  const lastIdx = page * perPage;

  const serversResponse = useGetServerRolesQuery({
    apiVersion,
    sizelimit: 100,
    role: role_servrole,
  });

  const { data, isLoading, isFetching, isError, error } = serversResponse;

  React.useEffect(() => {
    if (isFetching) {
      globalErrors.clear();
    }
  }, [isFetching]);

  React.useEffect(() => {
    if (!isFetching && isError && error !== undefined) {
      globalErrors.addError(
        error,
        "Error loading servers for server role",
        "server-role-servers-fetch-error"
      );
    }
  }, [isFetching, isError]);

  const allServers = React.useMemo(() => {
    if (serversResponse.isSuccess && data) {
      const listResult = data.result.result as unknown as Record<
        string,
        unknown
      >[];
      return listResult.map(apiToServerRole);
    }
    return [];
  }, [data, serversResponse.isSuccess]);

  // Hide servers where the role is absent. server_role_find ignores search
  // criteria, so filter on the shown columns
  const filteredServers = React.useMemo(() => {
    const search = searchValue.toLowerCase();
    return allServers.filter(
      (row) =>
        row.status !== "absent" &&
        (row.server_server.toLowerCase().includes(search) ||
          row.status.toLowerCase().includes(search))
    );
  }, [allServers, searchValue]);

  const servers = filteredServers.slice(firstIdx, lastIdx);
  const totalCount = filteredServers.length;

  // Go to the last page if a refresh left the current one past the end
  React.useEffect(() => {
    if (!isFetching && page > 1 && firstIdx >= totalCount) {
      setPage(Math.max(1, Math.ceil(totalCount / perPage)));
    }
  }, [isFetching, page, firstIdx, totalCount, perPage]);

  const refreshData = () => {
    serversResponse.refetch();
  };

  if (isLoading) {
    return <DataSpinner />;
  }

  // Unknown role: the call succeeds but returns no rows
  if (serversResponse.isSuccess && allServers.length === 0) {
    return <NotFound />;
  }

  const breadcrumbItems: BreadCrumbItem[] = [
    {
      name: "Server roles",
      url: `/${pathname}`,
    },
    {
      name: role_servrole,
      url: `/${pathname}/${encodeRouteId(role_servrole)}`,
      isActive: true,
    },
  ];

  const toolbarItems: ToolbarItem[] = [
    {
      key: 0,
      element: (
        <SearchInputLayout
          dataCy="search"
          name="search"
          ariaLabel="Search servers"
          placeholder="Search servers"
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
          dataCy="server-role-details-button-refresh"
          onClickHandler={refreshData}
          isDisabled={isFetching}
        >
          Refresh
        </SecondaryButton>
      ),
    },
    {
      key: 3,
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
        <BreadCrumb breadcrumbItems={breadcrumbItems} />
        <TitleLayout
          id={role_servrole}
          preText="Server role:"
          text={role_servrole}
          headingLevel="h1"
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
                    tableTitle="Server role details table"
                    shownElementsList={servers}
                    pk="server_server"
                    keyNames={["server_server", "status"]}
                    columnNames={["Server name", "Role status"]}
                    hasCheckboxes={false}
                    pathname="ipa-servers"
                    showTableRows={!isFetching}
                    showLink={true}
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

export default ServerRoleDetails;
