import { createServerFn } from "@tanstack/react-start";
import { Resend } from "resend";
import PasswordResetEmail from "@/components/emails/ResetEmail";

export const sendResetEmail = createServerFn({
	method: "POST",
})
	.inputValidator(
		(data: {
			email: string;
			username: string;
			sender: string;
			url: string;
			subject: string;
		}) => data,
	)
	.handler(async ({ data }) => {
		if (!data) {
			throw new Error("Input is required");
		}
		const resend = new Resend(import.meta.env.RESEND_API_KEY);

		const { data: result, error } = await resend.emails.send({
			from: data.sender,
			to: [data.email],
			subject: data.subject,
			react: PasswordResetEmail({
				email: data.email,
				username: data.username,
				resetLink: data.url,
			}),
		});

		if (error) {
			return console.error({ error });
		}

		console.log({ data: result });
		return { success: true, data: result };
	});

export const sendEmail = createServerFn({
	method: "POST",
})
	.inputValidator(
		(data: { email: string; sender: string; subject: string }) => data,
	)
	.handler(async ({ data }) => {
		if (!data.email) {
			throw new Error("Email is required");
		}
		const resend = new Resend(import.meta.env.RESEND_API_KEY);

		const { data: result, error } = await resend.emails.send({
			from: data.sender,
			to: [data.email],
			subject: data.subject,
			html: "<strong>It works!</strong>",
		});

		if (error) {
			return console.error({ error });
		}

		console.log({ data: result });
		return { success: true, data: result };
	});
