import { createFormHook } from "@tanstack/react-form";

import { SubmitButton, ResetButton } from "@/components/ui/form-buttons";
import { TextField, PasswordField } from "@/components/ui/form-fields";

import { fieldContext, formContext } from "./form-context";

export const { useAppForm } = createFormHook({
  fieldComponents: { TextField, PasswordField },
  formComponents: { SubmitButton, ResetButton },
  fieldContext,
  formContext,
});
