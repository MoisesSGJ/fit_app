import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAuth } from '@/hooks/AuthProvider';
import { generateInviteCode } from '@/services/invite.service';

export default function ProfessorHome() {
  const { profile, logout } = useAuth();

  const [codigo, setCodigo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Área do Professor</Text>

      <Text style={styles.welcome}>
        Olá, {profile?.nome}
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Convidar aluno
        </Text>

        <Text style={styles.description}>
          Gere um código e envie para o aluno entrar na sua equipe.
        </Text>

        <Pressable
          style={styles.button}
          onPress={handleGenerateCode}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator />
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

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Dashboard
        </Text>

        <Text>• Meus alunos</Text>
        <Text>• Criar treino</Text>
        <Text>• Exercícios</Text>
        <Text>• Estatísticas</Text>
        <Text>• Relatórios</Text>
      </View>

      <Pressable
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Text style={styles.logoutText}>
          Sair
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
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
    gap: 8,
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },

  description: {
    color: '#666',
    marginBottom: 8,
  },

  button: {
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#222',
    alignItems: 'center',
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  codeContainer: {
    marginTop: 16,
    alignItems: 'center',
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#fff',
  },

  codeLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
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

  logoutButton: {
    padding: 16,
    alignItems: 'center',
  },

  logoutText: {
    fontSize: 16,
    fontWeight: '600',
  },
});