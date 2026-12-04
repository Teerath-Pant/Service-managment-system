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

export const Route = createFileRoute("/_auth/sign-in")({
  component: RouteComponent,
});

const SignInSchema = z.object({
  email: z.email(),
  password: z.string(),
});

const defaultValues: z.input<typeof SignInSchema> = {
  email: "",
  password: "",
};

function RouteComponent() {
  const navigate = Route.useNavigate();

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: SignInSchema },
    onSubmit: async ({ value }) => {
      await authClient.signIn.email(
        {
          email: value.email,
          password: value.password,
        },
        {
          onSuccess: async () => {
            await navigate({ to: "/" });
            toast.success("Account signed in successfully!");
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
            <CardTitle>Sign in to your account</CardTitle>
            <CardDescription>
              Enter your information below to sign in to your account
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
                        addon={
                          <Link
                            to="."
                            className="text-sm underline-offset-4 hover:underline"
                          >
                            Forgot your password?
                          </Link>
                        }
                      />
                    )}
                  />

                  <Field>
                    <form.SubmitButton>Sign in</form.SubmitButton>
                    <FieldDescription className="text-center">
                      Don't have an account? <Link to="/sign-up">Sign up</Link>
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
