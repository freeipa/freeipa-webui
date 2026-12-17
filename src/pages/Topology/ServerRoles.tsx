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
import { mergeServerRoles } from "src/utils/serverRoleUtils";
// Components
import ToolbarLayout, {
  ToolbarItem,
} from "src/components/layouts/ToolbarLayout";
import SearchInputLayout from "src/components/layouts/SearchInputLayout";
import SecondaryButton from "src/components/layouts/SecondaryButton";
import PaginationLayout from "src/components/layouts/PaginationLayout";
import TitleLayout from "src/components/layouts/TitleLayout";
import GlobalErrors from "src/components/errors/GlobalErrors";
import MainTable from "src/components/tables/MainTable";

const ServerRoles = () => {
  useUpdateRoute({
    pathname: "server-roles",
  });

  const apiVersion = useAppSelector(
    (state) => state.global.environment.api_version
  ) as string;

  const { page, perPage, searchValue, setPage } = useListPageSearchParams();

  const globalErrors = useApiError([]);

  const firstIdx = (page - 1) * perPage;
  const lastIdx = page * perPage;

  const rolesResponse = useGetServerRolesQuery({
    apiVersion,
    sizelimit: 100,
  });

  const { data, isFetching, isError, error } = rolesResponse;

  React.useEffect(() => {
    if (isFetching) {
      globalErrors.clear();
    }
  }, [isFetching]);

  React.useEffect(() => {
    if (!isFetching && isError && error !== undefined) {
      globalErrors.addError(
        error,
        "Error loading server roles",
        "server-roles-fetch-error"
      );
    }
  }, [isFetching, isError]);

  // server_role_find ignores search criteria, so filter on the shown columns
  const filteredRoles = React.useMemo(() => {
    if (rolesResponse.isSuccess && data) {
      const listResult = data.result.result as unknown as Record<
        string,
        unknown
      >[];
      const search = searchValue.toLowerCase();
      return mergeServerRoles(listResult).filter(
        (role) =>
          role.role_servrole.toLowerCase().includes(search) ||
          role.status.toLowerCase().includes(search)
      );
    }
    return [];
  }, [data, rolesResponse.isSuccess, searchValue]);

  const roles = filteredRoles.slice(firstIdx, lastIdx);
  const totalCount = filteredRoles.length;

  // Go to the last page if a refresh left the current one past the end
  React.useEffect(() => {
    if (!isFetching && page > 1 && firstIdx >= totalCount) {
      setPage(Math.max(1, Math.ceil(totalCount / perPage)));
    }
  }, [isFetching, page, firstIdx, totalCount, perPage]);

  const refreshData = () => {
    rolesResponse.refetch();
  };

  const toolbarItems: ToolbarItem[] = [
    {
      key: 0,
      element: (
        <SearchInputLayout
          dataCy="search"
          name="search"
          ariaLabel="Search server roles"
          placeholder="Search server roles"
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
          dataCy="server-roles-button-refresh"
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
          list={roles}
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
          id="server-roles title"
          headingLevel="h1"
          text="Server roles"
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
                    tableTitle="Server roles table"
                    shownElementsList={roles}
                    pk="role_servrole"
                    keyNames={["role_servrole", "status"]}
                    columnNames={["Role name", "Role status"]}
                    hasCheckboxes={false}
                    pathname="server-roles"
                    showTableRows={!isFetching}
                    showLink={false}
                  />
                )}
              </InnerScrollContainer>
            </OuterScrollContainer>
          </FlexItem>
          <FlexItem style={{ flex: "0 0 auto", position: "sticky", bottom: 0 }}>
            <PaginationLayout
              list={roles}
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

export default ServerRoles;
