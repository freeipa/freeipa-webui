import React from "react";
import { Td, Th, Tr } from "@patternfly/react-table";
// Layout
import SettingsTableLayout from "src/components/layouts/SettingsTableLayout";
// Modals
import DualListLayout from "src/components/layouts/DualListLayout";
import RemoveRuleMembersModal from "src/components/modals/RemoveRuleMembersModal";
// Redux
import { useAppDispatch } from "src/store/hooks";
// Hooks
import { addAlert } from "src/store/Global/alerts-slice";
// React Router DOM
import { Link } from "react-router";
// RPC
import {
  BatchResponse,
  ErrorResult,
  FindRPCResponse,
  getBatchError,
} from "src/services/rpc";

/**
 * Member types usable as the RPC parameter name (do not rename them, they are
 * sent verbatim as the command parameter key, e.g. `{ hostgroup: [...] }`).
 */
type RuleMemberType =
  | "user"
  | "group"
  | "host"
  | "hostgroup"
  | "hbacsvc"
  | "hbacsvcgroup";

/** Page each member type links to. */
const MEMBER_URLS: Record<RuleMemberType, string> = {
  user: "/active-users/",
  group: "/user-groups/",
  host: "/hosts/",
  hostgroup: "/host-groups/",
  hbacsvc: "/hbac-services/",
  hbacsvcgroup: "/hbac-service-groups/",
};

/**
 * RTK Query mutation triggers resolve to either `data` or `error`; both have to
 * be handled or the spinner is left running.
 */
type MutationResult<T> = { data: T } | { error: unknown };

interface RuleMemberTableProps {
  /** Member type, also used as the RPC parameter name. */
  from: RuleMemberType;
  /** Primary key of the rule the members belong to. */
  id: string;
  members: string[];
  /** Overrides the column name and the labels built from `from`. */
  fromLabel?: string;
  onRefresh: () => void;
  unsetCategory: boolean;
  /** Human readable name of the owning entity, e.g. "SELinux user map". */
  entityLabel: string;
  /** `data-cy` handle for the remove confirmation modal. */
  removeModalDataCy: string;
  /** Batch command: optionally clears the category, then adds the members. */
  onAddMembers: (
    arg: [string, string, string[], boolean]
  ) => Promise<MutationResult<BatchResponse>>;
  /** Single command removing the members. */
  onRemoveMembers: (
    arg: [string, string, string[]]
  ) => Promise<MutationResult<FindRPCResponse>>;
}

const RuleMemberTable = (props: RuleMemberTableProps) => {
  const dispatch = useAppDispatch();

  const label = props.fromLabel ?? props.from;
  const entryURL = MEMBER_URLS[props.from];

  const [selectedMembers, setSelectedMembers] = React.useState<string[]>([]);
  const [searchValue, setSearchValue] = React.useState<string>("");
  const [deleteSpinning, setDeleteSpinning] = React.useState<boolean>(false);
  const [addSpinning, setAddSpinning] = React.useState<boolean>(false);
  const [page, setPage] = React.useState<number>(1);
  const [perPage, setPerPage] = React.useState<number>(5);

  // Modals
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);

  // Filtering and pagination are both derived from `props.members`, so the
  // displayed rows can never drift out of sync with the members we were given.
  const filteredMembers = React.useMemo(() => {
    const query = searchValue.toLowerCase();
    const matches =
      query === ""
        ? [...props.members]
        : props.members.filter((member) =>
            member.toLowerCase().includes(query)
          );
    return matches.sort();
  }, [props.members, searchValue]);

  const tableMembers = React.useMemo(() => {
    const firstIdx = (page - 1) * perPage;
    return filteredMembers.slice(firstIdx, firstIdx + perPage);
  }, [filteredMembers, page, perPage]);

  // Only rows on display can be selected, so anything that changes which rows
  // those are has to drop the current selection
  const onUpdatePage = (newPage: number) => {
    setPage(newPage);
    setSelectedMembers([]);
  };

  const onUpdatePerPage = (newPerPage: number) => {
    setPerPage(newPerPage);
    setSelectedMembers([]);
  };

  const onSearchChange = (value: string) => {
    setSearchValue(value);
    setPage(1);
    setSelectedMembers([]);
  };

  const addMembers = (newMembers: string[]) => {
    setAddSpinning(true);
    props
      .onAddMembers([props.id, props.from, newMembers, props.unsetCategory])
      .then((response) => {
        if ("data" in response) {
          // A FreeIPA batch answers HTTP 200 even when a command inside it
          // failed, so the individual command results have to be checked.
          const errorMessage = getBatchError(response.data);
          if (errorMessage !== null) {
            dispatch(
              addAlert({
                name: "add-member-error",
                title: errorMessage,
                variant: "danger",
              })
            );
            setAddSpinning(false);
            return;
          }

          setSearchValue("");
          dispatch(
            addAlert({
              name: "add-member-success",
              title: "Added " + label + " to " + props.entityLabel,
              variant: "success",
            })
          );
          props.onRefresh();
          setAddSpinning(false);
          setShowAddModal(false);
          setSelectedMembers([]);
          setPage(1);
        }
      });
  };

  const removeMembers = (membersToRemove: string[]) => {
    setDeleteSpinning(true);
    props
      .onRemoveMembers([props.id, props.from, membersToRemove])
      .then((response) => {
        if ("data" in response) {
          if (response.data?.result) {
            dispatch(
              addAlert({
                name: "remove-member-success",
                title:
                  "Removed " +
                  label +
                  " from " +
                  props.entityLabel +
                  " " +
                  props.id,
                variant: "success",
              })
            );
            setShowDeleteModal(false);
            setSearchValue("");
            setSelectedMembers([]);
            props.onRefresh();
            setPage(1);
          } else if (response.data?.error) {
            const errorMessage = response.data.error as unknown as ErrorResult;
            dispatch(
              addAlert({
                name: "remove-member-error",
                title: errorMessage.message,
                variant: "danger",
              })
            );
          }
        }
        setDeleteSpinning(false);
      });
  };

  // Column name
  const columnName = props.fromLabel
    ? props.fromLabel
    : props.from.charAt(0).toUpperCase() + props.from.slice(1);

  // To allow shift+click to select/deselect multiple rows
  const [recentSelectedRowIndex, setRecentSelectedRowIndex] = React.useState<
    number | null
  >(null);
  const [shifting, setShifting] = React.useState(false);

  // Keyboard event to select rows
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Shift") {
        setShifting(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Shift") {
        setShifting(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const isEntrySelected = (member: string) => selectedMembers.includes(member);

  const areAllEntriesSelected =
    selectedMembers.length === tableMembers.length && tableMembers.length !== 0;

  const selectAllMembers = (isSelecting = true) => {
    setSelectedMembers(isSelecting ? tableMembers : []);
  };

  const setMemberSelected = (member: string, isSelecting = true) =>
    setSelectedMembers((prevSelected) => {
      const otherSelectedMembers = prevSelected.filter((r) => r !== member);
      return isSelecting
        ? [...otherSelectedMembers, member]
        : otherSelectedMembers;
    });

  const onSelectMember = (
    member: string,
    rowIndex: number,
    isSelecting: boolean
  ) => {
    // Shift + select marks every row between the two clicked ones
    if (shifting && recentSelectedRowIndex !== null) {
      const numberSelected = rowIndex - recentSelectedRowIndex;
      const intermediateIndexes =
        numberSelected > 0
          ? Array.from(
              new Array(numberSelected + 1),
              (_x, i) => i + recentSelectedRowIndex
            )
          : Array.from(
              new Array(Math.abs(numberSelected) + 1),
              (_x, i) => i + rowIndex
            );
      intermediateIndexes.forEach((index) =>
        setMemberSelected(tableMembers[index], isSelecting)
      );
    } else {
      setMemberSelected(member, isSelecting);
    }
    setRecentSelectedRowIndex(rowIndex);
  };

  const paginationData = {
    page,
    perPage,
    onUpdatePage,
    onUpdatePerPage,
    totalCount: filteredMembers.length,
  };

  // Header
  const header = (
    <Tr>
      <Th
        select={{
          onSelect: (_event, isSelecting) => selectAllMembers(isSelecting),
          isSelected: areAllEntriesSelected,
          isDisabled: tableMembers.length === 0,
        }}
      />
      <Th width={10}>{columnName}</Th>
    </Tr>
  );

  // Body
  const body = tableMembers.map((entry, rowIndex) => (
    <Tr key={entry} id={entry}>
      <Td
        dataLabel="checkbox"
        select={{
          rowIndex,
          onSelect: (_event, isSelecting) =>
            onSelectMember(entry, rowIndex, isSelecting),
          isSelected: isEntrySelected(entry),
          isDisabled: false,
        }}
      />
      <Td dataLabel={columnName}>
        <Link to={entryURL + entry} state={entry}>
          {entry}
        </Link>
      </Td>
    </Tr>
  ));

  return (
    <div className="pf-v6-u-mr-md pf-v6-u-ml-xl">
      <SettingsTableLayout
        ariaLabel={props.from + " table in " + props.entityLabel}
        variant="compact"
        hasBorders={true}
        name={props.from}
        tableId={props.from + "-table"}
        isStickyHeader={false}
        tableHeader={header}
        tableBody={body}
        onDeleteModal={() => setShowDeleteModal(true)}
        isDeleteDisabled={selectedMembers.length === 0}
        onAddModal={() => setShowAddModal(true)}
        onSearchChange={onSearchChange}
        searchValue={searchValue}
        paginationData={paginationData}
        list={props.members}
        entryType={label}
      />
      <DualListLayout
        entry={props.id}
        target={props.from}
        title={"Add " + label + "s to " + props.entityLabel}
        showModal={showAddModal}
        onCloseModal={() => setShowAddModal(false)}
        onOpenModal={() => setShowAddModal(true)}
        action={addMembers}
        spinning={addSpinning}
        addBtnName="Add"
        addSpinningBtnName="Adding"
        // Every assigned member, not just the displayed page, otherwise members
        // on other pages are offered for addition again
        tableElementsList={props.members}
      />
      {showDeleteModal && (
        <RemoveRuleMembersModal
          dataCy={props.removeModalDataCy}
          entityLabel={props.entityLabel}
          elementType={props.from}
          label={props.fromLabel}
          showModal={showDeleteModal}
          closeModal={() => setShowDeleteModal(false)}
          elementsToDelete={selectedMembers}
          removeMembers={removeMembers}
          spinning={deleteSpinning}
        />
      )}
    </div>
  );
};

export default RuleMemberTable;
