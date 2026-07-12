import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@ven-app/core.ui/button.tsx";
import { Input } from "@ven-app/core.ui/input.tsx";
import { Label } from "@ven-app/core.ui/label.tsx";

import { authClient } from "#lib/auth-client.ts";
import { AuthFormCard } from "./route";

export const Route = createFileRoute("/_auth/sign-in")({
	component: () => (
		<AuthFormCard>
			<SignInForm />
		</AuthFormCard>
	),
});

const loginWithCredentials = async (e: React.SubmitEvent<HTMLFormElement>) => {
	e.preventDefault();
	const formData = new FormData(e.target);
	const email = formData.get("email") as string;
	const password = formData.get("password") as string;
	const result = await authClient.signIn.email({ email, password });
	if (result.error) throw result.error;
	return result.data;
};

function SignInForm(props: React.ComponentProps<"form">) {
	return (
		<form {...props} onSubmit={loginWithCredentials} className="p-6 md:p-8">
			<div className="flex flex-col gap-6">
				<div className="flex flex-col items-center text-center">
					<h1 className="text-2xl font-bold">Welcome back</h1>
					<p className="text-muted-foreground text-balance">
						Sign in with your music provider
					</p>
				</div>
				<div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
					<span className="bg-card text-muted-foreground relative z-10 px-2">
						Or continue with
					</span>
				</div>
				<div className="grid gap-3">
					<Label htmlFor="email">Email</Label>
					<Input
						id="email"
						name="email"
						type="email"
						placeholder="m@example.com"
						required
					/>
				</div>
				<div className="grid gap-3">
					<div className="flex items-center">
						<Label htmlFor="password">Password</Label>
						{/* <a
                    href="#"
                    className="ml-auto text-sm underline-offset-2 hover:underline"
                  >
                    Forgot your password?
                  </a> */}
					</div>
					<Input id="password" name="password" type="password" required />
				</div>
				<Button type="submit" className="w-full">
					Login
				</Button>
				<div className="text-center text-sm">
					Don&apos;t have an account?{" "}
					<Link to="/sign-up" className="underline underline-offset-4">
						Sign up
					</Link>
				</div>
			</div>
		</form>
	);
}
