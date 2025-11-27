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

const CadastroJogadoresScreen = ({ navigation, route }) => {
  // Parâmetros da navegação (equipe específica ou geral)
  const { equipe = null, campeonato = null } = route.params || {};
  
  // Estados principais
  const [jogadores, setJogadores] = useState([]);
  const [jogadoresOriginais, setJogadoresOriginais] = useState([]);
  const [equipes, setEquipes] = useState([]);
  const [campeonatos, setCampeonatos] = useState([]);
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  
  // Estados de busca e filtro
  const [busca, setBusca] = useState('');
  const [filtroEquipe, setFiltroEquipe] = useState(equipe?.id || 'todos');
  const [filtroPosicao, setFiltroPosicao] = useState('todos');
  
  // Estados do modal
  const [modalVisible, setModalVisible] = useState(false);
  const [jogadorEditando, setJogadorEditando] = useState(null);
  const [carregando, setCarregando] = useState(false);
  
  // Estados do formulário
  const [nomeJogador, setNomeJogador] = useState('');
  const [apelidoJogador, setApelidoJogador] = useState('');
  const [equipeSelecionada, setEquipeSelecionada] = useState(equipe?.id || '');
  const [posicaoJogador, setPosicaoJogador] = useState('');
  const [numeroCamisa, setNumeroCamisa] = useState('');
  const [idade, setIdade] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [titular, setTitular] = useState(false);
  const [capitao, setCapitao] = useState(false);

  // Posições por modalidade
  const posicoesPorModalidade = {
    "Futebol": ["Goleiro", "Zagueiro", "Lateral Direito", "Lateral Esquerdo", "Volante", "Meio-campo", "Ponta Direita", "Ponta Esquerda", "Atacante", "Centroavante"],
    "Futsal": ["Goleiro", "Fixo", "Ala Direito", "Ala Esquerdo", "Pivô"],
    "Vôlei": ["Levantador", "Ponteiro", "Central", "Oposto", "Líbero"],
    "Basquetebol": ["Armador", "Ala-armador", "Ala", "Ala-pivô", "Pivô"],
    "E-Esportes": ["IGL", "Entry Fragger", "Support", "AWPer", "Rifler"],
    "Default": ["Jogador"] // Para modalidades não mapeadas
  };

  // Carregar dados iniciais
  useEffect(() => {
    carregarDados();
  }, []);

  // Filtrar jogadores quando busca ou filtros mudam
  useEffect(() => {
    filtrarJogadores();
  }, [busca, filtroEquipe, filtroPosicao, jogadoresOriginais]);

  const carregarDados = async () => {
    try {
      console.log('📊 Carregando dados dos jogadores...');
      
      const usuario = await StorageService.getItem('usuarioLogado');
      const jogadoresStorage = await StorageService.getItem('jogadores') || [];
      const equipesStorage = await StorageService.getItem('equipes') || [];
      const campeonatosStorage = await StorageService.getItem('campeonatos') || [];
      
      setUsuarioLogado(usuario);
      
      // Filtrar dados do usuário logado
      const meusJogadores = jogadoresStorage.filter(
        jogador => jogador.organizadorId === usuario?.id && !jogador.deletado
      );
      
      const minhasEquipes = equipesStorage.filter(
        equipe => equipe.organizadorId === usuario?.id && !equipe.deletada
      );
      
      const meusCampeonatos = campeonatosStorage.filter(
        camp => camp.organizadorId === usuario?.id && !camp.deletado
      );
      
      console.log(`✅ ${meusJogadores.length} jogadores, ${minhasEquipes.length} equipes carregados`);
      
      setJogadoresOriginais(meusJogadores);
      setJogadores(meusJogadores);
      setEquipes(minhasEquipes);
      setCampeonatos(meusCampeonatos);
      
      // Se veio de uma equipe específica, definir filtro
      if (equipe?.id) {
        setFiltroEquipe(equipe.id);
      }
      
    } catch (error) {
      console.error('❌ Erro ao carregar dados:', error);
      Alert.alert('Erro', 'Erro ao carregar dados dos jogadores');
    }
  };

  const filtrarJogadores = () => {
    let jogadoresFiltrados = [...jogadoresOriginais];

    // Filtro por busca
    if (busca.trim()) {
      jogadoresFiltrados = jogadoresFiltrados.filter(jogador =>
        jogador.nome.toLowerCase().includes(busca.toLowerCase()) ||
        jogador.apelido.toLowerCase().includes(busca.toLowerCase()) ||
        jogador.posicao.toLowerCase().includes(busca.toLowerCase())
      );
    }

    // Filtro por equipe
    if (filtroEquipe !== 'todos') {
      jogadoresFiltrados = jogadoresFiltrados.filter(jogador =>
        jogador.equipeId === filtroEquipe
      );
    }

    // Filtro por posição
    if (filtroPosicao !== 'todos') {
      jogadoresFiltrados = jogadoresFiltrados.filter(jogador =>
        jogador.posicao === filtroPosicao
      );
    }

    setJogadores(jogadoresFiltrados);
  };

  const abrirModalNovo = () => {
    limparFormulario();
    setJogadorEditando(null);
    setModalVisible(true);
  };

  const abrirModalEdicao = (jogador) => {
    preencherFormulario(jogador);
    setJogadorEditando(jogador);
    setModalVisible(true);
  };

  const limparFormulario = () => {
    setNomeJogador('');
    setApelidoJogador('');
    setEquipeSelecionada(equipe?.id || '');
    setPosicaoJogador('');
    setNumeroCamisa('');
    setIdade('');
    setTelefone('');
    setEmail('');
    setTitular(false);
    setCapitao(false);
  };

  const preencherFormulario = (jogador) => {
    setNomeJogador(jogador.nome);
    setApelidoJogador(jogador.apelido);
    setEquipeSelecionada(jogador.equipeId);
    setPosicaoJogador(jogador.posicao);
    setNumeroCamisa(jogador.numeroCamisa.toString());
    setIdade(jogador.idade.toString());
    setTelefone(jogador.telefone);
    setEmail(jogador.email);
    setTitular(jogador.titular);
    setCapitao(jogador.capitao);
  };

  const getPosicoes = () => {
    if (!equipeSelecionada) return [];
    
    const equipeObj = equipes.find(e => e.id === equipeSelecionada);
    if (!equipeObj) return [];
    
    return posicoesPorModalidade[equipeObj.modalidade] || posicoesPorModalidade["Default"];
  };

  const validarFormulario = async () => {
    const erros = [];

    // Validações obrigatórias
    if (!nomeJogador.trim()) {
      erros.push('Nome do jogador é obrigatório');
    } else if (nomeJogador.trim().length < 2) {
      erros.push('Nome deve ter pelo menos 2 caracteres');
    }

    if (!equipeSelecionada) {
      erros.push('Selecione uma equipe');
    }

    if (!posicaoJogador) {
      erros.push('Selecione uma posição');
    }

    if (!numeroCamisa) {
      erros.push('Número da camisa é obrigatório');
    } else {
      const numero = parseInt(numeroCamisa);
      if (isNaN(numero) || numero < 1 || numero > 99) {
        erros.push('Número da camisa deve ser entre 1 e 99');
      } else {
        // Verificar se o número já está em uso na equipe
        const numeroJaUsado = await verificarNumeroCamisaDisponivel(numero, equipeSelecionada);
        if (!numeroJaUsado) {
          erros.push(`Número ${numero} já está em uso nesta equipe`);
        }
      }
    }

    if (idade && (parseInt(idade) < 16 || parseInt(idade) > 60)) {
      erros.push('Idade deve estar entre 16 e 60 anos');
    }

    if (email && !email.includes('@')) {
      erros.push('Email deve ser válido');
    }

    return erros;
  };

  const verificarNumeroCamisaDisponivel = async (numero, equipeId) => {
    try {
      const jogadoresStorage = await StorageService.getItem('jogadores') || [];
      
      const numeroUsado = jogadoresStorage.some(jogador => 
        jogador.equipeId === equipeId && 
        jogador.numeroCamisa === numero && 
        !jogador.deletado &&
        (jogadorEditando ? jogador.id !== jogadorEditando.id : true) // Excluir o próprio jogador na edição
      );
      
      return !numeroUsado;
    } catch (error) {
      console.error('Erro ao verificar número da camisa:', error);
      return false;
    }
  };

  const salvarJogador = async () => {
    const erros = await validarFormulario();
    if (erros.length > 0) {
      Alert.alert('Erro de Validação', erros.join('\n'));
      return;
    }

    setCarregando(true);

    try {
      const jogadoresStorage = await StorageService.getItem('jogadores') || [];
      const equipeSelecionadaObj = equipes.find(e => e.id === equipeSelecionada);
      const campeonatoObj = campeonatos.find(c => c.id === equipeSelecionadaObj?.campeonatoId);

      const dadosJogador = {
        nome: nomeJogador.trim(),
        apelido: apelidoJogador.trim() || nomeJogador.trim(),
        equipeId: equipeSelecionada,
        campeonatoId: equipeSelecionadaObj?.campeonatoId,
        organizadorId: usuarioLogado.id,
        posicao: posicaoJogador,
        numeroCamisa: parseInt(numeroCamisa),
        idade: idade ? parseInt(idade) : null,
        dataNascimento: null, // Pode ser calculado pela idade se necessário
        telefone: telefone.trim(),
        email: email.trim(),
        ativo: true,
        titular: titular,
        capitao: capitao,
        cpf: null,
        rg: null,
        estatisticas: {
          jogos: 0,
          gols: 0,
          assistencias: 0,
          cartoesAmarelos: 0,
          cartoesVermelhos: 0
        },
        ultimaAtualizacao: new Date().toISOString()
      };

      let jogadoresAtualizados;

      if (jogadorEditando) {
        // Editando jogador existente
        jogadoresAtualizados = jogadoresStorage.map(jogador => {
          if (jogador.id === jogadorEditando.id) {
            return { ...jogador, ...dadosJogador };
          }
          return jogador;
        });
        
        Alert.alert('Sucesso! 🎉', `Jogador "${nomeJogador}" atualizado com sucesso!`);
      } else {
        // Criando novo jogador
        const novoJogador = {
          id: Date.now().toString(),
          dataCriacao: new Date().toISOString(),
          ...dadosJogador
        };
        
        jogadoresAtualizados = [...jogadoresStorage, novoJogador];
        
        // Atualizar a equipe para incluir este jogador
        await atualizarEquipeComJogador(novoJogador);
        
        Alert.alert('Sucesso! 🎉', `Jogador "${nomeJogador}" cadastrado com sucesso!`);
      }

      await StorageService.setItem('jogadores', jogadoresAtualizados);
      
      setModalVisible(false);
      carregarDados(); // Recarregar dados

    } catch (error) {
      console.error('❌ Erro ao salvar jogador:', error);
      Alert.alert('Erro', 'Erro ao salvar jogador. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  const atualizarEquipeComJogador = async (novoJogador) => {
    try {
      const equipesStorage = await StorageService.getItem('equipes') || [];
      
      const equipesAtualizadas = equipesStorage.map(equipe => {
        if (equipe.id === novoJogador.equipeId) {
          const jogadoresAtualizados = equipe.jogadores || [];
          if (!jogadoresAtualizados.includes(novoJogador.id)) {
            jogadoresAtualizados.push(novoJogador.id);
          }
          
          return {
            ...equipe,
            jogadores: jogadoresAtualizados,
            totalJogadores: jogadoresAtualizados.length,
            jogadoresAtivos: jogadoresAtualizados.length, // Assumindo que todos são ativos
            ultimaAtualizacao: new Date().toISOString()
          };
        }
        return equipe;
      });
      
      await StorageService.setItem('equipes', equipesAtualizadas);
      
      // Também atualizar o campeonato
      await atualizarCampeonatoComJogador(novoJogador);
      
    } catch (error) {
      console.error('Erro ao atualizar equipe:', error);
    }
  };

  const atualizarCampeonatoComJogador = async (novoJogador) => {
    try {
      const campeonatosStorage = await StorageService.getItem('campeonatos') || [];
      
      const campeonatosAtualizados = campeonatosStorage.map(camp => {
        if (camp.id === novoJogador.campeonatoId) {
          const jogadoresAtualizados = camp.jogadores || [];
          if (!jogadoresAtualizados.includes(novoJogador.id)) {
            jogadoresAtualizados.push(novoJogador.id);
          }
          
          return {
            ...camp,
            jogadores: jogadoresAtualizados,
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

  const confirmarExclusao = (jogador) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja excluir o jogador "${jogador.nome}"?\n\nEsta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => excluirJogador(jogador) }
      ]
    );
  };

  const excluirJogador = async (jogador) => {
    try {
      const jogadoresStorage = await StorageService.getItem('jogadores') || [];
      
      const jogadoresAtualizados = jogadoresStorage.map(j => {
        if (j.id === jogador.id) {
          return { ...j, deletado: true, dataExclusao: new Date().toISOString() };
        }
        return j;
      });
      
      await StorageService.setItem('jogadores', jogadoresAtualizados);
      
      // Remover das relações
      await removerJogadorDasRelacoes(jogador);
      
      Alert.alert('Sucesso!', `Jogador "${jogador.nome}" excluído com sucesso!`);
      carregarDados();
      
    } catch (error) {
      console.error('Erro ao excluir jogador:', error);
      Alert.alert('Erro', 'Erro ao excluir jogador. Tente novamente.');
    }
  };

  const removerJogadorDasRelacoes = async (jogador) => {
    try {
      // Remover da equipe
      const equipesStorage = await StorageService.getItem('equipes') || [];
      const equipesAtualizadas = equipesStorage.map(equipe => {
        if (equipe.id === jogador.equipeId) {
          const jogadoresAtualizados = (equipe.jogadores || []).filter(id => id !== jogador.id);
          return {
            ...equipe,
            jogadores: jogadoresAtualizados,
            totalJogadores: jogadoresAtualizados.length,
            jogadoresAtivos: jogadoresAtualizados.length,
            ultimaAtualizacao: new Date().toISOString()
          };
        }
        return equipe;
      });
      await StorageService.setItem('equipes', equipesAtualizadas);

      // Remover do campeonato
      const campeonatosStorage = await StorageService.getItem('campeonatos') || [];
      const campeonatosAtualizados = campeonatosStorage.map(camp => {
        if (camp.id === jogador.campeonatoId) {
          const jogadoresAtualizados = (camp.jogadores || []).filter(id => id !== jogador.id);
          return {
            ...camp,
            jogadores: jogadoresAtualizados,
            ultimaAtualizacao: new Date().toISOString()
          };
        }
        return camp;
      });
      await StorageService.setItem('campeonatos', campeonatosAtualizados);
      
    } catch (error) {
      console.error('Erro ao remover jogador das relações:', error);
    }
  };

  const getEquipeNome = (equipeId) => {
    const equipeObj = equipes.find(e => e.id === equipeId);
    return equipeObj ? equipeObj.nome : 'Equipe não encontrada';
  };

  const getEquipeCor = (equipeId) => {
    const equipeObj = equipes.find(e => e.id === equipeId);
    return equipeObj ? equipeObj.corUniforme : '#2196F3';
  };

  // Obter posições únicas para filtro
  const getPosicoesUnicas = () => {
    const posicoes = [...new Set(jogadoresOriginais.map(j => j.posicao))];
    return posicoes.filter(p => p); // Remove valores vazios
  };

  // Componentes
  const JogadorItem = ({ jogador }) => (
    <View style={styles.jogadorItem}>
      <View style={styles.jogadorHeader}>
        <View style={styles.jogadorInfo}>
          <View style={styles.jogadorNomeContainer}>
            <Text style={styles.jogadorNome}>{jogador.nome}</Text>
            {jogador.capitao && (
              <View style={styles.capitaoBadge}>
                <Ionicons name="ribbon" size={12} color="#FFD700" />
                <Text style={styles.capitaoText}>C</Text>
              </View>
            )}
          </View>
          
          <Text style={styles.jogadorEquipe}>
            {getEquipeNome(jogador.equipeId)}
          </Text>
          
          <View style={styles.jogadorDetalhes}>
            <View style={styles.detalheItem}>
              <Text style={styles.detalheLabel}>Posição:</Text>
              <Text style={styles.detalheValor}>{jogador.posicao}</Text>
            </View>
            <View style={styles.detalheItem}>
              <Text style={styles.detalheLabel}>Camisa:</Text>
              <View style={[styles.numeroCamisa, { backgroundColor: getEquipeCor(jogador.equipeId) }]}>
                <Text style={styles.numeroCamisaText}>{jogador.numeroCamisa}</Text>
              </View>
            </View>
            {jogador.idade && (
              <View style={styles.detalheItem}>
                <Text style={styles.detalheLabel}>Idade:</Text>
                <Text style={styles.detalheValor}>{jogador.idade} anos</Text>
              </View>
            )}
          </View>

          <View style={styles.statusContainer}>
            {jogador.titular && (
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>TITULAR</Text>
              </View>
            )}
            {jogador.ativo && (
              <View style={[styles.statusBadge, styles.ativoBadge]}>
                <Text style={styles.statusText}>ATIVO</Text>
              </View>
            )}
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => abrirModalEdicao(jogador)}
        >
          <Ionicons name="ellipsis-vertical" size={20} color="#666" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.jogadorActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => abrirModalEdicao(jogador)}
        >
          <Ionicons name="pencil" size={16} color="#2196F3" />
          <Text style={styles.actionText}>Editar</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => confirmarExclusao(jogador)}
        >
          <Ionicons name="trash" size={16} color="#F44336" />
          <Text style={styles.actionText}>Excluir</Text>
        </TouchableOpacity>
      </View>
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
          {equipe ? `Jogadores - ${equipe.nome}` : 'Cadastro de Jogadores'}
        </Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={abrirModalNovo}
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
            placeholder="Buscar jogadores..."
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
        
        {/* Filtros */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filtrosContainer}
        >
          {/* Filtro por Equipe (se não veio de equipe específica) */}
          {!equipe && equipes.length > 0 && (
            <>
              <TouchableOpacity
                style={[
                  styles.filtroChip,
                  filtroEquipe === 'todos' && styles.filtroChipActive
                ]}
                onPress={() => setFiltroEquipe('todos')}
              >
                <Text style={[
                  styles.filtroText,
                  filtroEquipe === 'todos' && styles.filtroTextActive
                ]}>
                  Todas Equipes
                </Text>
              </TouchableOpacity>
              
              {equipes.slice(0, 3).map(equipeItem => (
                <TouchableOpacity
                  key={equipeItem.id}
                  style={[
                    styles.filtroChip,
                    filtroEquipe === equipeItem.id && styles.filtroChipActive
                  ]}
                  onPress={() => setFiltroEquipe(equipeItem.id)}
                >
                  <View style={[styles.filtroCorIndicador, { backgroundColor: equipeItem.corUniforme }]} />
                  <Text style={[
                    styles.filtroText,
                    filtroEquipe === equipeItem.id && styles.filtroTextActive
                  ]}>
                    {equipeItem.nome.length > 10 ? `${equipeItem.nome.substring(0, 10)}...` : equipeItem.nome}
                  </Text>
                </TouchableOpacity>
              ))}
            </>
          )}
          
          {/* Filtro por Posição */}
          {getPosicoesUnicas().length > 0 && (
            <>
              <TouchableOpacity
                style={[
                  styles.filtroChip,
                  filtroPosicao === 'todos' && styles.filtroChipActive
                ]}
                onPress={() => setFiltroPosicao('todos')}
              >
                <Text style={[
                  styles.filtroText,
                  filtroPosicao === 'todos' && styles.filtroTextActive
                ]}>
                  Todas Posições
                </Text>
              </TouchableOpacity>
              
              {getPosicoesUnicas().slice(0, 3).map(posicao => (
                <TouchableOpacity
                  key={posicao}
                  style={[
                    styles.filtroChip,
                    filtroPosicao === posicao && styles.filtroChipActive
                  ]}
                  onPress={() => setFiltroPosicao(posicao)}
                >
                  <Text style={[
                    styles.filtroText,
                    filtroPosicao === posicao && styles.filtroTextActive
                  ]}>
                    {posicao}
                  </Text>
                </TouchableOpacity>
              ))}
            </>
          )}
        </ScrollView>
      </View>

      {/* Lista de Jogadores */}
      <ScrollView style={styles.jogadoresContainer} showsVerticalScrollIndicator={false}>
        {jogadores.length > 0 ? (
          jogadores.map((jogador) => (
            <JogadorItem key={jogador.id} jogador={jogador} />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="person-outline" size={80} color="#ccc" />
            <Text style={styles.emptyTitle}>
              {busca ? 'Nenhum jogador encontrado' : 'Nenhum jogador cadastrado'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {busca ? 
                'Tente ajustar os filtros de busca' :
                'Toque no botão + para cadastrar o primeiro jogador'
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
                {jogadorEditando ? 'Editar Jogador' : 'Novo Jogador'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
              {/* Informações Básicas */}
              <Text style={styles.sectionTitle}>Informações Básicas</Text>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Nome Completo *</Text>
                <TextInput
                  style={styles.textInput}
                  value={nomeJogador}
                  onChangeText={setNomeJogador}
                  placeholder="Digite o nome completo"
                  maxLength={50}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Apelido</Text>
                <TextInput
                  style={styles.textInput}
                  value={apelidoJogador}
                  onChangeText={setApelidoJogador}
                  placeholder="Nome de guerra (opcional)"
                  maxLength={30}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Idade</Text>
                <TextInput
                  style={styles.textInput}
                  value={idade}
                  onChangeText={setIdade}
                  placeholder="Ex: 25"
                  keyboardType="numeric"
                  maxLength={2}
                />
              </View>

              {/* Informações da Equipe */}
              <Text style={styles.sectionTitle}>Informações da Equipe</Text>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Equipe *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={equipeSelecionada}
                    onValueChange={setEquipeSelecionada}
                    style={styles.picker}
                    enabled={!equipe} // Desabilitar se veio de equipe específica
                  >
                    <Picker.Item label="Selecione uma equipe..." value="" />
                    {equipes.map(equipeItem => (
                      <Picker.Item 
                        key={equipeItem.id} 
                        label={`${equipeItem.nome} (${equipeItem.modalidade})`} 
                        value={equipeItem.id} 
                      />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Posição *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={posicaoJogador}
                    onValueChange={setPosicaoJogador}
                    style={styles.picker}
                    enabled={!!equipeSelecionada}
                  >
                    <Picker.Item label="Selecione uma posição..." value="" />
                    {getPosicoes().map(posicao => (
                      <Picker.Item key={posicao} label={posicao} value={posicao} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Número da Camisa *</Text>
                <TextInput
                  style={styles.textInput}
                  value={numeroCamisa}
                  onChangeText={setNumeroCamisa}
                  placeholder="1-99"
                  keyboardType="numeric"
                  maxLength={2}
                />
              </View>

              {/* Status do Jogador */}
              <Text style={styles.sectionTitle}>Status do Jogador</Text>

              <View style={styles.switchContainer}>
                <TouchableOpacity
                  style={[styles.switchButton, titular && styles.switchButtonActive]}
                  onPress={() => setTitular(!titular)}
                >
                  <Ionicons 
                    name={titular ? "checkmark-circle" : "ellipse-outline"} 
                    size={20} 
                    color={titular ? "#4CAF50" : "#666"} 
                  />
                  <Text style={[styles.switchText, titular && styles.switchTextActive]}>
                    Jogador Titular
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.switchContainer}>
                <TouchableOpacity
                  style={[styles.switchButton, capitao && styles.switchButtonActive]}
                  onPress={() => setCapitao(!capitao)}
                >
                  <Ionicons 
                    name={capitao ? "ribbon" : "ribbon-outline"} 
                    size={20} 
                    color={capitao ? "#FFD700" : "#666"} 
                  />
                  <Text style={[styles.switchText, capitao && styles.switchTextActive]}>
                    Capitão da Equipe
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Contato (Opcional) */}
              <Text style={styles.sectionTitle}>Contato (Opcional)</Text>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Telefone</Text>
                <TextInput
                  style={styles.textInput}
                  value={telefone}
                  onChangeText={setTelefone}
                  placeholder="(11) 99999-9999"
                  keyboardType="phone-pad"
                  maxLength={15}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.textInput}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="jogador@email.com"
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
                  onPress={salvarJogador}
                  disabled={carregando}
                >
                  <Text style={styles.saveButtonText}>
                    {carregando ? 'Salvando...' : (jogadorEditando ? 'Atualizar' : 'Cadastrar')}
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
  },
  filtroChipActive: {
    backgroundColor: '#2196F3',
  },
  filtroCorIndicador: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  filtroText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filtroTextActive: {
    color: 'white',
  },
  jogadoresContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  jogadorItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  jogadorHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
  },
  jogadorInfo: {
    flex: 1,
  },
  jogadorNomeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  jogadorNome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  capitaoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  capitaoText: {
    fontSize: 10,
    color: '#FFD700',
    fontWeight: 'bold',
    marginLeft: 2,
  },
  jogadorEquipe: {
    fontSize: 13,
    color: '#2196F3',
    marginBottom: 8,
  },
  jogadorDetalhes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: 8,
  },
  detalheItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  detalheLabel: {
    fontSize: 12,
    color: '#666',
    marginRight: 4,
  },
  detalheValor: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
  },
  numeroCamisa: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numeroCamisaText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  statusContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statusBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  ativoBadge: {
    backgroundColor: '#E8F5E8',
  },
  statusText: {
    fontSize: 10,
    color: '#2196F3',
    fontWeight: 'bold',
  },
  menuButton: {
    padding: 8,
  },
  jogadorActions: {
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
    maxHeight: '90%',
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
    maxHeight: 600,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 16,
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
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  picker: {
    height: 50,
  },
  switchContainer: {
    marginBottom: 16,
  },
  switchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  switchButtonActive: {
    backgroundColor: '#e8f5e8',
    borderColor: '#4CAF50',
  },
  switchText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  switchTextActive: {
    color: '#333',
    fontWeight: '600',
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

export default CadastroJogadoresScreen;