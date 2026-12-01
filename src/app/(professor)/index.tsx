
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAuth } from '@/hooks/AuthProvider';
import { supabase } from '@/lib/supabase';
import { generateInviteCode } from '@/services/invite.service';

type Aluno = {
  id: string;
  nome: string;
  email: string;
  peso: number | null;
  altura: number | null;
};

export default function ProfessorHome() {
  const { profile, logout } = useAuth();
  const router = useRouter();

  const [codigo, setCodigo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [loadingAlunos, setLoadingAlunos] = useState(true);

  const carregarAlunos = useCallback(async () => {
    if (!profile?.id) {
      setLoadingAlunos(false);
      return;
    }

    try {
      setLoadingAlunos(true);

      const { data: vinculos, error: vinculosError } = await supabase
        .from('professor_alunos')
        .select('aluno_id')
        .eq('professor_id', profile.id)
        .eq('status', 'ativo');

      if (vinculosError) throw vinculosError;

      const idsAlunos = (vinculos ?? []).map(
        (vinculo) => vinculo.aluno_id,
      );

      if (idsAlunos.length === 0) {
        setAlunos([]);
        return;
      }

      const { data: perfis, error: perfisError } = await supabase
        .from('profiles')
        .select('id, nome, email, peso, altura')
        .in('id', idsAlunos);

      if (perfisError) throw perfisError;

      setAlunos((perfis ?? []) as Aluno[]);
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível carregar os alunos.',
      );
    } finally {
      setLoadingAlunos(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    carregarAlunos();
  }, [carregarAlunos]);

  async function handleGenerateCode() {
    if (!profile) {
      Alert.alert('Erro', 'Perfil do professor não encontrado.');
      return;
    }

    try {
      setLoading(true);

      const invite = await generateInviteCode(profile.id);

      setCodigo(invite.code);

      Alert.alert(
        'Código gerado',
        `Seu código é ${invite.code}`,
      );
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível gerar o código.',
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Erro ao sair.',
      );
    }
  }

  function abrirPerfilAluno(alunoId: string) {
    router.push({
      pathname: '/(professor)/aluno/[id]',
      params: { id: alunoId },
    });
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
    >
      <Text style={styles.title}>Área do Professor</Text>

      <Text style={styles.welcome}>
        Olá, {profile?.nome}
      </Text>

      {/* Convites */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Convidar aluno
        </Text>

        <Text style={styles.description}>
          Gere um código e envie para o aluno entrar na sua equipe.
        </Text>

        <Pressable
          style={[styles.button, loading && styles.disabledButton]}
          onPress={handleGenerateCode}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              Gerar código
            </Text>
          )}
        </Pressable>

        {codigo && (
          <View style={styles.codeContainer}>
            <Text style={styles.codeLabel}>
              Código do convite
            </Text>

            <Text style={styles.code}>
              {codigo}
            </Text>

            <Text style={styles.expiration}>
              Válido por 24 horas
            </Text>
          </View>
        )}
      </View>

      {/* Lista de alunos */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.cardTitle}>
            Meus alunos
          </Text>

          <Pressable onPress={carregarAlunos}>
            <Text style={styles.refreshText}>
              Atualizar
            </Text>
          </Pressable>
        </View>

        <Text style={styles.description}>
          Alunos com vínculo ativo na sua equipe.
        </Text>

        {loadingAlunos ? (
          <ActivityIndicator />
        ) : alunos.length === 0 ? (
          <Text style={styles.emptyText}>
            Você ainda não possui alunos vinculados.
          </Text>
        ) : (
          <>
            <Text style={styles.totalAlunos}>
              Total de alunos: {alunos.length}
            </Text>

            {alunos.map((aluno) => (
              <Pressable
                key={aluno.id}
                style={styles.alunoItem}
                onPress={() => abrirPerfilAluno(aluno.id)}
              >
                <Text style={styles.alunoNome}>
                  {aluno.nome}
                </Text>

                <Text style={styles.alunoEmail}>
                  {aluno.email}
                </Text>

                <Text style={styles.alunoInfo}>
                  Peso: {aluno.peso != null ? `${aluno.peso} kg` : 'Não informado'}
                </Text>

                <Text style={styles.alunoInfo}>
                  Altura: {aluno.altura != null ? `${aluno.altura} cm` : 'Não informada'}
                </Text>

                <Text style={styles.refreshText}>
                  Ver perfil →
                </Text>
              </Pressable>
            ))}
          </>
        )}
      </View>

      {/* Próximas funcionalidades */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Próximas funcionalidades
        </Text>

        <Text>Criar treinos</Text>
        <Text>Catálogo de exercícios</Text>
        <Text>Estatísticas</Text>
        <Text>Relatórios</Text>
      </View>

      <Pressable
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Text style={styles.logoutText}>
          Sair
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: '#fff',
  },

  container: {
    padding: 24,
    paddingTop: 50,
    paddingBottom: 40,
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
  },

  welcome: {
    fontSize: 20,
    marginBottom: 24,
  },

  card: {
    padding: 20,
    borderRadius: 12,
    backgroundColor: '#eee',
    marginBottom: 16,
    gap: 10,
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
  },

  description: {
    color: '#666',
  },

  button: {
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#222',
    alignItems: 'center',
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  codeContainer: {
    marginTop: 10,
    alignItems: 'center',
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#fff',
  },

  codeLabel: {
    fontSize: 14,
    color: '#666',
  },

  code: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 4,
  },

  expiration: {
    marginTop: 6,
    fontSize: 13,
    color: '#666',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  refreshText: {
    color: '#2563eb',
    fontWeight: '600',
  },

  emptyText: {
    color: '#666',
    paddingVertical: 10,
  },

  totalAlunos: {
    fontWeight: '600',
    marginBottom: 4,
  },

  alunoItem: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#fff',
    gap: 5,
    marginTop: 6,
  },

  alunoNome: {
    fontSize: 17,
    fontWeight: '700',
  },

  alunoEmail: {
    color: '#666',
    marginBottom: 4,
  },

  alunoInfo: {
    fontSize: 14,
    color: '#555',
  },

  logoutButton: {
    padding: 16,
    alignItems: 'center',
  },

  logoutText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
