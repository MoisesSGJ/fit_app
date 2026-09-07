export type UserType = 'professor' | 'aluno';

export interface Profile {
  id: string;
  nome: string;
  email: string;
  tipo_usuario: UserType;
  data_nascimento: string | null;
  peso: number | null;
  altura: number | null;
  foto_url: string | null;
  created_at: string;
  updated_at: string;
}