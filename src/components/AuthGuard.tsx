import { Redirect, useSegments } from 'expo-router';

import { useAuth } from '@/hooks/AuthProvider';

export function AuthGuard() {
  const { session, profile, loading } = useAuth();
  const segments = useSegments();

  if (loading) {
    return null;
  }

  const firstSegment = segments[0];

  const insideAuth = firstSegment === '(auth)';
  const insideProfessor = firstSegment === '(professor)';
  const insideAluno = firstSegment === '(aluno)';

  // Usuário não está logado
  if (!session) {
    if (insideAuth) {
      return null;
    }

    return <Redirect href="/(auth)/login" />;
  }

  // Usuário está logado, mas ainda não temos o perfil
  if (!profile) {
    return null;
  }

  // Professor tentando acessar área de aluno
  if (profile.tipo_usuario === 'professor' && insideAluno) {
    return <Redirect href="/(professor)" />;
  }

  // Aluno tentando acessar área de professor
  if (profile.tipo_usuario === 'aluno' && insideProfessor) {
    return <Redirect href="/(aluno)" />;
  }

  // Usuário logado tentando voltar para login/cadastro
  if (insideAuth) {
    if (profile.tipo_usuario === 'professor') {
      return <Redirect href="/(professor)" />;
    }

    return <Redirect href="/(aluno)" />;
  }

  return null;
}