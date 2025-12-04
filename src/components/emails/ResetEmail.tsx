import {
	Body,
	Button,
	Container,
	Head,
	Heading,
	Html,
	Link,
	Preview,
	Section,
	Tailwind,
	Text,
} from "@react-email/components";

interface ResetEmailProps {
	email: string;
	resetLink: string;
	username: string;
}

const PasswordResetEmail = ({
	email,
	resetLink,
	username,
}: ResetEmailProps) => {
	return (
		<Html lang="en" dir="ltr">
			<Tailwind>
				<Head />
				<Preview>Reset your account password</Preview>
				<Body className="bg-gray-100 font-sans py-[40px]">
					<Container className="bg-white rounded-[8px] px-[32px] py-[40px] mx-auto max-w-[600px]">
						{/* Header */}
						<Section className="text-center mb-[32px]">
							<Heading className="text-[24px] font-bold text-gray-900 m-0">
								Password Reset Request
							</Heading>
						</Section>

						{/* Main Content */}
						<Section className="mb-[32px]">
							<Text className="text-[16px] text-gray-700 leading-[24px] mb-[16px]">
								Hello {username},
							</Text>

							<Text className="text-[16px] text-gray-700 leading-[24px] mb-[16px]">
								We received a request to reset the password for your account
								associated with <strong>{email}</strong>.
							</Text>

							<Text className="text-[16px] text-gray-700 leading-[24px] mb-[24px]">
								Click the button below to create a new password:
							</Text>

							{/* Reset Button */}
							<Section className="text-center mb-[24px]">
								<Button
									href={resetLink}
									className="bg-blue-600 text-white px-[32px] py-[12px] rounded-[8px] text-[16px] font-semibold no-underline box-border inline-block"
								>
									Reset Password
								</Button>
							</Section>

							<Text className="text-[14px] text-gray-600 leading-[20px] mb-[16px]">
								If the button doesn't work, copy and paste this link into your
								browser:
							</Text>

							<Text className="text-[14px] text-blue-600 leading-[20px] mb-[24px] break-all">
								<Link href={resetLink} className="text-blue-600 underline">
									{resetLink}
								</Link>
							</Text>

							{/* Security Notice */}
							<Section className="bg-yellow-50 border-l-[4px] border-yellow-400 px-[16px] py-[12px] mb-[24px]">
								<Text className="text-[14px] text-yellow-800 leading-[20px] m-0">
									<strong>Security Notice:</strong> This link will expire in 24
									hours. If you didn't request this password reset, please
									ignore this email or contact our support team.
								</Text>
							</Section>

							<Text className="text-[16px] text-gray-700 leading-[24px] mb-[16px]">
								If you're having trouble accessing your account, please don't
								hesitate to contact our support team.
							</Text>

							<Text className="text-[16px] text-gray-700 leading-[24px]">
								Best regards,
								<br />
								The Security Team
							</Text>
						</Section>

						{/* Footer */}
						<Section className="border-t border-gray-200 pt-[24px] mt-[40px]">
							<Text className="text-[12px] text-gray-500 leading-[16px] text-center m-0">
								This email was sent to {email}. If you have questions, contact
								us at support@example.com
							</Text>
							<Text className="text-[12px] text-gray-500 leading-[16px] text-center m-0 mt-[8px]">
								Example Company, 123 Security Street, Safe City, SC 12345
							</Text>
							<Text className="text-[12px] text-gray-500 leading-[16px] text-center m-0 mt-[8px]">
								© 2024 Example Company. All rights reserved.
							</Text>
						</Section>
					</Container>
				</Body>
			</Tailwind>
		</Html>
	);
};

export default PasswordResetEmail;
