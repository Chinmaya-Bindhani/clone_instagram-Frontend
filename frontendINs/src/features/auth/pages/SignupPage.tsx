import { useNavigate } from 'react-router-dom';
import { AuthPromptSheet } from '@/features/auth/components/AuthPromptSheet';

export default function SignupPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh bg-bg">
      <AuthPromptSheet initialMode="signup" onClose={() => navigate('/', { replace: true })} />
    </div>
  );
}
