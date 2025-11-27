import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const EscolherModalidadeScreen = ({ navigation }) => {
  const [modalidadeSelecionada, setModalidadeSelecionada] = useState(null);

  const modalidades = [
    {
      id: 'futsal',
      nome: 'Futsal',
      icon: 'football',
      iconColor: '#2c3e50',
      backgroundColor: '#ecf0f1'
    },
    {
      id: 'futebol',
      nome: 'Futebol',
      icon: 'football',
      iconColor: '#27ae60',
      backgroundColor: '#d5f4e6'
    },
    {
      id: 'futebol7',
      nome: 'Futebol 7',
      icon: 'football',
      iconColor: '#27ae60',
      backgroundColor: '#d5f4e6'
    },
    {
      id: 'handebol',
      nome: 'Handebol',
      icon: 'basketball',
      iconColor: '#3498db',
      backgroundColor: '#dbeafe'
    },
    {
      id: 'basquetebol',
      nome: 'Basquetebol',
      icon: 'basketball',
      iconColor: '#e67e22',
      backgroundColor: '#fdeee4'
    },
    {
      id: 'voley',
      nome: 'Vôley',
      icon: 'tennisball',
      iconColor: '#6c63ff',
      backgroundColor: '#ededff'
    },
    {
      id: 'voley_praia',
      nome: 'Vôley de Praia',
      icon: 'sunny',
      iconColor: '#3498db',
      backgroundColor: '#dbeafe'
    },
    {
      id: 'tenis_mesa',
      nome: 'Tênis de Mesa',
      icon: 'tennisball',
      iconColor: '#ff6b9d',
      backgroundColor: '#ffe1ec'
    },
    {
      id: 'tenis',
      nome: 'Tênis',
      icon: 'tennisball',
      iconColor: '#27ae60',
      backgroundColor: '#d5f4e6'
    },
    {
      id: 'beach_tennis',
      nome: 'Beach Tennis',
      icon: 'tennisball',
      iconColor: '#17a2b8',
      backgroundColor: '#d1ecf1'
    },
    {
      id: 'xadrez',
      nome: 'Xadrez',
      icon: 'chess-king',
      iconColor: '#2c3e50',
      backgroundColor: '#ecf0f1'
    },
    {
      id: 'atletismo',
      nome: 'Atletismo',
      icon: 'fitness',
      iconColor: '#fd79a8',
      backgroundColor: '#fef0f5'
    },
    {
      id: 'e_esportes',
      nome: 'E-Esportes',
      icon: 'game-controller',
      iconColor: '#a29bfe',
      backgroundColor: '#f1f0ff'
    }
  ];

  const selecionarModalidade = (modalidade) => {
    setModalidadeSelecionada(modalidade);
    // Navegar para próxima tela passando a modalidade selecionada
    navigation.navigate('CriarCampeonato', { 
      modalidade: modalidade 
    });
  };

  const ModalidadeItem = ({ modalidade }) => (
    <TouchableOpacity
      style={[
        styles.modalidadeItem,
        { backgroundColor: modalidade.backgroundColor }
      ]}
      onPress={() => selecionarModalidade(modalidade)}
      activeOpacity={0.7}
    >
      <View style={[
        styles.modalidadeIcon,
        { backgroundColor: modalidade.backgroundColor }
      ]}>
        <Ionicons
          name={modalidade.icon}
          size={24}
          color={modalidade.iconColor}
        />
      </View>
      <Text style={styles.modalidadeNome}>{modalidade.nome}</Text>
      <Ionicons name="chevron-forward" size={20} color="#666" />
    </TouchableOpacity>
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
        <Text style={styles.headerTitle}>Escolher Modalidade</Text>
      </View>

      {/* Lista de Modalidades */}
      <ScrollView style={styles.modalidadesList} showsVerticalScrollIndicator={false}>
        <View style={styles.modalidadesContainer}>
          {modalidades.map((modalidade) => (
            <ModalidadeItem key={modalidade.id} modalidade={modalidade} />
          ))}
        </View>

        {/* Espaço extra no final */}
        <View style={styles.bottomSpace} />
      </ScrollView>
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
  modalidadesList: {
    flex: 1,
  },
  modalidadesContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  modalidadeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  modalidadeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  modalidadeNome: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  bottomSpace: {
    height: 50,
  },
});

export default EscolherModalidadeScreen;