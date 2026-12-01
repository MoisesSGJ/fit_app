
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAuth } from '@/hooks/AuthProvider';
import { supabase } from '@/lib/supabase';
import { connectStudentToProfessor } from '@/services/invite.service';

type Professor = {
  nome: string;
  email: string;
};

export default function AlunoHome() {
  const { profile, logout } = useAuth();

  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [carregandoVinculo, setCarregandoVinculo] = useState(true);
  const [professor, setProfessor] = useState<Professor | null>(null);

  async function carregarVinculo() {
    if (!profile?.id) return;

    try {
      setCarregandoVinculo(true);

      const { data, error } = await supabase
        .from('professor_alunos')
        .select(`
          id,
          status,
          professor:profiles!professor_alunos_professor_id_fkey (
            nome,
            email
          )
        `)
        .eq('aluno_id', profile.id)
        .eq('status', 'ativo')
        .maybeSingle();

      if (error) throw error;

      if (data?.professor && data.professor.length > 0) {
     setProfessor(data.professor[0] as Professor);
      } else {
     setProfessor(null);
      }
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível carregar seu vínculo.',
      );
    } finally {
      setCarregandoVinculo(false);
    }
  }

  useEffect(() => {
    carregarVinculo();
  }, [profile?.id]);

  async function handleConnect() {
    if (codigo.trim().length !== 8) {
      Alert.alert('Atenção', 'Digite um código válido de 8 caracteres.');
      return;
    }

    try {
      setLoading(true);

      await connectStudentToProfessor(codigo);

      setCodigo('');

      Alert.alert('Sucesso', 'Você foi conectado ao professor!');

      await carregarVinculo();
    } catch (error) {
      Alert.alert(
        'Erro ao conectar',
        error instanceof Error
          ? error.message
          : 'Não foi possível utilizar o código.',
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
        error instanceof Error ? error.message : 'Erro ao sair.',
      );
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Área do Aluno</Text>

      <Text style={styles.welcome}>
        Olá, {profile?.nome}
      </Text>

      <Text style={styles.info}>
        Tipo de usuário: {profile?.tipo_usuario}
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Meu professor</Text>

        {carregandoVinculo ? (
          <ActivityIndicator />
        ) : professor ? (
          <>
            <Text style={styles.professorNome}>
              {professor.nome}
            </Text>
            <Text style={styles.description}>
              {professor.email}
            </Text>
            <Text style={styles.success}>
              Vínculo ativo
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.description}>
              Você ainda não está conectado a um professor.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Digite o código de convite"
              value={codigo}
              onChangeText={(texto) =>
                setCodigo(texto.toUpperCase().replace(/\s/g, ''))
              }
              maxLength={8}
              autoCapitalize="characters"
              autoCorrect={false}
            />

            <Pressable
              style={[styles.button, loading && styles.disabledButton]}
              onPress={handleConnect}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>
                  Conectar ao professor
                </Text>
              )}
            </Pressable>
          </>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Meu treino</Text>
        <Text>Treino atual</Text>
        <Text>Exercícios</Text>
        <Text>Histórico</Text>
        <Text>Estatísticas</Text>
      </View>

      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.buttonText}>Sair</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
  },
  welcome: {
    fontSize: 20,
    marginBottom: 8,
  },
  info: {
    color: '#666',
    marginBottom: 24,
  },
  card: {
    padding: 20,
    borderRadius: 12,
    backgroundColor: '#eee',
    gap: 12,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  description: {
    color: '#555',
  },
  professorNome: {
    fontSize: 18,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 15,
    fontSize: 18,
    letterSpacing: 2,
    textAlign: 'center',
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
  success: {
    color: 'green',
    fontWeight: '600',
  },
  logoutButton: {
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#555',
    alignItems: 'center',
  },
});
