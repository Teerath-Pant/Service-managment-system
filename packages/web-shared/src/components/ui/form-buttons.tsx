import { useFormContext } from "@shared/lib/form-context";

import { Button } from "@shared/components/ui/button";

export function SubmitButton({
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  const form = useFormContext();

  return (
    <form.Subscribe
      selector={(state) => [state.isSubmitting]}
      children={([isSubmitting]) => (
        <Button type="submit" disabled={isSubmitting} {...props}>
          {isSubmitting ? "Submitting..." : children}
        </Button>
      )}
    />
  );
}

export function ResetButton({
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  const form = useFormContext();

  return (
    <Button
      type="reset"
      onClick={(e) => {
        e.preventDefault();
        form.reset();
      }}
      {...props}
    >
      {children}
    </Button>
  );
}
