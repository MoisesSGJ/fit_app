import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/hooks/AuthProvider';

export default function AlunoHome() {
  const { profile, logout } = useAuth();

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
        <Text style={styles.cardTitle}>Meu treino</Text>

        <Text>• Treino atual</Text>
        <Text>• Exercícios</Text>
        <Text>• Histórico</Text>
        <Text>• Estatísticas</Text>
      </View>

      <Pressable style={styles.button} onPress={handleLogout}>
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
    gap: 8,
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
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
});