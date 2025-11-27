import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  Alert,
  Dimensions,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StorageService from '../services/storage';

const { width } = Dimensions.get('window');

const DetalhesCampeonatoScreen = ({ navigation, route }) => {
  const { campeonato: campeonatoInicial } = route.params;
  const [campeonato, setCampeonato] = useState(campeonatoInicial);
  const [carregando, setCarregando] = useState(false);
  // ✨ NOVIDADE: Estado para controlar o modal do menu
  const [modalMenuVisivel, setModalMenuVisivel] = useState(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('🔄 Tela DetalhesCampeonato ganhou foco - recarregando dados...');
      carregarDetalhesAtualizados();
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    carregarDetalhesAtualizados();
  }, []);

  const carregarDetalhesAtualizados = async () => {
    try {
      console.log('📊 Carregando detalhes atualizados do campeonato...');
      const campeonatosSalvos = await StorageService.getItem('campeonatos') || [];
      const campeonatoAtualizado = campeonatosSalvos.find(c => c.id === campeonato.id);
      
      if (campeonatoAtualizado) {
        console.log('✅ Campeonato atualizado encontrado:', campeonatoAtualizado.nome);
        setCampeonato(campeonatoAtualizado);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar detalhes:', error);
    }
  };

  const alterarStatusCampeonato = async (novoStatus) => {
    setCarregando(true);
    try {
      const campeonatosSalvos = await StorageService.getItem('campeonatos') || [];
      const campeonatosAtualizados = campeonatosSalvos.map(c => {
        if (c.id === campeonato.id) {
          return { ...c, status: novoStatus, ultimaAtualizacao: new Date().toISOString() };
        }
        return c;
      });

      await StorageService.setItem('campeonatos', campeonatosAtualizados);
      setCampeonato(prev => ({ ...prev, status: novoStatus }));
      
      Alert.alert('Sucesso!', `Status alterado para: ${novoStatus}`);
    } catch (error) {
      console.error('Erro ao alterar status:', error);
      Alert.alert('Erro', 'Não foi possível alterar o status.');
    } finally {
      setCarregando(false);
    }
  };

  // ✨ NOVIDADE: Função para navegar para edição
  const navegarParaEdicao = () => {
    console.log(`✏️ Navegando para edição do campeonato: ${campeonato.nome}`);
    setModalMenuVisivel(false); // Fechar o modal
    navigation.navigate('EditarCampeonato', { campeonato });
  };

  // ✨ NOVIDADE: Função para abrir o modal do menu
  const abrirMenu = () => {
    setModalMenuVisivel(true);
  };

  // ✨ NOVIDADE: Opções do menu
  const opcoesMenu = [
    {
      id: 'editar',
      titulo: 'Editar Campeonato',
      descricao: 'Alterar informações do campeonato',
      icon: 'pencil',
      cor: '#2196F3',
      acao: navegarParaEdicao
    },
    {
      id: 'compartilhar',
      titulo: 'Compartilhar',
      descricao: 'Enviar link do campeonato',
      icon: 'share',
      cor: '#4CAF50',
      acao: () => {
        setModalMenuVisivel(false);
        Alert.alert('Compartilhar', 'Funcionalidade em desenvolvimento');
      }
    },
    {
      id: 'relatorio',
      titulo: 'Relatório',
      descricao: 'Gerar relatório do campeonato',
      icon: 'document-text',
      cor: '#FF9800',
      acao: () => {
        setModalMenuVisivel(false);
        Alert.alert('Relatório', 'Funcionalidade em desenvolvimento');
      }
    },
    {
      id: 'configuracoes',
      titulo: 'Configurações',
      descricao: 'Configurações avançadas',
      icon: 'settings',
      cor: '#9E9E9E',
      acao: () => {
        setModalMenuVisivel(false);
        Alert.alert('Configurações', 'Funcionalidade em desenvolvimento');
      }
    }
  ];

  const proximosPassos = {
    'Em preparação': [
      { acao: 'Cadastrar equipes/jogadores', screen: 'CadastroEquipes', icon: 'people' },
      { acao: 'Configurar regras', screen: 'ConfigurarRegras', icon: 'settings' },
      { acao: 'Abrir inscrições', status: 'Inscriições abertas', icon: 'person-add' }
    ],
    'Inscriições abertas': [
      { acao: 'Gerenciar inscrições', screen: 'GerenciarInscricoes', icon: 'list' },
      { acao: 'Fechar inscrições', screen: 'FecharInscricoes', icon: 'lock-closed' },
      { acao: 'Iniciar campeonato', status: 'Em andamento', icon: 'play' }
    ],
    'Em andamento': [
      { acao: 'Ver chaveamento', screen: 'Chaveamento', icon: 'git-network' },
      { acao: 'Lançar resultados', screen: 'LancarResultados', icon: 'clipboard' },
      { acao: 'Ver classificação', screen: 'Classificacao', icon: 'podium' }
    ],
    'Finalizado': [
      { acao: 'Ver relatório final', screen: 'RelatorioFinal', icon: 'document-text' },
      { acao: 'Exportar dados', screen: 'ExportarDados', icon: 'download' },
      { acao: 'Compartilhar resultados', screen: 'CompartilharResultados', icon: 'share' }
    ]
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

  const formatarData = (dataISO) => {
    if (!dataISO) return 'Não definida';
    const data = new Date(dataISO);
    return data.toLocaleDateString('pt-BR');
  };

  const executarAcao = (item) => {
    if (item.status) {
      // É uma alteração de status
      Alert.alert(
        'Alterar Status',
        `Deseja alterar o status para "${item.status}"?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Confirmar', onPress: () => alterarStatusCampeonato(item.status) }
        ]
      );
    } else {
      // É navegação para tela
      Alert.alert(
        'Navegação',
        `Navegando para: ${item.acao}\n\nEsta funcionalidade será implementada em breve!`
      );
      // Quando as telas estiverem prontas:
      // navigation.navigate(item.screen, { campeonato });
    }
  };

  const estatisticas = [
    {
      titulo: 'Participantes',
      valor: campeonato.participantes || 0,
      icon: 'people',
      cor: '#2196F3'
    },
    {
      titulo: 'Partidas',
      valor: campeonato.partidas?.length || 0,
      icon: 'football',
      cor: '#4CAF50'
    },
    {
      titulo: 'Fase Atual',
      valor: campeonato.fases || 'Pontos corridos',
      icon: 'trophy',
      cor: '#FF9800'
    },
    {
      titulo: 'Criado em',
      valor: formatarData(campeonato.dataCriacao),
      icon: 'calendar',
      cor: '#9C27B0'
    }
  ];

  const StatusCard = () => (
    <View style={styles.statusCard}>
      <View style={styles.statusHeader}>
        <View style={[styles.statusIcon, { backgroundColor: getStatusColor(campeonato.status) }]}>
          <Ionicons 
            name={getStatusIcon(campeonato.status)} 
            size={24} 
            color="white" 
          />
        </View>
        <View style={styles.statusInfo}>
          <Text style={styles.statusTitle}>Status Atual</Text>
          <Text style={[styles.statusText, { color: getStatusColor(campeonato.status) }]}>
            {campeonato.status || 'Em preparação'}
          </Text>
        </View>
      </View>
    </View>
  );

  const EstatisticaCard = ({ item }) => (
    <View style={styles.estatisticaCard}>
      <View style={[styles.estatisticaIcon, { backgroundColor: item.cor }]}>
        <Ionicons name={item.icon} size={20} color="white" />
      </View>
      <Text style={styles.estatisticaTitulo}>{item.titulo}</Text>
      <Text style={styles.estatisticaValor}>{item.valor}</Text>
    </View>
  );

  const AcaoItem = ({ item }) => (
    <TouchableOpacity
      style={styles.acaoItem}
      onPress={() => executarAcao(item)}
      disabled={carregando}
    >
      <View style={styles.acaoIcon}>
        <Ionicons name={item.icon} size={20} color="#2196F3" />
      </View>
      <Text style={styles.acaoTexto}>{item.acao}</Text>
      <Ionicons name="chevron-forward" size={16} color="#666" />
    </TouchableOpacity>
  );

  // ✨ NOVIDADE: Componente para item do menu
  const MenuOption = ({ opcao }) => (
    <TouchableOpacity
      style={styles.menuOption}
      onPress={opcao.acao}
    >
      <View style={[styles.menuIcon, { backgroundColor: opcao.cor }]}>
        <Ionicons name={opcao.icon} size={24} color="white" />
      </View>
      <View style={styles.menuInfo}>
        <Text style={styles.menuTitulo}>{opcao.titulo}</Text>
        <Text style={styles.menuDescricao}>{opcao.descricao}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#666" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={getStatusColor(campeonato.status)} />
      
      {/* Header */}
      <View style={[styles.header, { backgroundColor: getStatusColor(campeonato.status) }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{campeonato.nome}</Text>
          <Text style={styles.headerSubtitle}>{campeonato.modalidade}</Text>
        </View>
        {/* ✨ MODIFICAÇÃO: Botão do menu agora abre modal personalizado */}
        <TouchableOpacity
          style={styles.menuButton}
          onPress={abrirMenu}
        >
          <Ionicons name="ellipsis-vertical" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Card de Status */}
        <StatusCard />

        {/* Estatísticas */}
        <View style={styles.secao}>
          <Text style={styles.secaoTitulo}>Estatísticas</Text>
          <View style={styles.estatisticasContainer}>
            {estatisticas.map((item, index) => (
              <EstatisticaCard key={index} item={item} />
            ))}
          </View>
        </View>

        {/* Próximos Passos */}
        <View style={styles.secao}>
          <Text style={styles.secaoTitulo}>Próximos Passos</Text>
          <View style={styles.acoesContainer}>
            {proximosPassos[campeonato.status]?.map((item, index) => (
              <AcaoItem key={index} item={item} />
            )) || (
              <View style={styles.semAcoes}>
                <Ionicons name="checkmark-circle" size={48} color="#4CAF50" />
                <Text style={styles.semAcoesTexto}>Nenhuma ação pendente</Text>
              </View>
            )}
          </View>
        </View>

        {/* Informações Técnicas */}
        <View style={styles.secao}>
          <Text style={styles.secaoTitulo}>Informações Técnicas</Text>
          <View style={styles.infoTecnicaContainer}>
            <View style={styles.infoTecnicaItem}>
              <Text style={styles.infoTecnicaLabel}>Formato:</Text>
              <Text style={styles.infoTecnicaValor}>{campeonato.fases || 'Pontos corridos'}</Text>
            </View>
            <View style={styles.infoTecnicaItem}>
              <Text style={styles.infoTecnicaLabel}>Organizador:</Text>
              <Text style={styles.infoTecnicaValor}>{campeonato.organizadorNome}</Text>
            </View>
            <View style={styles.infoTecnicaItem}>
              <Text style={styles.infoTecnicaLabel}>ID do Campeonato:</Text>
              <Text style={styles.infoTecnicaValor}>{campeonato.id}</Text>
            </View>
            <View style={styles.infoTecnicaItem}>
              <Text style={styles.infoTecnicaLabel}>Pontuação:</Text>
              <Text style={styles.infoTecnicaValor}>
                Vitória: {campeonato.configuracoes?.pontosVitoria || 3} pts | 
                Empate: {campeonato.configuracoes?.pontosEmpate || 1} pt
              </Text>
            </View>
          </View>
        </View>

        {/* Botões de Ação Principais */}
        <View style={styles.botoesAcaoPrincipal}>
          <TouchableOpacity
            style={styles.botaoEditar}
            onPress={navegarParaEdicao}
          >
            <Ionicons name="pencil" size={20} color="#2196F3" />
            <Text style={styles.botaoEditarTexto}>Editar Campeonato</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoCompartilhar}
            onPress={() => Alert.alert('Compartilhar', 'Funcionalidade em desenvolvimento')}
          >
            <Ionicons name="share" size={20} color="#4CAF50" />
            <Text style={styles.botaoCompartilharTexto}>Compartilhar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* ✨ NOVIDADE: Modal do Menu */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalMenuVisivel}
        onRequestClose={() => setModalMenuVisivel(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalMenuContent}>
            <View style={styles.modalMenuHeader}>
              <Text style={styles.modalMenuTitle}>Opções do Campeonato</Text>
              <TouchableOpacity
                onPress={() => setModalMenuVisivel(false)}
                style={styles.modalCloseButton}
              >
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.menuOptionsContainer}>
              {opcoesMenu.map((opcao) => (
                <MenuOption key={opcao.id} opcao={opcao} />
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// Estilos movidos para fora da função
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  backButton: {
    marginRight: 15,
    padding: 5,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  menuButton: {
    padding: 5,
  },
  content: {
    flex: 1,
  },
  statusCard: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  secao: {
    marginHorizontal: 20,
    marginBottom: 25,
  },
  secaoTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  estatisticasContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  estatisticaCard: {
    backgroundColor: 'white',
    width: (width - 50) / 2,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  estatisticaIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  estatisticaTitulo: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  estatisticaValor: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  acoesContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  acaoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  acaoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  acaoTexto: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  semAcoes: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  semAcoesTexto: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
  },
  infoTecnicaContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  infoTecnicaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoTecnicaLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  infoTecnicaValor: {
    fontSize: 14,
    color: '#333',
    fontWeight: '400',
    maxWidth: 200,
    textAlign: 'right',
  },
  botoesAcaoPrincipal: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  botaoEditar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  botaoEditarTexto: {
    fontSize: 16,
    color: '#2196F3',
    fontWeight: '600',
    marginLeft: 8,
  },
  botaoCompartilhar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    paddingVertical: 12,
    borderRadius: 8,
    marginLeft: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  botaoCompartilharTexto: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
    marginLeft: 8,
  },
  bottomSpace: {
    height: 30,
  },
  // ✨ NOVIDADE: Estilos para o modal do menu
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalMenuContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    minHeight: 300,
  },
  modalMenuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalMenuTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalCloseButton: {
    padding: 5,
  },
  menuOptionsContainer: {
    maxHeight: 400,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f8f8',
  },
  menuIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  menuInfo: {
    flex: 1,
  },
  menuTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  menuDescricao: {
    fontSize: 14,
    color: '#666',
  },
});

export default DetalhesCampeonatoScreen;