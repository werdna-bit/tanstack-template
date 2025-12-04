import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useParams, useRouter } from "@tanstack/react-router";
import { EyeIcon, EyeOff, Loader2 } from "lucide-react";
import { useState } from "react";
import { type SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { signInEmail } from "@/auth/signInEmail";
import { signInUsername } from "@/auth/signInUsername";
import { Button } from "@/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const LoginSchema = z.object({
	usernameOrEmail: z
		.string()
		.min(1, "Enter your username or email")
		.trim()
		.toLowerCase(),
	password: z
		.string()
		.min(8, "Password must be at least 8 characters")
		.max(128, "Password is too long"),
});

const EmailSchema = z.email();

type LoginType = z.infer<typeof LoginSchema>;

interface LoginFormProps extends React.ComponentProps<"form"> {
	redirect?: string;
}

export function LoginForm({ redirect, className, ...props }: LoginFormProps) {
	const router = useRouter();

	const [view, setView] = useState<boolean>(false);

	const {
		register,
		handleSubmit,
		formState: { errors, isDirty },
	} = useForm<LoginType>({
		resolver: zodResolver(LoginSchema),
	});

	const loginMutation = useMutation({
		mutationFn: async ({ password, usernameOrEmail }: LoginType) => {
			const isEmail = EmailSchema.safeParse(usernameOrEmail).success;

			const result = isEmail
				? await signInEmail({ email: usernameOrEmail, password })
				: await signInUsername({ username: usernameOrEmail, password });

			return result.message;
		},
		onSuccess: (message) => {
			toast.success(message);
			router.navigate({ to: redirect || "/" });
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	const onSubmit: SubmitHandler<LoginType> = (data) => {
		loginMutation.mutate({
			password: data.password,
			usernameOrEmail: data.usernameOrEmail,
		});
	};
	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className={cn("flex flex-col w-full max-w-xl  gap-6", className)}
			{...props}
		>
			<FieldGroup>
				<div className="flex flex-col items-center gap-1 text-center">
					<h1 className="text-2xl font-bold">Login to your account</h1>
					<p className="text-muted-foreground text-sm text-balance">
						Enter your email below to login to your account
					</p>
				</div>
				<Field>
					<FieldLabel htmlFor="usernameOrEmail">Email or Username</FieldLabel>
					<Input
						{...register("usernameOrEmail")}
						id="usernameOrEmail"
						type="text"
						placeholder="Enter your username or email"
						autoComplete="off"
					/>
					{errors.usernameOrEmail && (
						<FieldError>{errors.usernameOrEmail.message}</FieldError>
					)}
				</Field>
				<Field>
					<div className="flex items-center">
						<FieldLabel htmlFor="password">Password</FieldLabel>
						<Link
							to={"/accounts/forgot-password"}
							className="ml-auto text-sm underline-offset-4 hover:underline"
						>
							Forgot your password?
						</Link>
					</div>
					<div className="w-full relative">
						<Input
							{...register("password")}
							id="password"
							type={view ? "text" : "password"}
							placeholder="Password"
							autoComplete="off"
						/>
						<button
							onClick={() => setView((prev) => !prev)}
							type="button"
							className="absolute cursor-pointer hover:scale-90 transition-scale duration-300 ease-in-out top-1/2 right-4 -translate-y-1/2"
						>
							{!view ? <EyeIcon className="w-4" /> : <EyeOff className="w-4" />}
						</button>
					</div>
					{errors.password && (
						<FieldError>{errors.password.message}</FieldError>
					)}
				</Field>
				<Field>
					<Button disabled={loginMutation.isPending || !isDirty} type="submit">
						{loginMutation.isPending ? (
							<Loader2 className="w-4 animate-spin" />
						) : (
							<p>Login</p>
						)}
					</Button>
				</Field>
				<FieldSeparator>Or continue with</FieldSeparator>
				<Field>
					<Button variant="outline" type="button">
						<svg
							aria-hidden="true"
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 0 24 24"
						>
							<path
								d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
								fill="currentColor"
							/>
						</svg>
						Login with GitHub
					</Button>
					<FieldDescription className="text-center">
						Don&apos;t have an account?{" "}
						<Link
							to={"/accounts/signup"}
							className="underline underline-offset-4"
						>
							Sign up
						</Link>
					</FieldDescription>
				</Field>
			</FieldGroup>
		</form>
	);
}
