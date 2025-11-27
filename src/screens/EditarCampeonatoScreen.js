import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import StorageService from '../services/storage';

const EditarCampeonatoScreen = ({ navigation, route }) => {
  const { campeonato: campeonatoOriginal } = route.params;
  
  // Estados do formulário
  const [nome, setNome] = useState(campeonatoOriginal.nome || '');
  const [modalidade, setModalidade] = useState(campeonatoOriginal.modalidade || '');
  const [status, setStatus] = useState(campeonatoOriginal.status || 'Em preparação');
  const [participantes, setParticipantes] = useState(String(campeonatoOriginal.participantes || 0));
  const [fases, setFases] = useState(campeonatoOriginal.fases || 'Pontos corridos');
  const [pontosVitoria, setPontosVitoria] = useState(String(campeonatoOriginal.configuracoes?.pontosVitoria || 3));
  const [pontosEmpate, setPontosEmpate] = useState(String(campeonatoOriginal.configuracoes?.pontosEmpate || 1));
  
  // Estados de controle
  const [carregando, setCarregando] = useState(false);
  const [modalModalidade, setModalModalidade] = useState(false);
  const [modalStatus, setModalStatus] = useState(false);
  const [modalFases, setModalFases] = useState(false);
  
  // Opções disponíveis
  const modalidadesDisponiveis = [
    'Futebol', 'Futsal', 'Vôlei', 'Basquete', 'Tênis', 'Tênis de Mesa',
    'Counter-Strike', 'League of Legends', 'Free Fire', 'FIFA', 'PES',
    'Valorant', 'Dota 2', 'Fortnite', 'PUBG', 'Call of Duty'
  ];
  
  const statusDisponiveis = [
    'Em preparação',
    'Inscriições abertas', 
    'Em andamento',
    'Finalizado'
  ];
  
  const fasesDisponiveis = [
    'Pontos corridos',
    'Eliminatória simples',
    'Eliminatória dupla',
    'Grupos + Eliminatória',
    'Liga'
  ];

  // Validação do formulário
  const validarFormulario = () => {
    const erros = [];
    
    if (!nome.trim()) {
      erros.push('Nome do campeonato é obrigatório');
    }
    
    if (!modalidade.trim()) {
      erros.push('Modalidade é obrigatória');
    }
    
    if (participantes && isNaN(Number(participantes))) {
      erros.push('Número de participantes deve ser um número válido');
    }
    
    if (pontosVitoria && isNaN(Number(pontosVitoria))) {
      erros.push('Pontos por vitória deve ser um número válido');
    }
    
    if (pontosEmpate && isNaN(Number(pontosEmpate))) {
      erros.push('Pontos por empate deve ser um número válido');
    }
    
    return erros;
  };

  // Salvar alterações
  const salvarAlteracoes = async () => {
    const erros = validarFormulario();
    
    if (erros.length > 0) {
      Alert.alert('Erro de Validação', erros.join('\n'));
      return;
    }
    
    setCarregando(true);
    
    try {
      const campeonatosSalvos = await StorageService.getItem('campeonatos') || [];
      
      const campeonatosAtualizados = campeonatosSalvos.map(campeonato => {
        if (campeonato.id === campeonatoOriginal.id) {
          return {
            ...campeonato,
            nome: nome.trim(),
            modalidade: modalidade.trim(),
            status: status,
            participantes: Number(participantes) || 0,
            fases: fases,
            configuracoes: {
              ...campeonato.configuracoes,
              pontosVitoria: Number(pontosVitoria) || 3,
              pontosEmpate: Number(pontosEmpate) || 1,
            },
            ultimaAtualizacao: new Date().toISOString(),
            editadoPor: campeonatoOriginal.organizadorId
          };
        }
        return campeonato;
      });
      
      await StorageService.setItem('campeonatos', campeonatosAtualizados);
      
      Alert.alert(
        'Sucesso! 🎉',
        'Campeonato atualizado com sucesso!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Voltar para a tela anterior
              navigation.goBack();
            }
          }
        ]
      );
      
    } catch (error) {
      console.error('❌ Erro ao salvar alterações:', error);
      Alert.alert('Erro', 'Não foi possível salvar as alterações. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  // Cancelar edição
  const cancelarEdicao = () => {
    // Verificar se houve mudanças
    const houveAlteracoes = (
      nome !== campeonatoOriginal.nome ||
      modalidade !== campeonatoOriginal.modalidade ||
      status !== campeonatoOriginal.status ||
      Number(participantes) !== (campeonatoOriginal.participantes || 0) ||
      fases !== campeonatoOriginal.fases ||
      Number(pontosVitoria) !== (campeonatoOriginal.configuracoes?.pontosVitoria || 3) ||
      Number(pontosEmpate) !== (campeonatoOriginal.configuracoes?.pontosEmpate || 1)
    );
    
    if (houveAlteracoes) {
      Alert.alert(
        'Descartar Alterações',
        'Você tem alterações não salvas. Deseja realmente sair?',
        [
          { text: 'Continuar Editando', style: 'cancel' },
          { text: 'Descartar', style: 'destructive', onPress: () => navigation.goBack() }
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  // Componente para seleção de opções
  const SeletorOpcao = ({ label, valor, onPress, icon }) => (
    <TouchableOpacity style={styles.seletorContainer} onPress={onPress}>
      <Text style={styles.seletorLabel}>{label}</Text>
      <View style={styles.seletorContent}>
        <Text style={styles.seletorValor}>{valor || 'Selecionar...'}</Text>
        <Ionicons name={icon || 'chevron-down'} size={20} color="#666" />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2196F3" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={cancelarEdicao}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar Campeonato</Text>
        <TouchableOpacity
          style={[styles.saveButton, carregando && styles.saveButtonDisabled]}
          onPress={salvarAlteracoes}
          disabled={carregando}
        >
          <Text style={styles.saveButtonText}>
            {carregando ? 'Salvando...' : 'Salvar'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Seção: Informações Básicas */}
        <View style={styles.secao}>
          <Text style={styles.secaoTitulo}>📋 Informações Básicas</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Nome do Campeonato *</Text>
            <TextInput
              style={styles.textInput}
              value={nome}
              onChangeText={setNome}
              placeholder="Digite o nome do campeonato"
              maxLength={50}
            />
            <Text style={styles.caracteresRestantes}>{50 - nome.length} caracteres restantes</Text>
          </View>

          <SeletorOpcao
            label="Modalidade *"
            valor={modalidade}
            onPress={() => setModalModalidade(true)}
            icon="sports"
          />

          <SeletorOpcao
            label="Status"
            valor={status}
            onPress={() => setModalStatus(true)}
            icon="flag"
          />
        </View>

        {/* Seção: Configurações */}
        <View style={styles.secao}>
          <Text style={styles.secaoTitulo}>⚙️ Configurações</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Número de Participantes</Text>
            <TextInput
              style={styles.textInput}
              value={participantes}
              onChangeText={setParticipantes}
              placeholder="0"
              keyboardType="numeric"
            />
          </View>

          <SeletorOpcao
            label="Formato do Campeonato"
            valor={fases}
            onPress={() => setModalFases(true)}
            icon="git-network"
          />
        </View>

        {/* Seção: Pontuação */}
        <View style={styles.secao}>
          <Text style={styles.secaoTitulo}>🏆 Sistema de Pontuação</Text>
          
          <View style={styles.pontuacaoContainer}>
            <View style={styles.pontuacaoItem}>
              <Text style={styles.inputLabel}>Pontos por Vitória</Text>
              <TextInput
                style={styles.pontuacaoInput}
                value={pontosVitoria}
                onChangeText={setPontosVitoria}
                placeholder="3"
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.pontuacaoItem}>
              <Text style={styles.inputLabel}>Pontos por Empate</Text>
              <TextInput
                style={styles.pontuacaoInput}
                value={pontosEmpate}
                onChangeText={setPontosEmpate}
                placeholder="1"
                keyboardType="numeric"
              />
            </View>
          </View>
        </View>

        {/* Seção: Informações do Sistema */}
        <View style={styles.secao}>
          <Text style={styles.secaoTitulo}>ℹ️ Informações do Sistema</Text>
          <View style={styles.infoSistema}>
            <Text style={styles.infoTexto}>ID: {campeonatoOriginal.id}</Text>
            <Text style={styles.infoTexto}>
              Criado em: {new Date(campeonatoOriginal.dataCriacao).toLocaleDateString('pt-BR')}
            </Text>
            {campeonatoOriginal.ultimaAtualizacao && (
              <Text style={styles.infoTexto}>
                Última atualização: {new Date(campeonatoOriginal.ultimaAtualizacao).toLocaleDateString('pt-BR')}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* Modal: Seleção de Modalidade */}
      <Modal
        visible={modalModalidade}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalModalidade(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Escolher Modalidade</Text>
              <TouchableOpacity onPress={() => setModalModalidade(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalList}>
              {modalidadesDisponiveis.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.modalItem,
                    modalidade === item && styles.modalItemSelected
                  ]}
                  onPress={() => {
                    setModalidade(item);
                    setModalModalidade(false);
                  }}
                >
                  <Text style={[
                    styles.modalItemText,
                    modalidade === item && styles.modalItemTextSelected
                  ]}>
                    {item}
                  </Text>
                  {modalidade === item && (
                    <Ionicons name="checkmark" size={20} color="#2196F3" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal: Seleção de Status */}
      <Modal
        visible={modalStatus}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalStatus(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Alterar Status</Text>
              <TouchableOpacity onPress={() => setModalStatus(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalList}>
              {statusDisponiveis.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.modalItem,
                    status === item && styles.modalItemSelected
                  ]}
                  onPress={() => {
                    setStatus(item);
                    setModalStatus(false);
                  }}
                >
                  <Text style={[
                    styles.modalItemText,
                    status === item && styles.modalItemTextSelected
                  ]}>
                    {item}
                  </Text>
                  {status === item && (
                    <Ionicons name="checkmark" size={20} color="#2196F3" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal: Seleção de Fases */}
      <Modal
        visible={modalFases}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalFases(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Formato do Campeonato</Text>
              <TouchableOpacity onPress={() => setModalFases(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalList}>
              {fasesDisponiveis.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.modalItem,
                    fases === item && styles.modalItemSelected
                  ]}
                  onPress={() => {
                    setFases(item);
                    setModalFases(false);
                  }}
                >
                  <Text style={[
                    styles.modalItemText,
                    fases === item && styles.modalItemTextSelected
                  ]}>
                    {item}
                  </Text>
                  {fases === item && (
                    <Ionicons name="checkmark" size={20} color="#2196F3" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  saveButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  secao: {
    backgroundColor: 'white',
    margin: 20,
    marginBottom: 0,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  secaoTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  caracteresRestantes: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 4,
  },
  seletorContainer: {
    marginBottom: 20,
  },
  seletorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  seletorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 15,
    backgroundColor: '#fff',
  },
  seletorValor: {
    fontSize: 16,
    color: '#333',
  },
  pontuacaoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pontuacaoItem: {
    flex: 1,
    marginRight: 10,
  },
  pontuacaoInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    textAlign: 'center',
  },
  infoSistema: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
  },
  infoTexto: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  bottomSpace: {
    height: 30,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalList: {
    maxHeight: 400,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalItemSelected: {
    backgroundColor: '#e3f2fd',
  },
  modalItemText: {
    fontSize: 16,
    color: '#333',
  },
  modalItemTextSelected: {
    color: '#2196F3',
    fontWeight: '600',
  },
});

export default EditarCampeonatoScreen;