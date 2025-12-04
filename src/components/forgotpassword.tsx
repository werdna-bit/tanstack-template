import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { type SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { sendEmail, sendResetEmail } from "@/lib/sendEmail";
import { findEmailWithEmail, findEmailWithUsername } from "@/lib/user-helpers";
import { cn } from "@/lib/utils";

const inputSchema = z.object({
	usernameOrEmail: z
		.string()
		.min(1, "Enter your username or email")
		.trim()
		.toLowerCase(),
});
const emailSchema = z.email();

type inputType = z.infer<typeof inputSchema>;

export function ForgotPasswordForm({
	className,
	...props
}: React.ComponentProps<"div">) {
	const {
		handleSubmit,
		register,
		formState: { errors },
	} = useForm<inputType>({
		resolver: zodResolver(inputSchema),
		defaultValues: {
			usernameOrEmail: "",
		},
	});

	const findUserMutation = useMutation({
		mutationFn: (usernameOrEmail: string) => {
			const isEmail = emailSchema.safeParse(usernameOrEmail).success;
			return isEmail
				? findEmailWithEmail({ data: usernameOrEmail })
				: findEmailWithUsername({ data: usernameOrEmail });
		},
		onSuccess: async (result) => {
			toast.success(`Found user: ${result.email}`);

			if (!result.email) return;

			const { error } = await authClient.requestPasswordReset({
				email: result.email,
				redirectTo: "/accounts/password/reset",
			});

			if (error) {
				toast.error(error.message);
			} else {
				toast.success("Password reset email sent");
			}
		},
		onError: (error) => {
			toast.error(error.message || "User not found");
		},
	});

	const onSubmit: SubmitHandler<inputType> = (data) => {
		if (!data) return;
		findUserMutation.mutate(data.usernameOrEmail);
	};

	return (
		<div
			className={cn("flex flex-col gap-6 max-w-xl w-full", className)}
			{...props}
		>
			<form onSubmit={handleSubmit(onSubmit)}>
				<FieldGroup>
					<div className="flex flex-col items-center gap-4 text-center">
						<h1 className="text-xl font-bold">Trouble logging in?</h1>
						<FieldDescription className="text-center max-w-md">
							Enter your email or username and we'll send you a link to get back
							into your account.
						</FieldDescription>
					</div>
					<Field>
						<Input
							{...register("usernameOrEmail")}
							id="emailOrUsername"
							type="emailOrUsername"
							placeholder="Email or Username"
							autoComplete="off"
						/>
						{errors.usernameOrEmail && (
							<FieldError>{errors.usernameOrEmail.message}</FieldError>
						)}
					</Field>
					<Field>
						<Button className="cursor-pointer" type="submit">
							{findUserMutation.isPending ? (
								<Loader2 className="animate-spin" />
							) : (
								"Send login link"
							)}
						</Button>
					</Field>
					<FieldSeparator>Or</FieldSeparator>
					<FieldDescription className="px-6 text-center">
						<Link className="hover:underline" to="/accounts/signup">
							Create new account
						</Link>
					</FieldDescription>
				</FieldGroup>
			</form>
		</div>
	);
}
