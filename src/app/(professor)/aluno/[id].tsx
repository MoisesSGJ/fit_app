
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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

type Aluno = {
  id: string;
  nome: string;
  email: string;
  peso: number | null;
  altura: number | null;
  data_nascimento: string | null;
  created_at: string;
};

export default function PerfilAluno() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  const router = useRouter();

  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function carregarAluno() {
      if (!id || !profile?.id) return;

      try {
        setLoading(true);

        // Primeiro confirma que o aluno pertence à equipe do professor.
        const { data: vinculo, error: vinculoError } = await supabase
          .from('professor_alunos')
          .select('id')
          .eq('professor_id', profile.id)
          .eq('aluno_id', id)
          .eq('status', 'ativo')
          .maybeSingle();

        if (vinculoError) throw vinculoError;

        if (!vinculo) {
          throw new Error('Este aluno não possui vínculo ativo com você.');
        }

        const { data, error } = await supabase
          .from('profiles')
          .select('id, nome, email, peso, altura, data_nascimento, created_at')
          .eq('id', id)
          .eq('tipo_usuario', 'aluno')
          .single();

        if (error) throw error;

        setAluno(data as Aluno);
      } catch (error) {
        Alert.alert(
          'Erro',
          error instanceof Error
            ? error.message
            : 'Não foi possível carregar o perfil.',
          [{ text: 'Voltar', onPress: () => router.back() }],
        );
      } finally {
        setLoading(false);
      }
    }

    carregarAluno();
  }, [id, profile?.id, router]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Carregando perfil...</Text>
      </View>
    );
  }

  if (!aluno) {
    return (
      <View style={styles.center}>
        <Text>Aluno não encontrado.</Text>
        <Pressable style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Voltar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Perfil do aluno', headerShown: true }} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
        <Text style={styles.title}>{aluno.nome}</Text>
        <Text style={styles.email}>{aluno.email}</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dados pessoais</Text>

          <Text style={styles.label}>Data de nascimento</Text>
          <Text style={styles.value}>
            {aluno.data_nascimento
              ? new Date(`${aluno.data_nascimento}T12:00:00`).toLocaleDateString('pt-BR')
              : 'Não informada'}
          </Text>

          <Text style={styles.label}>Peso</Text>
          <Text style={styles.value}>
            {aluno.peso != null ? `${aluno.peso} kg` : 'Não informado'}
          </Text>

          <Text style={styles.label}>Altura</Text>
          <Text style={styles.value}>
            {aluno.altura != null ? `${aluno.altura} cm` : 'Não informada'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Treinamento</Text>
          <Text style={styles.description}>
            Nesta área vamos implementar a criação e o acompanhamento dos treinos.
          </Text>

          <Pressable
            style={[styles.button, styles.disabledButton]}
            disabled
          >
            <Text style={styles.buttonText}>Criar treino — próxima etapa</Text>
          </Pressable>
        </View>

        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>Voltar para meus alunos</Text>
        </Pressable>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    padding: 24,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  email: {
    color: '#666',
    marginTop: 6,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#eee',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  label: {
    color: '#666',
    marginTop: 8,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    color: '#555',
  },
  button: {
    backgroundColor: '#222',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  backButton: {
    padding: 16,
    alignItems: 'center',
  },
  backText: {
    color: '#2563eb',
    fontWeight: '600',
  },
});
