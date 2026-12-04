import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { useFieldContext } from "@/lib/form-context";

import { Input } from "./input";
import { PasswordInput } from "./password-input";

type TextFieldProps = {
  label: string;
  placeholder?: string;
  type?: React.HTMLInputTypeAttribute;
  addon?: React.ReactNode;
};

export function TextField({
  type = "text",
  addon,
  label,
  placeholder,
}: TextFieldProps) {
  const field = useFieldContext<string>();
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <Field data-invalid={isInvalid}>
      <div className="flex items-center justify-between">
        <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
        {addon}
      </div>
      <Input
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => {
          field.handleChange(e.target.value);
        }}
        aria-invalid={isInvalid}
        placeholder={placeholder}
        type={type}
      />
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}

export function PasswordField({
  addon,
  label,
  placeholder,
}: Omit<TextFieldProps, "type">) {
  const field = useFieldContext<string>();
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <Field data-invalid={isInvalid}>
      <div className="flex items-center justify-between">
        <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
        {addon}
      </div>
      <PasswordInput
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => {
          field.handleChange(e.target.value);
        }}
        aria-invalid={isInvalid}
        placeholder={placeholder}
      />
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
}
