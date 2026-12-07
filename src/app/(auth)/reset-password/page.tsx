import { ResetPasswordForm } from './reset-password-form';

export const metadata = { title: 'Buat password baru' };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const token = typeof params.token === 'string' ? params.token : '';
  const invalidLink = typeof params.error === 'string';

  return <ResetPasswordForm token={token} invalidLink={invalidLink} />;
}
