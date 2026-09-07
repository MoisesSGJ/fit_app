import { supabase } from '@/lib/supabase';

export type UserType = 'professor' | 'aluno';

interface RegisterData {
  nome: string;
  email: string;
  senha: string;
  tipo_usuario: UserType;
}

export async function registerUser({
  nome,
  email,
  senha,
  tipo_usuario,
}: RegisterData) {
  const emailNormalizado = email.trim().toLowerCase();
  const nomeNormalizado = nome.trim();

  const { data, error } = await supabase.auth.signUp({
    email: emailNormalizado,
    password: senha,
    options: {
      data: {
        nome: nomeNormalizado,
        tipo_usuario,
      },
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  if (!data.user) {
    throw new Error('O Supabase não retornou o usuário criado.');
  }

  return data.user;
}

export async function loginUser(email: string, senha: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password: senha,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data.user;
}

export async function logoutUser() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}