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
  Animated,
  PanResponder
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StorageService from '../services/storage';

const MeusCampeonatosScreen = ({ navigation }) => {
  const [campeonatos, setCampeonatos] = useState([]);
  const [campeonatosOriginais, setCampeonatosOriginais] = useState([]);
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('todos');
  const [modalExclusao, setModalExclusao] = useState(false);
  const [campeonatoParaExcluir, setCampeonatoParaExcluir] = useState(null);

  // ✨ NOVIDADE: useEffect para escutar quando a tela ganha foco
  useEffect(() => {
    // Listener para quando a tela ganha foco
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('🔄 Tela MeusCampeonatos ganhou foco - recarregando dados...');
      carregarDados();
    });

    // Cleanup do listener
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    filtrarCampeonatos();
  }, [busca, filtroStatus, campeonatosOriginais]);

  const carregarDados = async () => {
    try {
      console.log('📊 Carregando dados dos campeonatos...');
      const usuario = await StorageService.getItem('usuarioLogado');
      const campeonatosSalvos = await StorageService.getItem('campeonatos') || [];
      
      setUsuarioLogado(usuario);
      
      // Filtrar campeonatos do usuário logado (incluir os arquivados)
      const meusCampeonatos = campeonatosSalvos.filter(
        campeonato => campeonato.organizadorId === usuario?.id && !campeonato.deletado
      );
      
      console.log(`✅ ${meusCampeonatos.length} campeonatos carregados`);
      setCampeonatosOriginais(meusCampeonatos);
      setCampeonatos(meusCampeonatos);
    } catch (error) {
      console.error('❌ Erro ao carregar campeonatos:', error);
    }
  };

  const filtrarCampeonatos = () => {
    let campeonatosFiltrados = [...campeonatosOriginais];

    // Filtro por busca
    if (busca.trim()) {
      campeonatosFiltrados = campeonatosFiltrados.filter(campeonato =>
        campeonato.nome.toLowerCase().includes(busca.toLowerCase()) ||
        campeonato.modalidade.toLowerCase().includes(busca.toLowerCase())
      );
    }

    // Filtro por status
    if (filtroStatus !== 'todos') {
      campeonatosFiltrados = campeonatosFiltrados.filter(campeonato => {
        if (filtroStatus === 'arquivados') {
          return campeonato.arquivado;
        }
        // ✨ NOVIDADE: Filtro específico para "Inscrições abertas"
        if (filtroStatus === 'inscricoes_abertas') {
          return campeonato.status === 'Inscriições abertas' && !campeonato.arquivado;
        }
        return !campeonato.arquivado && (campeonato.status === filtroStatus || 
          (filtroStatus === 'em_preparacao' && campeonato.status === 'Em preparação'));
      });
    } else {
      // Se for "todos", não mostrar arquivados por padrão
      campeonatosFiltrados = campeonatosFiltrados.filter(campeonato => !campeonato.arquivado);
    }

    setCampeonatos(campeonatosFiltrados);
  };

  const navegarParaNovoCampeonato = () => {
    navigation.navigate('EscolherModalidade');
  };

  const abrirCampeonato = (campeonato) => {
    console.log(`🎯 Abrindo campeonato: ${campeonato.nome}`);
    // Navegar para tela de detalhes do campeonato
    navigation.navigate('DetalhesCampeonato', { campeonato });
  };

  // ✨ NOVO: Função para confirmar exclusão
  const confirmarExclusao = (campeonato) => {
    setCampeonatoParaExcluir(campeonato);
    setModalExclusao(true);
  };

  // ✨ MODIFICAÇÃO: Função arquivar agora muda o status imediatamente
  const arquivarCampeonato = async (campeonato) => {
    try {
      const campeonatosSalvos = await StorageService.getItem('campeonatos') || [];
      const campeonatosAtualizados = campeonatosSalvos.map(c => {
        if (c.id === campeonato.id) {
          return { 
            ...c, 
            arquivado: true, 
            dataArquivamento: new Date().toISOString(),
            statusAnterior: c.status, // Salvar o status anterior
            ultimaAtualizacao: new Date().toISOString()
          };
        }
        return c;
      });

      await StorageService.setItem('campeonatos', campeonatosAtualizados);
      Alert.alert('Sucesso!', `Campeonato "${campeonato.nome}" arquivado!`);
      
      // Recarregar dados imediatamente
      carregarDados();
      
    } catch (error) {
      console.error('Erro ao arquivar:', error);
      Alert.alert('Erro', 'Ocorreu um erro. Tente novamente.');
    }
  };

  // ✨ NOVO: Função de exclusão definitiva do campeonato
  const excluirCampeonato = async () => {
    if (!campeonatoParaExcluir) return;

    try {
      const campeonatosSalvos = await StorageService.getItem('campeonatos') || [];
      
      // Marcar o campeonato como deletado
      const campeonatosAtualizados = campeonatosSalvos.map(campeonato => {
        if (campeonato.id === campeonatoParaExcluir.id) {
          return { 
            ...campeonato, 
            deletado: true, 
            dataDelecao: new Date().toISOString() 
          };
        }
        return campeonato;
      });

      await StorageService.setItem('campeonatos', campeonatosAtualizados);
      
      Alert.alert(
        'Sucesso! 🎉', 
        `Campeonato "${campeonatoParaExcluir.nome}" excluído com sucesso!`
      );
      
      // Recarregar dados
      carregarDados();
      
    } catch (error) {
      console.error('❌ Erro ao excluir campeonato:', error);
      Alert.alert('Erro', 'Ocorreu um erro ao excluir. Tente novamente.');
    } finally {
      setModalExclusao(false);
      setCampeonatoParaExcluir(null);
    }
  };

  const desarquivarCampeonato = async (campeonato) => {
    try {
      const campeonatosSalvos = await StorageService.getItem('campeonatos') || [];
      const campeonatosAtualizados = campeonatosSalvos.map(c => {
        if (c.id === campeonato.id) {
          return { 
            ...c, 
            arquivado: false, 
            dataArquivamento: null,
            // Restaurar o status anterior se existir
            status: c.statusAnterior || c.status,
            ultimaAtualizacao: new Date().toISOString()
          };
        }
        return c;
      });

      await StorageService.setItem('campeonatos', campeonatosAtualizados);
      Alert.alert('Sucesso!', `Campeonato "${campeonato.nome}" desarquivado!`);
      carregarDados();
      
    } catch (error) {
      console.error('Erro ao desarquivar:', error);
      Alert.alert('Erro', 'Ocorreu um erro. Tente novamente.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Em preparação': return '#FF9800';
      case 'Inscriições abertas': return '#2196F3';
      case 'Em andamento': return '#4CAF50';
      case 'Finalizado': return '#9E9E9E';
      default: return '#4CAF50';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Em preparação': return 'construct';
      case 'Inscriições abertas': return 'person-add';
      case 'Em andamento': return 'play';
      case 'Finalizado': return 'checkmark-circle';
      default: return 'help';
    }
  };

  const CampeonatoItem = ({ campeonato }) => {
    return (
      <View style={styles.campeonatoItem}>
        {/* Header do Card */}
        <TouchableOpacity
          style={styles.campeonatoHeader}
          onPress={() => abrirCampeonato(campeonato)}
        >
          <View style={styles.campeonatoIcon}>
            <Ionicons 
              name={getStatusIcon(campeonato.status)} 
              size={24} 
              color={getStatusColor(campeonato.status)} 
            />
          </View>
          <View style={styles.campeonatoInfo}>
            <Text style={[styles.campeonatoNome, campeonato.arquivado && styles.textoArquivado]}>
              {campeonato.nome}
            </Text>
            <Text style={styles.campeonatoDetalhes}>
              {campeonato.modalidade} • {campeonato.participantes || 0} participantes
            </Text>
            <View style={styles.statusContainer}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(campeonato.status) }]}>
                <Text style={styles.statusText}>{campeonato.status || 'Em preparação'}</Text>
              </View>
              {campeonato.arquivado && (
                <View style={styles.arquivadoBadge}>
                  <Text style={styles.arquivadoText}>ARQUIVADO</Text>
                </View>
              )}
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </TouchableOpacity>

        {/* Botões de Ação - Sempre Visíveis */}
        <View style={styles.campeonatoActions}>
          {campeonato.arquivado ? (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => desarquivarCampeonato(campeonato)}
            >
              <Ionicons name="archive-outline" size={16} color="#4CAF50" />
              <Text style={styles.actionText}>Desarquivar</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => arquivarCampeonato(campeonato)}
              >
                <Ionicons name="archive" size={16} color="#FF9800" />
                <Text style={styles.actionText}>Arquivar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => {
                  console.log(`✏️ Editando campeonato: ${campeonato.nome}`);
                  navigation.navigate('EditarCampeonato', { campeonato });
                }}
              >
                <Ionicons name="pencil" size={16} color="#2196F3" />
                <Text style={styles.actionText}>Editar</Text>
              </TouchableOpacity>
            </>
          )}
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => confirmarExclusao(campeonato)}
          >
            <Ionicons name="trash" size={16} color="#F44336" />
            <Text style={styles.actionText}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ✨ NOVIDADE: Opção "Inscrições abertas" adicionada
  const filtroOptions = [
    { id: 'todos', label: 'Todos' },
    { id: 'em_preparacao', label: 'Em preparação' },
    { id: 'inscricoes_abertas', label: 'Inscrições abertas' },
    { id: 'Em andamento', label: 'Em andamento' },
    { id: 'Finalizado', label: 'Finalizados' },
    { id: 'arquivados', label: 'Arquivados' }
  ];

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
        <Text style={styles.headerTitle}>Meus Campeonatos</Text>
      </View>

      {/* Busca e Filtros */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar campeonatos..."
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
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filtrosContainer}
        >
          {filtroOptions.map(filtro => (
            <TouchableOpacity
              key={filtro.id}
              style={[
                styles.filtroChip,
                filtroStatus === filtro.id && styles.filtroChipActive
              ]}
              onPress={() => setFiltroStatus(filtro.id)}
            >
              <Text style={[
                styles.filtroText,
                filtroStatus === filtro.id && styles.filtroTextActive
              ]}>
                {filtro.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Botão Novo Campeonato */}
      <View style={styles.novoCampeonatoContainer}>
        <TouchableOpacity
          style={styles.novoCampeonatoButton}
          onPress={navegarParaNovoCampeonato}
        >
          <Ionicons name="add" size={24} color="white" style={styles.addIcon} />
          <Text style={styles.novoCampeonatoText}>Novo campeonato</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de Campeonatos */}
      <ScrollView style={styles.campeonatosList} showsVerticalScrollIndicator={false}>
        {campeonatos.length > 0 ? (
          campeonatos.map((campeonato) => (
            <CampeonatoItem key={campeonato.id} campeonato={campeonato} />
          ))
        ) : (
          <View style={styles.emptyCampeonatos}>
            <Ionicons name="trophy-outline" size={80} color="#ccc" />
            <Text style={styles.emptyTitle}>
              {busca || filtroStatus !== 'todos' ? 'Nenhum campeonato encontrado' : 'Nenhum campeonato criado'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {busca || filtroStatus !== 'todos' ? 
                'Tente ajustar os filtros de busca' :
                'Clique em "Novo campeonato" para começar a organizar seus torneios!'
              }
            </Text>
          </View>
        )}
      </ScrollView>

      {/* ✨ NOVO: Modal de Confirmação de Exclusão */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalExclusao}
        onRequestClose={() => setModalExclusao(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Ionicons name="warning" size={48} color="#F44336" />
              <Text style={styles.modalTitle}>Excluir Campeonato</Text>
            </View>
            
            <Text style={styles.modalMessage}>
              Tem certeza que deseja excluir o campeonato "{campeonatoParaExcluir?.nome}"?
              {'\n\n'}
              Esta ação não pode ser desfeita e todos os dados relacionados serão permanentemente removidos.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalExclusao(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={excluirCampeonato}
              >
                <Text style={styles.deleteButtonText}>Excluir</Text>
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalNote}>
              💡 Dica: Se desejar manter o histórico, use a opção "Arquivar" ao invés de excluir.
            </Text>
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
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
  novoCampeonatoContainer: {
    padding: 20,
    backgroundColor: 'white',
    marginBottom: 10,
  },
  novoCampeonatoButton: {
    backgroundColor: '#1a237e',
    borderRadius: 25,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1a237e',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  addIcon: {
    marginRight: 8,
  },
  novoCampeonatoText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  campeonatosList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  campeonatoItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  campeonatoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  campeonatoIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e8f5e8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  campeonatoInfo: {
    flex: 1,
  },
  campeonatoNome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  textoArquivado: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  campeonatoDetalhes: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  statusText: {
    fontSize: 11,
    color: 'white',
    fontWeight: '600',
  },
  arquivadoBadge: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  arquivadoText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  campeonatoActions: {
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
  emptyCampeonatos: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 400,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 16,
  },
  deleteButton: {
    backgroundColor: '#F44336',
  },
  deleteButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  modalNote: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default MeusCampeonatosScreen;