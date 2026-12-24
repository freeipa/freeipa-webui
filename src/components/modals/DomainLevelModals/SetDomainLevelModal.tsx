import React from "react";
// PatternFly
import { Button } from "@patternfly/react-core";
// Layouts
import ModalWithFormLayout, {
  Field,
} from "src/components/layouts/ModalWithFormLayout";
// Components
import IpaNumberInput from "src/components/Form/IpaNumberInput";
// RPC
import { useDomainLevelSetMutation } from "src/services/rpcTopology";
// Redux
import { useAppDispatch } from "src/store/hooks";
import { addAlert } from "src/store/Global/alerts-slice";
// Data types
import { Metadata } from "src/services/types/metadata";
import { SerializedError } from "@reduxjs/toolkit";

interface PropsToSetDomainLevelModal {
  onClose: () => void;
  title: string;
  onRefresh: () => void;
  currentLevel: number;
}

// 'domainlevel' is a command, not an object, so it has no entry in
// metadata.objects. Provide the one param IpaNumberInput needs.
const domainLevelMetadata = {
  objects: {
    domainlevel: {
      name: "domainlevel",
      takes_params: [{ name: "ipadomainlevel" }],
      methods: [],
    },
  },
} as unknown as Metadata;

const SetDomainLevelModal = (props: PropsToSetDomainLevelModal) => {
  const dispatch = useAppDispatch();
  const [setDomainLevel] = useDomainLevelSetMutation();

  const [isSetButtonSpinning, setIsSetButtonSpinning] = React.useState(false);
  const [ipaObject, setIpaObject] = React.useState<Record<string, unknown>>({
    ipadomainlevel: props.currentLevel,
  });
  const level = ipaObject.ipadomainlevel as number | "";

  const onClose = () => {
    if (!isSetButtonSpinning) {
      props.onClose();
    }
  };

  const onSet = () => {
    if (level === "") return;
    setIsSetButtonSpinning(true);
    setDomainLevel(level)
      .then((response) => {
        if ("data" in response) {
          const error = response.data?.error as SerializedError;
          if (error) {
            dispatch(
              addAlert({
                name: "set-domain-level-error",
                title: error.message,
                variant: "danger",
              })
            );
          }
          if (response.data?.result) {
            dispatch(
              addAlert({
                name: "set-domain-level-success",
                title: "Domain level updated",
                variant: "success",
              })
            );
            props.onRefresh();
            props.onClose();
          }
        }
      })
      .finally(() => {
        setIsSetButtonSpinning(false);
      });
  };

  const fields: Field[] = [
    {
      id: "modal-form-level",
      name: "Level",
      pfComponent: (
        <IpaNumberInput
          dataCy="modal-number-level"
          id="modal-form-level"
          name="ipadomainlevel"
          ipaObject={ipaObject}
          onChange={setIpaObject}
          objectName="domainlevel"
          metadata={domainLevelMetadata}
          minValue={0}
        />
      ),
      fieldRequired: true,
    },
  ];

  const modalActions: JSX.Element[] = [
    <Button
      data-cy="modal-button-set"
      key="set-domain-level"
      isDisabled={isSetButtonSpinning || level === ""}
      isLoading={isSetButtonSpinning}
      form="set-domain-level-modal-form"
      type="submit"
    >
      Set
    </Button>,
    <Button
      data-cy="modal-button-cancel"
      key="cancel-set-domain-level"
      variant="link"
      onClick={onClose}
      isDisabled={isSetButtonSpinning}
    >
      Cancel
    </Button>,
  ];

  return (
    <ModalWithFormLayout
      dataCy="set-domain-level-modal"
      variantType="small"
      modalPosition="top"
      offPosition="76px"
      title={props.title}
      formId="set-domain-level-modal-form"
      fields={fields}
      show
      onSubmit={onSet}
      onClose={onClose}
      actions={modalActions}
    />
  );
};

export default SetDomainLevelModal;
