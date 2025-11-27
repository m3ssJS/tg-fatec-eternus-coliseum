import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  TextInput,
  Modal,
  Alert,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import StorageService from '../services/storage';

const { width } = Dimensions.get('window');

const CadastroEquipesScreen = ({ navigation, route }) => {
  // Parâmetros da navegação (campeonato específico ou geral)
  const { campeonato = null } = route.params || {};
  
  // Estados principais
  const [equipes, setEquipes] = useState([]);
  const [equipesOriginais, setEquipesOriginais] = useState([]);
  const [campeonatos, setCampeonatos] = useState([]);
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  
  // Estados de busca e filtro
  const [busca, setBusca] = useState('');
  const [filtroCampeonato, setFiltroCampeonato] = useState(campeonato?.id || 'todos');
  
  // Estados do modal
  const [modalVisible, setModalVisible] = useState(false);
  const [equipeEditando, setEquipeEditando] = useState(null);
  const [carregando, setCarregando] = useState(false);
  
  // Estados do formulário
  const [nomeEquipe, setNomeEquipe] = useState('');
  const [campeonatoSelecionado, setCampeonatoSelecionado] = useState(campeonato?.id || '');
  const [categoria, setCategoria] = useState('Masculino');
  const [corUniforme, setCorUniforme] = useState('#2196F3');
  const [nomeResponsavel, setNomeResponsavel] = useState('');
  const [telefoneResponsavel, setTelefoneResponsavel] = useState('');
  const [emailResponsavel, setEmailResponsavel] = useState('');

  // Opções de categoria
  const categorias = ['Masculino', 'Feminino', 'Misto'];
  
  // Cores predefinidas para uniforme
  const coresUniforme = [
    '#2196F3', '#4CAF50', '#FF9800', '#F44336', 
    '#9C27B0', '#00BCD4', '#FFEB3B', '#795548',
    '#607D8B', '#E91E63', '#3F51B5', '#009688'
  ];

  // Carregar dados iniciais
  useEffect(() => {
    carregarDados();
  }, []);

  // Filtrar equipes quando busca ou filtro mudam
  useEffect(() => {
    filtrarEquipes();
  }, [busca, filtroCampeonato, equipesOriginais]);

  const carregarDados = async () => {
    try {
      console.log('📊 Carregando dados das equipes...');
      
      const usuario = await StorageService.getItem('usuarioLogado');
      const equipesStorage = await StorageService.getItem('equipes') || [];
      const campeonatosStorage = await StorageService.getItem('campeonatos') || [];
      
      setUsuarioLogado(usuario);
      
      // Filtrar equipes do usuário logado
      const minhasEquipes = equipesStorage.filter(
        equipe => equipe.organizadorId === usuario?.id && !equipe.deletada
      );
      
      // Filtrar campeonatos do usuário logado
      const meusCampeonatos = campeonatosStorage.filter(
        camp => camp.organizadorId === usuario?.id && !camp.deletado
      );
      
      console.log(`✅ ${minhasEquipes.length} equipes e ${meusCampeonatos.length} campeonatos carregados`);
      
      setEquipesOriginais(minhasEquipes);
      setEquipes(minhasEquipes);
      setCampeonatos(meusCampeonatos);
      
      // Se veio de um campeonato específico, definir filtro
      if (campeonato?.id) {
        setFiltroCampeonato(campeonato.id);
      }
      
    } catch (error) {
      console.error('❌ Erro ao carregar dados:', error);
      Alert.alert('Erro', 'Erro ao carregar dados das equipes');
    }
  };

  const filtrarEquipes = () => {
    let equipesFiltradas = [...equipesOriginais];

    // Filtro por busca
    if (busca.trim()) {
      equipesFiltradas = equipesFiltradas.filter(equipe =>
        equipe.nome.toLowerCase().includes(busca.toLowerCase()) ||
        equipe.responsavel.nome.toLowerCase().includes(busca.toLowerCase())
      );
    }

    // Filtro por campeonato
    if (filtroCampeonato !== 'todos') {
      equipesFiltradas = equipesFiltradas.filter(equipe =>
        equipe.campeonatoId === filtroCampeonato
      );
    }

    setEquipes(equipesFiltradas);
  };

  const abrirModalNova = () => {
    limparFormulario();
    setEquipeEditando(null);
    setModalVisible(true);
  };

  const abrirModalEdicao = (equipe) => {
    preencherFormulario(equipe);
    setEquipeEditando(equipe);
    setModalVisible(true);
  };

  const limparFormulario = () => {
    setNomeEquipe('');
    setCampeonatoSelecionado(campeonato?.id || '');
    setCategoria('Masculino');
    setCorUniforme('#2196F3');
    setNomeResponsavel('');
    setTelefoneResponsavel('');
    setEmailResponsavel('');
  };

  const preencherFormulario = (equipe) => {
    setNomeEquipe(equipe.nome);
    setCampeonatoSelecionado(equipe.campeonatoId);
    setCategoria(equipe.categoria);
    setCorUniforme(equipe.corUniforme);
    setNomeResponsavel(equipe.responsavel.nome);
    setTelefoneResponsavel(equipe.responsavel.telefone);
    setEmailResponsavel(equipe.responsavel.email);
  };

  const validarFormulario = () => {
    const erros = [];

    if (!nomeEquipe.trim()) {
      erros.push('Nome da equipe é obrigatório');
    } else if (nomeEquipe.trim().length < 3) {
      erros.push('Nome da equipe deve ter pelo menos 3 caracteres');
    }

    if (!campeonatoSelecionado) {
      erros.push('Selecione um campeonato');
    }

    if (!nomeResponsavel.trim()) {
      erros.push('Nome do responsável é obrigatório');
    }

    if (telefoneResponsavel && telefoneResponsavel.length < 10) {
      erros.push('Telefone deve ter pelo menos 10 dígitos');
    }

    if (emailResponsavel && !emailResponsavel.includes('@')) {
      erros.push('Email deve ser válido');
    }

    return erros;
  };

  const salvarEquipe = async () => {
    const erros = validarFormulario();
    if (erros.length > 0) {
      Alert.alert('Erro de Validação', erros.join('\n'));
      return;
    }

    setCarregando(true);

    try {
      const equipesStorage = await StorageService.getItem('equipes') || [];
      const campeonatoSelecionadoObj = campeonatos.find(c => c.id === campeonatoSelecionado);

      const dadosEquipe = {
        nome: nomeEquipe.trim(),
        campeonatoId: campeonatoSelecionado,
        organizadorId: usuarioLogado.id,
        modalidade: campeonatoSelecionadoObj?.modalidade || 'N/A',
        categoria: categoria,
        responsavel: {
          nome: nomeResponsavel.trim(),
          telefone: telefoneResponsavel.trim(),
          email: emailResponsavel.trim()
        },
        corUniforme: corUniforme,
        logoUrl: null,
        totalJogadores: 0,
        jogadoresAtivos: 0,
        ativa: true,
        ultimaAtualizacao: new Date().toISOString(),
        jogadores: []
      };

      let equipesAtualizadas;

      if (equipeEditando) {
        // Editando equipe existente
        equipesAtualizadas = equipesStorage.map(equipe => {
          if (equipe.id === equipeEditando.id) {
            return { ...equipe, ...dadosEquipe };
          }
          return equipe;
        });
        
        Alert.alert('Sucesso! 🎉', `Equipe "${nomeEquipe}" atualizada com sucesso!`);
      } else {
        // Criando nova equipe
        const novaEquipe = {
          id: Date.now().toString(),
          dataCriacao: new Date().toISOString(),
          ...dadosEquipe
        };
        
        equipesAtualizadas = [...equipesStorage, novaEquipe];
        
        // Atualizar o campeonato para incluir esta equipe
        await atualizarCampeonatoComEquipe(novaEquipe);
        
        Alert.alert('Sucesso! 🎉', `Equipe "${nomeEquipe}" criada com sucesso!`);
      }

      await StorageService.setItem('equipes', equipesAtualizadas);
      
      setModalVisible(false);
      carregarDados(); // Recarregar dados

    } catch (error) {
      console.error('❌ Erro ao salvar equipe:', error);
      Alert.alert('Erro', 'Erro ao salvar equipe. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  const atualizarCampeonatoComEquipe = async (novaEquipe) => {
    try {
      const campeonatosStorage = await StorageService.getItem('campeonatos') || [];
      
      const campeonatosAtualizados = campeonatosStorage.map(camp => {
        if (camp.id === novaEquipe.campeonatoId) {
          const equipesAtualizadas = camp.equipes || [];
          if (!equipesAtualizadas.includes(novaEquipe.id)) {
            equipesAtualizadas.push(novaEquipe.id);
          }
          
          return {
            ...camp,
            equipes: equipesAtualizadas,
            participantes: equipesAtualizadas.length,
            ultimaAtualizacao: new Date().toISOString()
          };
        }
        return camp;
      });
      
      await StorageService.setItem('campeonatos', campeonatosAtualizados);
    } catch (error) {
      console.error('Erro ao atualizar campeonato:', error);
    }
  };

  const confirmarExclusao = (equipe) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja excluir a equipe "${equipe.nome}"?\n\nEsta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => excluirEquipe(equipe) }
      ]
    );
  };

  const excluirEquipe = async (equipe) => {
    try {
      const equipesStorage = await StorageService.getItem('equipes') || [];
      
      const equipesAtualizadas = equipesStorage.map(e => {
        if (e.id === equipe.id) {
          return { ...e, deletada: true, dataExclusao: new Date().toISOString() };
        }
        return e;
      });
      
      await StorageService.setItem('equipes', equipesAtualizadas);
      Alert.alert('Sucesso!', `Equipe "${equipe.nome}" excluída com sucesso!`);
      carregarDados();
      
    } catch (error) {
      console.error('Erro ao excluir equipe:', error);
      Alert.alert('Erro', 'Erro ao excluir equipe. Tente novamente.');
    }
  };

  const verJogadoresDaEquipe = (equipe) => {
    navigation.navigate('CadastroJogadores', { 
      equipe: equipe,
      campeonato: campeonatos.find(c => c.id === equipe.campeonatoId)
    });
  };

  const getCampeonatoNome = (campeonatoId) => {
    const camp = campeonatos.find(c => c.id === campeonatoId);
    return camp ? camp.nome : 'Campeonato não encontrado';
  };

  // Componentes
  const EquipeItem = ({ equipe }) => (
    <View style={styles.equipeItem}>
      <View style={styles.equipeHeader}>
        <View style={[styles.corEquipe, { backgroundColor: equipe.corUniforme }]} />
        <View style={styles.equipeInfo}>
          <Text style={styles.equipeNome}>{equipe.nome}</Text>
          <Text style={styles.equipeCampeonato}>
            {getCampeonatoNome(equipe.campeonatoId)}
          </Text>
          <Text style={styles.equipeDetalhes}>
            {equipe.categoria} • {equipe.totalJogadores} jogadores
          </Text>
        </View>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => abrirModalEdicao(equipe)}
        >
          <Ionicons name="ellipsis-vertical" size={20} color="#666" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.equipeActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => verJogadoresDaEquipe(equipe)}
        >
          <Ionicons name="people" size={16} color="#2196F3" />
          <Text style={styles.actionText}>Ver Jogadores</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => abrirModalEdicao(equipe)}
        >
          <Ionicons name="pencil" size={16} color="#4CAF50" />
          <Text style={styles.actionText}>Editar</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => confirmarExclusao(equipe)}
        >
          <Ionicons name="trash" size={16} color="#F44336" />
          <Text style={styles.actionText}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const SeletorCor = () => (
    <View style={styles.seletorCorContainer}>
      <Text style={styles.inputLabel}>Cor do Uniforme</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.coresContainer}>
        {coresUniforme.map((cor) => (
          <TouchableOpacity
            key={cor}
            style={[
              styles.corOption,
              { backgroundColor: cor },
              corUniforme === cor && styles.corOptionSelected
            ]}
            onPress={() => setCorUniforme(cor)}
          >
            {corUniforme === cor && (
              <Ionicons name="checkmark" size={16} color="white" />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {campeonato ? `Equipes - ${campeonato.nome}` : 'Cadastro de Equipes'}
        </Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={abrirModalNova}
        >
          <Ionicons name="add" size={24} color="#2196F3" />
        </TouchableOpacity>
      </View>

      {/* Busca e Filtros */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar equipes..."
            value={busca}
            onChangeText={setBusca}
            placeholderTextColor="#999"
          />
          {busca.length > 0 && (
            <TouchableOpacity onPress={() => setBusca('')}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
        
        {!campeonato && campeonatos.length > 0 && (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.filtrosContainer}
          >
            <TouchableOpacity
              style={[
                styles.filtroChip,
                filtroCampeonato === 'todos' && styles.filtroChipActive
              ]}
              onPress={() => setFiltroCampeonato('todos')}
            >
              <Text style={[
                styles.filtroText,
                filtroCampeonato === 'todos' && styles.filtroTextActive
              ]}>
                Todos
              </Text>
            </TouchableOpacity>
            
            {campeonatos.map(camp => (
              <TouchableOpacity
                key={camp.id}
                style={[
                  styles.filtroChip,
                  filtroCampeonato === camp.id && styles.filtroChipActive
                ]}
                onPress={() => setFiltroCampeonato(camp.id)}
              >
                <Text style={[
                  styles.filtroText,
                  filtroCampeonato === camp.id && styles.filtroTextActive
                ]}>
                  {camp.nome}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Lista de Equipes */}
      <ScrollView style={styles.equipesContainer} showsVerticalScrollIndicator={false}>
        {equipes.length > 0 ? (
          equipes.map((equipe) => (
            <EquipeItem key={equipe.id} equipe={equipe} />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={80} color="#ccc" />
            <Text style={styles.emptyTitle}>
              {busca ? 'Nenhuma equipe encontrada' : 'Nenhuma equipe cadastrada'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {busca ? 
                'Tente ajustar os filtros de busca' :
                'Toque no botão + para cadastrar a primeira equipe'
              }
            </Text>
          </View>
        )}
        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* Modal de Cadastro/Edição */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {equipeEditando ? 'Editar Equipe' : 'Nova Equipe'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
              {/* Nome da Equipe */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Nome da Equipe *</Text>
                <TextInput
                  style={styles.textInput}
                  value={nomeEquipe}
                  onChangeText={setNomeEquipe}
                  placeholder="Digite o nome da equipe"
                  maxLength={30}
                />
                <Text style={styles.caracteresRestantes}>
                  {30 - nomeEquipe.length} caracteres restantes
                </Text>
              </View>

              {/* Campeonato */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Campeonato *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={campeonatoSelecionado}
                    onValueChange={setCampeonatoSelecionado}
                    style={styles.picker}
                    enabled={!campeonato} // Desabilitar se veio de campeonato específico
                  >
                    <Picker.Item label="Selecione um campeonato..." value="" />
                    {campeonatos.map(camp => (
                      <Picker.Item 
                        key={camp.id} 
                        label={camp.nome} 
                        value={camp.id} 
                      />
                    ))}
                  </Picker>
                </View>
              </View>

              {/* Categoria */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Categoria</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={categoria}
                    onValueChange={setCategoria}
                    style={styles.picker}
                  >
                    {categorias.map(cat => (
                      <Picker.Item key={cat} label={cat} value={cat} />
                    ))}
                  </Picker>
                </View>
              </View>

              {/* Seletor de Cor */}
              <SeletorCor />

              {/* Informações do Responsável */}
              <Text style={styles.sectionTitle}>Responsável pela Equipe</Text>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Nome do Responsável *</Text>
                <TextInput
                  style={styles.textInput}
                  value={nomeResponsavel}
                  onChangeText={setNomeResponsavel}
                  placeholder="Nome completo do responsável"
                  maxLength={50}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Telefone</Text>
                <TextInput
                  style={styles.textInput}
                  value={telefoneResponsavel}
                  onChangeText={setTelefoneResponsavel}
                  placeholder="(11) 99999-9999"
                  keyboardType="phone-pad"
                  maxLength={15}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.textInput}
                  value={emailResponsavel}
                  onChangeText={setEmailResponsavel}
                  placeholder="email@exemplo.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  maxLength={100}
                />
              </View>

              {/* Botões */}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton, carregando && styles.buttonDisabled]}
                  onPress={salvarEquipe}
                  disabled={carregando}
                >
                  <Text style={styles.saveButtonText}>
                    {carregando ? 'Salvando...' : (equipeEditando ? 'Atualizar' : 'Criar Equipe')}
                  </Text>
                </TouchableOpacity>
              </View>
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
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginLeft: 15,
  },
  addButton: {
    padding: 5,
  },
  searchContainer: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 15,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  filtrosContainer: {
    flexDirection: 'row',
  },
  filtroChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
  },
  filtroChipActive: {
    backgroundColor: '#2196F3',
  },
  filtroText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filtroTextActive: {
    color: 'white',
  },
  equipesContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  equipeItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  equipeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  corEquipe: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 15,
  },
  equipeInfo: {
    flex: 1,
  },
  equipeNome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  equipeCampeonato: {
    fontSize: 13,
    color: '#2196F3',
    marginBottom: 2,
  },
  equipeDetalhes: {
    fontSize: 12,
    color: '#666',
  },
  menuButton: {
    padding: 8,
  },
  equipeActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 6,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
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
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalForm: {
    paddingHorizontal: 20,
    maxHeight: 500,
  },
  inputContainer: {
    marginBottom: 16,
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
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  picker: {
    height: 50,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 16,
  },
  seletorCorContainer: {
    marginBottom: 16,
  },
  coresContainer: {
    flexDirection: 'row',
  },
  corOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  corOptionSelected: {
    borderColor: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    paddingVertical: 20,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#2196F3',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});

export default CadastroEquipesScreen;