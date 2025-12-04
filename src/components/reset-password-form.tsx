import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useRouter } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { type SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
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
import { cn } from "@/lib/utils";

const PASSWORD_REGEX =
	/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;

const ERROR_MESSAGES = {
	password: {
		required: "Password is required",
		tooShort: "Password must be at least 8 characters",
		tooLong: "Password must be at most 128 characters",
		weak: "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
	},
	confirmPassword: {
		required: "Please confirm your password",
		mismatch: "Passwords do not match",
	},
};

const ResetSchema = z
	.object({
		password: z
			.string({ message: ERROR_MESSAGES.password.required })
			.min(8, ERROR_MESSAGES.password.tooShort)
			.max(128, ERROR_MESSAGES.password.tooLong)
			.regex(PASSWORD_REGEX, ERROR_MESSAGES.password.weak),
		confirmPassword: z.string({
			message: ERROR_MESSAGES.confirmPassword.required,
		}),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: ERROR_MESSAGES.confirmPassword.mismatch,
		path: ["confirmPassword"],
	});

type ResetType = z.infer<typeof ResetSchema>;

interface ResetFormProps extends React.ComponentProps<"form"> {
	token: string;
}

export function ResetForm({ token, className, ...props }: ResetFormProps) {
	const router = useRouter();

	const {
		register,
		handleSubmit,
		formState: { errors, isDirty },
	} = useForm<ResetType>({
		resolver: zodResolver(ResetSchema),
		defaultValues: {
			password: "",
			confirmPassword: "",
		},
	});

	const resetMutation = useMutation({
		mutationFn: async (password: string) => {
			const { error } = await authClient.resetPassword({
				token,
				newPassword: password,
			});
			if (error) {
				throw new Error(error.message || "Failed to reset password");
			}
			return { success: true };
		},
		onSuccess: () => {
			toast.success("Successfully changed user password");
			router.navigate({ to: "/accounts/login" });
		},
		onError: (error) => {
			toast.error(error.message || "Failed to reset password");
		},
	});

	const onSubmit: SubmitHandler<ResetType> = (data) => {
		if (!token) {
			toast.error("Invalid or missing reset token");
			return;
		}
		resetMutation.mutate(data.password);
	};
	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className={cn("flex flex-col w-full max-w-xl  gap-6", className)}
			{...props}
		>
			<FieldGroup>
				<div className="flex flex-col items-center gap-1 text-center">
					<h1 className="text-2xl font-bold">Create A Strong Password</h1>
					<p className="text-muted-foreground text-sm text-balance">
						Your password must be at least 6 characters and should include a
						combination of numbers, letters and special characters (!$@%).
					</p>
				</div>

				<Field>
					<div className="w-full relative">
						<Input
							{...register("password")}
							id="password"
							type="password"
							placeholder="Enter new password"
							autoComplete="new-password"
						/>
					</div>
					{errors.password && (
						<FieldError>{errors.password.message}</FieldError>
					)}
				</Field>
				<Field>
					<div className="w-full relative">
						<Input
							{...register("confirmPassword")}
							id="confirmPassword"
							type="password"
							placeholder="Enter new password, again"
							autoComplete="new-password"
						/>
					</div>
					{errors.confirmPassword && (
						<FieldError>{errors.confirmPassword.message}</FieldError>
					)}
				</Field>
				<Field>
					<Button disabled={resetMutation.isPending || !isDirty} type="submit">
						{resetMutation.isPending ? (
							<Loader2 className="w-4 animate-spin" />
						) : (
							<p>Reset Password</p>
						)}
					</Button>
				</Field>
				<FieldSeparator>Or continue with</FieldSeparator>
				<Field>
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
