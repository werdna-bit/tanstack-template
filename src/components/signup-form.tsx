import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useRouter } from "@tanstack/react-router";
import { EyeIcon, EyeOff, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { type SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { signUp } from "@/auth/signUp";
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
import { useDebounce } from "@/hooks/useDebounce";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const USERNAME_REGEX = /^[a-zA-Z0-9._]+$/;
const PASSWORD_REGEX =
	/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;

const ERROR_MESSAGES = {
	username: {
		required: "Username is required",
		tooShort: "Username must be at least 3 characters",
		tooLong: "Username must be at most 30 characters",
		invalid:
			"Username can only contain letters, numbers, periods, and underscores",
		reserved: "This username is not available",
	},
	email: {
		required: "Email is required",
		invalid: "Please enter a valid email address",
	},
	password: {
		required: "Password is required",
		tooShort: "Password must be at least 8 characters",
		tooLong: "Password must be at most 128 characters",
		weak: "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
	},
	name: {
		required: "Full name is required",
		tooShort: "Name must be at least 2 characters",
		tooLong: "Name must be at most 50 characters",
	},
	dateOfBirth: {
		required: "Date of birth is required",
		invalid: "Invalid date",
		tooYoung: "You must be at least 13 years old to sign up",
		tooOld: "Please enter a valid birth year",
	},
};

const RESERVED_USERNAMES = [
	"admin",
	"administrator",
	"root",
	"support",
	"help",
	"api",
	"about",
	"settings",
	"explore",
	"discover",
	"instagram",
];

export const signUpSchema = z.object({
	email: z
		.email(ERROR_MESSAGES.email.invalid)
		.min(1, ERROR_MESSAGES.email.required)
		.toLowerCase()
		.trim(),

	username: z
		.string({ message: ERROR_MESSAGES.username.required })
		.min(3, ERROR_MESSAGES.username.tooShort)
		.max(30, ERROR_MESSAGES.username.tooLong)
		.regex(USERNAME_REGEX, ERROR_MESSAGES.username.invalid)
		.toLowerCase()
		.trim()
		.refine(
			(username) => !RESERVED_USERNAMES.includes(username),
			ERROR_MESSAGES.username.reserved,
		),

	name: z
		.string({ message: ERROR_MESSAGES.name.required })
		.min(2, ERROR_MESSAGES.name.tooShort)
		.max(50, ERROR_MESSAGES.name.tooLong)
		.trim(),

	password: z
		.string({ message: ERROR_MESSAGES.password.required })
		.min(8, ERROR_MESSAGES.password.tooShort)
		.max(128, ERROR_MESSAGES.password.tooLong)
		.regex(PASSWORD_REGEX, ERROR_MESSAGES.password.weak),
});
type signUpType = z.infer<typeof signUpSchema>;

export function SignupForm({
	className,
	...props
}: React.ComponentProps<"form">) {
	const router = useRouter();
	const [view, setView] = useState<boolean>(false);

	const {
		register,
		handleSubmit,
		watch,
		setError,
		clearErrors,
		formState: { errors },
	} = useForm<signUpType>({
		resolver: zodResolver(signUpSchema),
		defaultValues: {
			email: "",
			password: "",
			username: "",
			name: "",
		},
	});
	const signUpMutation = useMutation({
		mutationFn: async ({ email, name, password, username }: signUpType) => {
			const { message } = await signUp({
				email,
				username,
				password,
				name,
			});
			return message;
		},
		onSuccess: (message) => {
			toast.success(message);
			router.navigate({ to: "/" });
		},
		onError: (error) => {
			toast.error(error.message || "Sign up failed. Please try again.");
		},
	});
	const username = watch("username");
	const usernameDebounce = useDebounce(username);

	const [usernameAvailable, setUsernameAvailable] = useState(false);

	const checkUsername = useMutation({
		mutationFn: async (username: string) => {
			const { data: response } = await authClient.isUsernameAvailable({
				username,
			});

			return response;
		},
		onSuccess: (response) => {
			if (response?.available) {
				setUsernameAvailable(true);
				clearErrors("username");
			} else {
				setUsernameAvailable(false);
				setError("username", {
					type: "manual",
					message: "Username not available",
				});
			}
		},
		onError: (error) => {
			console.error(error.message);
		},
	});

	useEffect(() => {
		if (!usernameDebounce || usernameDebounce.length < 3) return;
		checkUsername.mutate(usernameDebounce);

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [usernameDebounce, checkUsername.mutate]);

	const onSubmit: SubmitHandler<signUpType> = (data) => {
		if (!usernameAvailable) {
			setError("username", {
				type: "manual",
				message: "Please choose an available username",
			});
			return;
		}
		signUpMutation.mutate(data);
	};

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className={cn("flex flex-col gap-6 max-w-xl w-full", className)}
			{...props}
		>
			<FieldGroup>
				<div className="flex flex-col items-center gap-1 text-center">
					<h1 className="text-2xl font-bold">Create your account</h1>
					<p className="text-muted-foreground text-sm text-balance">
						Fill in the form below to create your account
					</p>
				</div>

				<Field>
					<FieldLabel htmlFor="name">Full Name</FieldLabel>
					<Input
						{...register("name")}
						id="name"
						type="text"
						placeholder="John Doe"
					/>
					{errors.name && <FieldError>{errors.name.message}</FieldError>}
				</Field>

				<Field>
					<FieldLabel htmlFor="email">Email</FieldLabel>
					<Input
						{...register("email")}
						id="email"
						type="email"
						placeholder="m@example.com"
					/>
					{errors.email ? (
						<FieldError>{errors.email.message}</FieldError>
					) : (
						<FieldDescription>
							We&apos;ll use this to contact you. We will not share your email
							with anyone else.
						</FieldDescription>
					)}
				</Field>
				<Field>
					<FieldLabel htmlFor="username">Username</FieldLabel>
					<Input
						{...register("username")}
						id="username"
						type="text"
						placeholder="johndoe"
					/>
					{errors.username && (
						<FieldError>{errors.username.message}</FieldError>
					)}
				</Field>
				<div className="w-full relative">
					<Field>
						<FieldLabel htmlFor="password">Password</FieldLabel>
						<Input
							type={view ? "text" : "password"}
							{...register("password")}
							id="password"
						/>
						{errors.password ? (
							<FieldError> {errors.password.message}</FieldError>
						) : (
							<FieldDescription>
								Must be at least 8 characters long.
							</FieldDescription>
						)}
					</Field>
					<button
						onClick={() => setView((prev) => !prev)}
						type="button"
						className="absolute cursor-pointer hover:scale-90 transition-scale duration-300 ease-in-out top-1/2 right-4 -translate-y-1/2"
					>
						{!view ? <EyeIcon className="w-4" /> : <EyeOff className="w-4" />}
					</button>
				</div>

				<Field>
					<Button type="submit">
						{signUpMutation.isPending ? (
							<Loader2 className="animate-spin" />
						) : (
							<p>Create Account </p>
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
						Sign up with GitHub
					</Button>
					<FieldDescription className="px-6 text-center">
						Already have an account? <Link to="/accounts/login">Sign in</Link>
					</FieldDescription>
				</Field>
			</FieldGroup>
		</form>
	);
}
