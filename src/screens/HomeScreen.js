import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  StatusBar,
  ScrollView,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StorageService from '../services/storage';

const { width, height } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [estatisticas, setEstatisticas] = useState({
    campeonatos: 0,
    equipes: 0,
    jogadores: 0
  });

  useEffect(() => {
    carregarUsuarioLogado();
    carregarEstatisticas();
  }, []);

  // 📊 Atualizar estatísticas quando a tela ganha foco
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('🔄 HomeScreen ganhou foco - atualizando estatísticas...');
      carregarEstatisticas();
    });

    return unsubscribe;
  }, [navigation]);

  // Função para carregar usuário logado
  const carregarUsuarioLogado = async () => {
    try {
      const usuario = await StorageService.getItem('usuarioLogado');
      if (usuario) {
        setUsuarioLogado(usuario);
      } else {
        // Se não há usuário logado, voltar para login
        navigation.replace('Login');
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
      navigation.replace('Login');
    }
  };

  // 📊 Função para carregar estatísticas do usuário
  const carregarEstatisticas = async () => {
    try {
      const usuario = await StorageService.getItem('usuarioLogado');
      if (!usuario) return;

      const campeonatos = await StorageService.getItem('campeonatos') || [];
      const equipes = await StorageService.getItem('equipes') || [];
      const jogadores = await StorageService.getItem('jogadores') || [];

      // Filtrar dados do usuário logado
      const meusCampeonatos = campeonatos.filter(
        c => c.organizadorId === usuario.id && !c.deletado
      ).length;

      const minhasEquipes = equipes.filter(
        e => e.organizadorId === usuario.id && !e.deletada
      ).length;

      const meusJogadores = jogadores.filter(
        j => j.organizadorId === usuario.id && !j.deletado
      ).length;

      setEstatisticas({
        campeonatos: meusCampeonatos,
        equipes: minhasEquipes,
        jogadores: meusJogadores
      });

      console.log(`📊 Estatísticas: ${meusCampeonatos} campeonatos, ${minhasEquipes} equipes, ${meusJogadores} jogadores`);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  };

  // Função para obter as iniciais do nome
  const obterIniciais = (nome, usuario) => {
    if (nome && nome.trim()) {
      const palavras = nome.trim().split(' ');
      if (palavras.length >= 2) {
        // Se tem nome e sobrenome, pega primeira letra de cada
        return (palavras[0].charAt(0) + palavras[palavras.length - 1].charAt(0)).toUpperCase();
      } else {
        // Se tem só um nome, pega as duas primeiras letras
        return nome.substring(0, 2).toUpperCase();
      }
    } else if (usuario && usuario.trim()) {
      // Se não tem nome, usa o usuário
      return usuario.substring(0, 2).toUpperCase();
    }
    return 'U'; // Fallback
  };

  const realizarLogout = () => {
    Alert.alert(
      'Sair',
      'Deseja realmente sair da sua conta?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            try {
              await StorageService.removeItem('usuarioLogado');
              navigation.replace('Login');
            } catch (error) {
              console.error('Erro ao fazer logout:', error);
            }
          },
        },
      ]
    );
  };

  // ✅ ATUALIZADO: navegarPara agora suporta todas as novas telas
  const navegarPara = (screen, title) => {
    switch (screen) {
      case 'MeusCampeonatos':
        navigation.navigate('MeusCampeonatos');
        break;
      case 'CadastroEquipes':
        navigation.navigate('CadastroEquipes');
        break;
      case 'CadastroJogadores':
        navigation.navigate('CadastroJogadores');
        break;
      default:
        // Para telas ainda não implementadas
        Alert.alert('Navegação', `Navegando para: ${title}\n\nEsta tela será implementada em breve!`);
        break;
    }
  };

  // ✅ ATUALIZADO: menuItems com as novas telas funcionais
  const menuItems = [
    {
      id: 'campeonatos',
      title: 'Meus campeonatos',
      icon: 'trophy',
      screen: 'MeusCampeonatos',
      description: 'Gerencie seus campeonatos',
      implementado: true,
      estatistica: estatisticas.campeonatos
    },
    {
      id: 'equipes',
      title: 'Cadastro de equipes',
      icon: 'people',
      screen: 'CadastroEquipes',
      description: 'Cadastre e gerencie equipes',
      implementado: true,
      estatistica: estatisticas.equipes
    },
    {
      id: 'jogadores',
      title: 'Cadastro de jogadores',
      icon: 'person-add',
      screen: 'CadastroJogadores',
      description: 'Cadastre e gerencie jogadores',
      implementado: true,
      estatistica: estatisticas.jogadores
    },
    {
      id: 'organizador',
      title: 'Página do organizador',
      icon: 'desktop',
      screen: 'PaginaOrganizador',
      description: 'Painel do organizador',
      implementado: false
    },
    {
      id: 'planos',
      title: 'Planos de assinatura',
      icon: 'card',
      screen: 'PlanosAssinatura',
      description: 'Conheça nossos planos',
      implementado: false
    },
    {
      id: 'seguindo',
      title: 'Campeonatos seguindo',
      icon: 'thumbs-up',
      screen: 'CampeonatosSeguindo',
      description: 'Campeonatos que você segue',
      implementado: false
    },
    {
      id: 'arbitragem',
      title: 'Arbitragem',
      icon: 'person',
      screen: 'Arbitragem',
      description: 'Sistema de arbitragem',
      implementado: false
    }
  ];

  const MenuButton = ({ item }) => {
    const [isHovered, setIsHovered] = useState(false);
    const isImplementado = item.implementado === true;

    return (
      <TouchableOpacity
        style={[
          styles.menuItem,
          isHovered && styles.menuItemHovered,
          !isImplementado && styles.menuItemDesabilitado
        ]}
        onPress={() => navegarPara(item.screen, item.title)}
        onPressIn={() => setIsHovered(true)}
        onPressOut={() => setIsHovered(false)}
        activeOpacity={0.8}
        disabled={!isImplementado}
      >
        <View style={styles.menuItemContent}>
          <View style={styles.menuIconContainer}>
            <Ionicons
              name={item.icon}
              size={24}
              color={
                !isImplementado ? '#999' : 
                isHovered ? '#4CAF50' : 'white'
              }
              style={styles.menuIcon}
            />
            {/* Badge com estatística */}
            {isImplementado && typeof item.estatistica === 'number' && item.estatistica > 0 && (
              <View style={styles.estatisticaBadge}>
                <Text style={styles.estatisticaText}>
                  {item.estatistica > 99 ? '99+' : item.estatistica}
                </Text>
              </View>
            )}
          </View>
          
          <View style={styles.menuTextContainer}>
            <Text style={[
              styles.menuItemText,
              isHovered && styles.menuItemTextHovered,
              !isImplementado && styles.menuItemTextDesabilitado
            ]}>
              {item.title}
            </Text>
            <Text style={[
              styles.menuItemDescription,
              !isImplementado && styles.menuItemDescriptionDesabilitado
            ]}>
              {item.description}
            </Text>
          </View>
        </View>
        
        {isImplementado && isHovered && (
          <View style={styles.hoverIndicator}>
            <Ionicons name="chevron-forward" size={20} color="#4CAF50" />
          </View>
        )}
        
        {!isImplementado && (
          <View style={styles.emBreveIndicator}>
            <Text style={styles.emBreveText}>Em breve</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // Card de estatísticas resumidas
  const EstatisticasCard = () => (
    <View style={styles.estatisticasCard}>
      <Text style={styles.estatisticasTitle}>Seu Resumo</Text>
      <View style={styles.estatisticasContent}>
        <View style={styles.estatItem}>
          <Ionicons name="trophy" size={24} color="#FFD700" />
          <Text style={styles.estatNumero}>{estatisticas.campeonatos}</Text>
          <Text style={styles.estatLabel}>Campeonatos</Text>
        </View>
        <View style={styles.estatItem}>
          <Ionicons name="people" size={24} color="#2196F3" />
          <Text style={styles.estatNumero}>{estatisticas.equipes}</Text>
          <Text style={styles.estatLabel}>Equipes</Text>
        </View>
        <View style={styles.estatItem}>
          <Ionicons name="person" size={24} color="#4CAF50" />
          <Text style={styles.estatNumero}>{estatisticas.jogadores}</Text>
          <Text style={styles.estatLabel}>Jogadores</Text>
        </View>
      </View>
    </View>
  );

  if (!usuarioLogado) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a237e" />

      {/* Header com informações do usuário */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {obterIniciais(usuarioLogado.nome, usuarioLogado.usuario)}
            </Text>
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>
              {usuarioLogado.nome || usuarioLogado.usuario}
            </Text>
            <Text style={styles.welcomeText}>Bem-vindo de volta!</Text>
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={realizarLogout}
        >
          <Ionicons name="log-out-outline" size={20} color="white" />
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      {/* Menu Principal */}
      <ScrollView style={styles.menuContainer} showsVerticalScrollIndicator={false}>
        {/* Card de Estatísticas */}
        <EstatisticasCard />
        
        {/* Menu Items */}
        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>Funcionalidades</Text>
          {menuItems.map((item) => (
            <MenuButton key={item.id} item={item} />
          ))}
        </View>
        
        {/* Informações adicionais */}
        <View style={styles.footerInfo}>
          <Text style={styles.footerText}>
            Compeonato - Organizador de Campeonatos
          </Text>
          <Text style={styles.footerSubtext}>
            Organize seus campeonatos de forma fácil e profissional
          </Text>
          <Text style={styles.versionText}>v1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a237e',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a237e',
  },
  loadingText: {
    color: 'white',
    fontSize: 18,
  },
  header: {
    backgroundColor: '#303f9f',
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  welcomeText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logoutText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  menuContainer: {
    flex: 1,
    paddingTop: 20,
  },
  estatisticasCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 16,
    padding: 20,
  },
  estatisticasTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  estatisticasContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  estatItem: {
    alignItems: 'center',
  },
  estatNumero: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  estatLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    textAlign: 'center',
  },
  menuSection: {
    paddingHorizontal: 20,
  },
  menuSectionTitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginVertical: 2,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderLeftWidth: 4,
    borderLeftColor: 'transparent',
  },
  menuItemHovered: {
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    borderLeftColor: '#4CAF50',
    shadowColor: '#4CAF50',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  menuItemDesabilitado: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    opacity: 0.6,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIconContainer: {
    position: 'relative',
    marginRight: 16,
  },
  menuIcon: {
    width: 24,
  },
  estatisticaBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FF5722',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  estatisticaText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  menuTextContainer: {
    flex: 1,
  },
  menuItemText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  menuItemTextHovered: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  menuItemTextDesabilitado: {
    color: '#999',
  },
  menuItemDescription: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
  },
  menuItemDescriptionDesabilitado: {
    color: '#666',
  },
  hoverIndicator: {
    marginLeft: 10,
  },
  emBreveIndicator: {
    backgroundColor: 'rgba(255, 152, 0, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 10,
  },
  emBreveText: {
    color: '#FF9800',
    fontSize: 10,
    fontWeight: 'bold',
  },
  footerInfo: {
    padding: 20,
    alignItems: 'center',
    marginTop: 30,
  },
  footerText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  footerSubtext: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 12,
  },
  versionText: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
  },
});

export default HomeScreen;