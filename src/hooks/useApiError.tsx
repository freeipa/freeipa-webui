import React from "react";
// Redux toolkit
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { SerializedError } from "@reduxjs/toolkit";

type RawApiError = FetchBaseQueryError | SerializedError;

export interface ApiError {
  error: RawApiError;
  context: string;
  key: string;
  title?: string;
}

const useApiError = (errors: ApiError[]) => {
  const [errorsList, setErrorsList] = React.useState<ApiError[]>(errors);

  // - Catch API errors and write them in the error's list ('apiErrors')
  const addError = (
    errorFromApiCall: FetchBaseQueryError | SerializedError | undefined,
    contextMessage: string,
    key: string,
    title?: string
  ) => {
    if (errorFromApiCall !== undefined) {
      setErrorsList((prevErrors) => {
        const errors = prevErrors.filter((error) => error.key !== key);
        return [
          ...errors,
          {
            error: errorFromApiCall,
            key: key,
            context: contextMessage,
            title: title || "",
          },
        ];
      });
    }
  };

  // Remove error by key
  const removeError = (key: string) => {
    setErrorsList(errorsList.filter((error) => error.key !== key));
  };

  // - Remove all errors
  // Keep the same array when already empty so React skips the re-render;
  // pages call clear() from effects that would otherwise loop while fetching
  const clear = () => {
    setErrorsList((prev) => (prev.length === 0 ? prev : []));
  };

  // Get all errors
  const getAll = () => {
    return errorsList;
  };

  // Get error by key
  const get = (key: string) => {
    return errorsList.filter((error) => error.key === key)[0];
  };

  return {
    addError,
    removeError,
    clear,
    getAll,
    get,
  };
};

export default useApiError;
