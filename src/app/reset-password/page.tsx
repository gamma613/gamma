import { ResetPasswordForm } from '../../modules/auth/components/ResetPasswordForm';

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;

  return <ResetPasswordForm token={token} hasInvalidToken={error === 'INVALID_TOKEN'} />;
}
