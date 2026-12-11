import React from "react";
// PatternFly
import { Content, ContentVariants, Button } from "@patternfly/react-core";
// Layouts
import ModalWithFormLayout from "src/components/layouts/ModalWithFormLayout";
// Tables
import DeletedElementsTable from "src/components/tables/DeletedElementsTable";
// Hooks
import { addAlert } from "src/store/Global/alerts-slice";
import { opAlertTitle } from "src/utils/alertUtils";
// Redux
import { useAppDispatch } from "src/store/hooks";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { SerializedError } from "@reduxjs/toolkit";
// Data types
import { ErrorData, SysAccount } from "src/utils/datatypes/globalDataTypes";
// Modals
import ErrorModal from "src/components/modals/ErrorModal";
import { BatchRPCResponse } from "src/services/rpc";
import { useDeleteSysAccountsMutation } from "src/services/rpcSystemAccounts";
import { useNavigate } from "react-router";

interface DeleteSystemAccountsModalProps {
  isOpen: boolean;
  onClose: () => void;
  elementsToDelete: SysAccount[];
  clearSelectedElements: () => void;
  columnNames: string[];
  keyNames: string[];
  onRefresh: () => void;
  updateIsDeleteButtonDisabled: (value: boolean) => void;
  updateIsDeletion: (value: boolean) => void;
  fromSettings?: boolean;
}

const DeleteSystemAccountsModal = (props: DeleteSystemAccountsModalProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // RPC calls
  const [executeSysAccountsDelCommand] = useDeleteSysAccountsMutation();

  // States
  const [spinning, setBtnSpinning] = React.useState<boolean>(false);
  const [isModalErrorOpen, setIsModalErrorOpen] = React.useState(false);
  const [errorTitle, setErrorTitle] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState("");

  const fields = [
    {
      id: "question-text",
      pfComponent: (
        <Content component={ContentVariants.p}>
          Are you sure you want to remove the selected system accounts?
        </Content>
      ),
    },
    {
      id: "deleted-sysaccounts-table",
      pfComponent: (
        <DeletedElementsTable
          mode="passing_full_data"
          elementsToDelete={props.elementsToDelete}
          columnNames={props.columnNames}
          columnIds={props.keyNames}
          elementType="System account"
          idAttr="uid"
        />
      ),
    },
  ];

  // Handle API error data
  const handleAPIError = (error: FetchBaseQueryError | SerializedError) => {
    if ("code" in error) {
      setErrorTitle("IPA error " + error.code + ": " + error.name);
      if (error.message !== undefined) {
        setErrorMessage(error.message);
      }
    } else if ("data" in error) {
      const errorData = error.data as ErrorData;
      const errorCode = errorData.code as string;
      const errorName = errorData.name as string;
      const errorMsg = errorData.error as string;

      setErrorTitle("IPA error " + errorCode + ": " + errorName);
      setErrorMessage(errorMsg);
    }
    setIsModalErrorOpen(true);
  };

  const closeAndCleanErrorParameters = () => {
    setIsModalErrorOpen(false);
    setErrorTitle("");
    setErrorMessage("");
  };

  // Delete handler
  const onDeleteSysAccounts = () => {
    setBtnSpinning(true);

    executeSysAccountsDelCommand(props.elementsToDelete)
      .then((response) => {
        if ("error" in response) {
          handleAPIError(response.error as FetchBaseQueryError);
          return;
        }

        const data = response.data as BatchRPCResponse;
        const result = data.result;

        if (!result) {
          return;
        }

        const results = result.results as unknown as Record<string, unknown>[];

        const errors: string[] = [];
        for (const entry of results) {
          if ("error" in entry && entry.error) {
            errors.push(entry.error as string);
          }
        }

        if (errors.length > 0) {
          const firstFailed = results.find((r) => "error" in r && r.error)!;
          const errorData = {
            code: firstFailed.error_code,
            name: firstFailed.error_name,
            error: errors.join("\n"),
          } as ErrorData;

          const error = {
            status: "CUSTOM_ERROR",
            data: errorData,
          } as FetchBaseQueryError;

          handleAPIError(error);

          if (errors.length < results.length) {
            // Partial success: some accounts were deleted
            props.updateIsDeletion(true);
            props.onRefresh();
          }
        } else {
          props.clearSelectedElements();
          props.updateIsDeleteButtonDisabled(true);
          props.updateIsDeletion(true);

          dispatch(
            addAlert({
              name: "remove-sysaccounts-success",
              title: opAlertTitle(
                "Removed",
                "system account",
                "System accounts",
                props.elementsToDelete.map((a) => a.uid)
              ),
              variant: "success",
            })
          );

          props.onClose();
          if (props.fromSettings) {
            navigate("/system-accounts");
          } else {
            props.onRefresh();
          }
        }
      })
      .finally(() => {
        setBtnSpinning(false);
      });
  };

  // Modal actions
  const modalActions: JSX.Element[] = [
    <Button
      key="delete-sysaccounts"
      variant="danger"
      type="submit"
      form="delete-sysaccounts-modal"
      spinnerAriaValueText="Deleting"
      spinnerAriaLabel="Deleting"
      isLoading={spinning}
      isDisabled={spinning}
      data-cy="modal-button-delete"
    >
      {spinning ? "Deleting" : "Delete"}
    </Button>,
    <Button
      key="cancel-delete-sysaccounts"
      variant="link"
      onClick={props.onClose}
      data-cy="modal-button-cancel"
    >
      Cancel
    </Button>,
  ];

  // Error modal actions
  const errorModalActions = [
    <Button
      key="cancel"
      variant="link"
      onClick={closeAndCleanErrorParameters}
      data-cy="modal-button-ok"
    >
      OK
    </Button>,
  ];

  return (
    <>
      <ModalWithFormLayout
        dataCy="delete-sysaccounts-modal"
        variantType="medium"
        modalPosition="top"
        offPosition="76px"
        title="Remove system accounts"
        formId="delete-sysaccounts-modal"
        fields={fields}
        show={props.isOpen}
        onClose={props.onClose}
        onSubmit={onDeleteSysAccounts}
        actions={modalActions}
      />
      {isModalErrorOpen && (
        <ErrorModal
          dataCy="delete-sysaccounts-modal-error"
          title={errorTitle}
          isOpen={isModalErrorOpen}
          onClose={closeAndCleanErrorParameters}
          actions={errorModalActions}
          errorMessage={errorMessage}
        />
      )}
    </>
  );
};

export default DeleteSystemAccountsModal;
