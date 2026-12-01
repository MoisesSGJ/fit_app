
import { supabase } from '@/lib/supabase';

function gerarCodigo(): string {
  const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  let codigo = '';

  for (let i = 0; i < 8; i++) {
    const indice = Math.floor(Math.random() * caracteres.length);
    codigo += caracteres[indice];
  }

  return codigo;
}

export async function generateInviteCode(
  professorId: string,
  validadeHoras = 24,
) {
  const codigo = gerarCodigo();

  const expiresAt = new Date(
    Date.now() + validadeHoras * 60 * 60 * 1000,
  ).toISOString();

  const { data, error } = await supabase
    .from('invite_codes')
    .insert({
      code: codigo,
      professor_id: professorId,
      expires_at: expiresAt,
    })
    .select()
    .single();

  if (error) {
    throw new Error(
      `Não foi possível gerar o código: ${error.message}`,
    );
  }

  return data;
}

export async function connectStudentToProfessor(code: string) {
  const { data, error } = await supabase.rpc('redeem_invite_code', {
    p_code: code.trim().toUpperCase(),
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
