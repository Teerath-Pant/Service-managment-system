import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import z from "zod";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { useAppForm } from "@/lib/form";

export const Route = createFileRoute("/_auth/sign-up")({
  component: RouteComponent,
});

const SignUpSchema = z
  .object({
    name: z.string().min(1).max(255),
    email: z.email(),
    password: z.string().min(8),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const defaultValues: z.input<typeof SignUpSchema> = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function RouteComponent() {
  const navigate = Route.useNavigate();

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: SignUpSchema },
    onSubmit: async ({ value }) => {
      await authClient.signUp.email(
        {
          name: value.name,
          email: value.email,
          password: value.password,
        },
        {
          onSuccess: async () => {
            await navigate({ to: "/login" });
            toast.success("Account created successfully!");
          },
          onError: (error) => {
            toast.error(error.error.message || error.error.statusText);
          },
        }
      );
    },
  });
  return (
    <section className="flex min-h-screen items-center justify-center">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Sign up for an account</CardTitle>
            <CardDescription>
              Enter your information below to create an account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form.AppForm>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void form.handleSubmit();
                }}
              >
                <FieldGroup>
                  <form.AppField
                    name="name"
                    children={(f) => (
                      <f.TextField label="Full Name" placeholder="John Doe" />
                    )}
                  />

                  <form.AppField
                    name="email"
                    children={(f) => (
                      <f.TextField
                        label="Email"
                        placeholder="abc@example.com"
                      />
                    )}
                  />

                  <form.AppField
                    name="password"
                    children={(f) => (
                      <f.PasswordField
                        label="Password"
                        placeholder="********"
                      />
                    )}
                  />

                  <form.AppField
                    name="confirmPassword"
                    children={(f) => (
                      <f.PasswordField
                        label="Confirm Password"
                        placeholder="********"
                      />
                    )}
                  />

                  <Field>
                    <form.SubmitButton>Sign up</form.SubmitButton>
                    <FieldDescription className="text-center">
                      Already have an account?{" "}
                      <Link to="/sign-in">Sign in</Link>
                    </FieldDescription>
                  </Field>
                </FieldGroup>
              </form>
            </form.AppForm>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
