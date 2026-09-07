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

export async function findInviteCode(code: string) {
  const codigoNormalizado = code.trim().toUpperCase();

  const { data, error } = await supabase
    .from('invite_codes')
    .select('*')
    .eq('code', codigoNormalizado)
    .eq('used', false)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  if (error) {
    throw new Error(
      `Erro ao consultar código: ${error.message}`,
    );
  }

  if (!data) {
    throw new Error(
      'Código inválido, expirado ou já utilizado.',
    );
  }

  return data;
}


export async function connectStudentToProfessor(
  alunoId: string,
  code: string,
) {
  const invite = await findInviteCode(code);

  const { data: existingLink, error: existingError } = await supabase
    .from('professor_alunos')
    .select('id, status')
    .eq('professor_id', invite.professor_id)
    .eq('aluno_id', alunoId)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Erro ao verificar vínculo: ${existingError.message}`,
    );
  }

  if (existingLink) {
    throw new Error(
      'Este aluno já possui um vínculo com este professor.',
    );
  }

  const { data: relationship, error: relationshipError } =
    await supabase
      .from('professor_alunos')
      .insert({
        professor_id: invite.professor_id,
        aluno_id: alunoId,
        status: 'ativo',
      })
      .select()
      .single();

  if (relationshipError) {
    throw new Error(
      `Não foi possível criar o vínculo: ${relationshipError.message}`,
    );
  }

  const { error: updateError } = await supabase
    .from('invite_codes')
    .update({
      used: true,
      used_by: alunoId,
    })
    .eq('id', invite.id);

  if (updateError) {
    throw new Error(
      `Vínculo criado, mas não foi possível atualizar o código: ${updateError.message}`,
    );
  }

  return relationship;
}