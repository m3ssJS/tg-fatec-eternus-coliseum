import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StorageService from '../services/storage';

const CriarCampeonatoScreen = ({ navigation, route }) => {
  const { modalidade } = route.params;
  const [nomeCampeonato, setNomeCampeonato] = useState('');
  const [fasesCampeonato, setFasesCampeonato] = useState('pontos_corridos');
  const [carregando, setCarregando] = useState(false);

  const fases = [
    {
      id: 'pontos_corridos',
      titulo: 'Pontos corridos',
      descricao: 'Todos jogam contra todos'
    },
    {
      id: 'pontos_eliminatorias',
      titulo: 'Pontos corridos + Eliminatórias',
      descricao: 'Fase de grupos + mata-mata'
    },
    {
      id: 'eliminatorias',
      titulo: 'Eliminatórias',
      descricao: 'Sistema de mata-mata'
    }
  ];

  const criarCampeonato = async () => {
    // Validações
    if (!nomeCampeonato.trim()) {
      Alert.alert('Erro', 'Por favor, insira o nome do campeonato');
      return;
    }

    if (nomeCampeonato.trim().length < 3) {
      Alert.alert('Erro', 'O nome deve ter pelo menos 3 caracteres');
      return;
    }

    setCarregando(true);

    try {
      // Buscar usuário logado
      const usuarioLogado = await StorageService.getItem('usuarioLogado');
      
      if (!usuarioLogado) {
        Alert.alert('Erro', 'Usuário não encontrado. Faça login novamente.');
        navigation.replace('Login');
        return;
      }

      // Buscar campeonatos existentes
      const campeonatosExistentes = await StorageService.getItem('campeonatos') || [];

      // Criar novo campeonato
      const novoCampeonato = {
        id: Date.now().toString(),
        nome: nomeCampeonato.trim(),
        modalidade: modalidade.nome,
        modalidadeId: modalidade.id,
        fases: fasesCampeonato,
        organizadorId: usuarioLogado.id,
        organizadorNome: usuarioLogado.nome || usuarioLogado.usuario,
        status: 'Em preparação',
        participantes: 0,
        equipes: [],
        jogadores: [],
        partidas: [],
        dataCriacao: new Date().toISOString(),
        configuracoes: {
          pontosVitoria: 3,
          pontosEmpate: 1,
          pontosDerrota: 0,
          permitirEmpate: true
        }
      };

      // Salvar campeonato
      const campeonatosAtualizados = [...campeonatosExistentes, novoCampeonato];
      await StorageService.setItem('campeonatos', campeonatosAtualizados);

      // ✨ SOLUÇÃO: Resetar a pilha de navegação
      // Agora ao voltar de MeusCampeonatos, vai para Home
      navigation.reset({
        index: 1, // A tela ativa será MeusCampeonatos (segunda no array)
        routes: [
          { name: 'Home' }, // HomeScreen no stack
          { name: 'MeusCampeonatos' } // MeusCampeonatosScreen (tela ativa)
        ],
      });

      // Sucesso - Alert aparece depois da navegação
      Alert.alert(
        'Sucesso!',
        `Campeonato "${nomeCampeonato}" criado com sucesso!`
      );

    } catch (error) {
      console.error('Erro ao criar campeonato:', error);
      Alert.alert('Erro', 'Ocorreu um erro ao criar o campeonato. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  const FaseOption = ({ fase, isSelected, onSelect }) => (
    <TouchableOpacity
      style={[
        styles.faseOption,
        isSelected && styles.faseOptionSelected
      ]}
      onPress={onSelect}
    >
      <View style={styles.radioButton}>
        <View style={[
          styles.radioButtonInner,
          isSelected && styles.radioButtonSelected
        ]} />
      </View>
      <View style={styles.faseInfo}>
        <Text style={[
          styles.faseTitle,
          isSelected && styles.faseTextSelected
        ]}>
          {fase.titulo}
        </Text>
        <Text style={[
          styles.faseDescription,
          isSelected && styles.faseDescriptionSelected
        ]}>
          {fase.descricao}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Criar Campeonato</Text>
        </View>

        {/* Conteúdo */}
        <View style={styles.content}>
          {/* Modalidade Selecionada */}
          <View style={styles.modalidadeInfo}>
            <Text style={styles.modalidadeLabel}>Modalidade selecionada:</Text>
            <View style={styles.modalidadeChip}>
              <Ionicons 
                name={modalidade.icon || 'trophy'} 
                size={20} 
                color={modalidade.iconColor || '#4CAF50'} 
              />
              <Text style={styles.modalidadeNome}>{modalidade.nome}</Text>
            </View>
          </View>

          {/* Nome do Campeonato */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Nome do campeonato</Text>
            <TextInput
              style={styles.input}
              value={nomeCampeonato}
              onChangeText={setNomeCampeonato}
              placeholder="Digite o nome do campeonato"
              placeholderTextColor="#999"
              maxLength={50}
            />
          </View>

          {/* Fases do Campeonato */}
          <View style={styles.fasesContainer}>
            <Text style={styles.label}>Fases do campeonato</Text>
            
            {fases.map((fase) => (
              <FaseOption
                key={fase.id}
                fase={fase}
                isSelected={fasesCampeonato === fase.id}
                onSelect={() => setFasesCampeonato(fase.id)}
              />
            ))}

            <Text style={styles.fasesNote}>
              Você ainda poderá criar e remover as fases depois.
            </Text>
          </View>

          {/* Botão Criar */}
          <TouchableOpacity
            style={[styles.criarButton, carregando && styles.buttonDisabled]}
            onPress={criarCampeonato}
            disabled={carregando}
          >
            <Text style={styles.criarButtonText}>
              {carregando ? 'Criando campeonato...' : 'Criar campeonato'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  backButton: {
    marginRight: 15,
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  modalidadeInfo: {
    marginBottom: 30,
  },
  modalidadeLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  modalidadeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    alignSelf: 'flex-start',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  modalidadeNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  inputContainer: {
    marginBottom: 30,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  fasesContainer: {
    marginBottom: 40,
  },
  faseOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 15,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  faseOptionSelected: {
    borderWidth: 2,
    borderColor: '#2196F3',
    backgroundColor: '#f3f8ff',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'transparent',
  },
  radioButtonSelected: {
    backgroundColor: '#2196F3',
  },
  faseInfo: {
    flex: 1,
  },
  faseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  faseTextSelected: {
    color: '#2196F3',
  },
  faseDescription: {
    fontSize: 14,
    color: '#666',
  },
  faseDescriptionSelected: {
    color: '#2196F3',
  },
  fasesNote: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 10,
  },
  criarButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: '#2196F3',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  criarButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default CriarCampeonatoScreen;