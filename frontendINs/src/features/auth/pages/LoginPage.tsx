import { useNavigate } from 'react-router-dom';
import { AuthPromptSheet } from '@/features/auth/components/AuthPromptSheet';

export default function LoginPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh bg-bg">
      <AuthPromptSheet onClose={() => navigate('/', { replace: true })} />
    </div>
  );
}
