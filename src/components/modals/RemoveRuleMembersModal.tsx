import React from "react";
// PatternFly
import { Button, Content, ContentVariants } from "@patternfly/react-core";
// Layouts
import ModalWithFormLayout from "src/components/layouts/ModalWithFormLayout";
// Tables
import DeletedElementsTable from "src/components/tables/DeletedElementsTable";

interface PropsToDelete {
  /** `data-cy` handle, kept per entity so existing selectors keep working. */
  dataCy: string;
  /** Human readable name of the owning entity, e.g. "SELinux user map". */
  entityLabel: string;
  elementType: string;
  showModal: boolean;
  closeModal: () => void;
  elementsToDelete: string[];
  spinning: boolean;
  removeMembers: (members: string[]) => void;
  label?: string;
}

/**
 * Confirmation modal for removing members from a rule-like entity
 * (HBAC rules, SELinux user maps, ...).
 */
const RemoveRuleMembersModal = (props: PropsToDelete) => {
  const label = props.label ? props.label : props.elementType;

  // Modal fields
  const fields = [
    {
      id: "question-text",
      pfComponent: (
        <Content component={ContentVariants.p}>
          Are you sure you want to remove the selected entries?
        </Content>
      ),
    },
    {
      id: "deleted-" + props.elementType + "s-table",
      pfComponent: (
        <DeletedElementsTable
          mode="passing_id"
          elementsToDelete={props.elementsToDelete.sort()}
          columnNames={[props.elementType]}
          elementType={props.elementType}
          idAttr="cn"
        />
      ),
    },
  ];

  // Buttons that will be shown at the end of the form
  const modalActions = [
    <Button
      data-cy="modal-button-delete"
      variant="danger"
      key={"delete-" + props.elementType}
      form={props.elementType + "-delete-modal"}
      type="submit"
      spinnerAriaValueText="Deleting"
      spinnerAriaLabel="Deleting"
      isLoading={props.spinning}
      isDisabled={props.spinning}
    >
      {props.spinning ? "Deleting" : "Delete"}
    </Button>,
    <Button
      data-cy="modal-button-cancel"
      key={"cancel-delete-" + props.elementType}
      variant="link"
      onClick={props.closeModal}
    >
      Cancel
    </Button>,
  ];

  // Render component
  return (
    <ModalWithFormLayout
      dataCy={props.dataCy}
      variantType="medium"
      modalPosition="top"
      title={"Remove " + label.toLowerCase() + "s from " + props.entityLabel}
      formId={props.elementType + "-delete-modal"}
      fields={fields}
      onSubmit={() => props.removeMembers(props.elementsToDelete)}
      show={props.showModal}
      onClose={props.closeModal}
      actions={modalActions}
    />
  );
};

export default RemoveRuleMembersModal;
