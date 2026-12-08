import { createFormHook } from "@tanstack/react-form";

import { SubmitButton, ResetButton } from "@shared/components/ui/form-buttons";
import { TextField, PasswordField } from "@shared/components/ui/form-fields";

import { fieldContext, formContext } from "@shared/lib/form-context";

export const { useAppForm } = createFormHook({
  fieldComponents: { TextField, PasswordField },
  formComponents: { SubmitButton, ResetButton },
  fieldContext,
  formContext,
});
