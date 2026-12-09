import { redirect } from 'next/navigation';
import LoginForm from '@/components/admin/LoginForm';
import { isAuthed, passwordConfigured } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  if (await isAuthed()) redirect('/admin');
  return (
    <div className="ad-login-wrap">
      <LoginForm configured={passwordConfigured()} />
    </div>
  );
}
