import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StorageService from '../services/storage';

const CriarContaScreen = ({ navigation }) => {
  const [nome, setNome] = useState('');
  const [usuario, setUsuario] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  // Validação de email
  const validarEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  // Validação de campos
  const validarCampos = () => {
    if (!nome.trim()) {
      Alert.alert('Erro', 'Por favor, insira seu nome completo');
      return false;
    }

    if (nome.trim().length < 2) {
      Alert.alert('Erro', 'Nome deve ter pelo menos 2 caracteres');
      return false;
    }

    if (!usuario.trim()) {
      Alert.alert('Erro', 'Por favor, insira um nome de usuário');
      return false;
    }

    if (usuario.trim().length < 3) {
      Alert.alert('Erro', 'Usuário deve ter pelo menos 3 caracteres');
      return false;
    }

    if (!email.trim()) {
      Alert.alert('Erro', 'Por favor, insira seu email');
      return false;
    }

    if (!validarEmail(email)) {
      Alert.alert('Erro', 'Por favor, insira um email válido');
      return false;
    }

    if (!senha.trim()) {
      Alert.alert('Erro', 'Por favor, insira uma senha');
      return false;
    }

    if (senha.length < 6) {
      Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres');
      return false;
    }

    if (senha !== confirmarSenha) {
      Alert.alert('Erro', 'As senhas não coincidem');
      return false;
    }

    return true;
  };

  // Verificar se usuário ou email já existem
  const verificarUsuarioExistente = async () => {
    try {
      const usuariosCadastrados = await StorageService.getItem('usuarios') || [];
      
      const usuarioExiste = usuariosCadastrados.some(
        user => user.usuario.toLowerCase() === usuario.toLowerCase()
      );

      const emailExiste = usuariosCadastrados.some(
        user => user.email.toLowerCase() === email.toLowerCase()
      );

      if (usuarioExiste) {
        Alert.alert('Erro', 'Este nome de usuário já está em uso');
        return false;
      }

      if (emailExiste) {
        Alert.alert('Erro', 'Este email já está cadastrado');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Erro ao verificar usuário existente:', error);
      return false;
    }
  };

  // Criar nova conta
  const criarConta = async () => {
    if (!validarCampos()) {
      return;
    }

    setCarregando(true);

    try {
      // Verificar se usuário/email já existem
      const podecriar = await verificarUsuarioExistente();
      if (!podecriar) {
        setCarregando(false);
        return;
      }

      // Buscar usuários existentes
      const usuariosCadastrados = await StorageService.getItem('usuarios') || [];

      // Criar novo usuário
      const novoUsuario = {
        id: Date.now(),
        nome: nome.trim(),
        usuario: usuario.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        senha: senha, // Em produção, criptografar a senha
        dataCadastro: new Date().toISOString(),
        ativo: true
      };

      // Adicionar à lista de usuários
      const usuariosAtualizados = [...usuariosCadastrados, novoUsuario];
      
      // Salvar no storage
      await StorageService.setItem('usuarios', usuariosAtualizados);

      // Sucesso
      Alert.alert(
        'Sucesso!', 
        'Conta criada com sucesso! Você pode fazer login agora.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );

      // Limpar campos
      setNome('');
      setUsuario('');
      setEmail('');
      setSenha('');
      setConfirmarSenha('');

    } catch (error) {
      console.error('Erro ao criar conta:', error);
      Alert.alert('Erro', 'Ocorreu um erro ao criar a conta. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor="#4CAF50" />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.titleHeader}>Criar Conta</Text>
        </View>

        {/* Formulário */}
        <View style={styles.formContainer}>
          {/* Campo Nome */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Nome Completo</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                value={nome}
                onChangeText={setNome}
                placeholder="Digite seu nome completo"
                placeholderTextColor="#999"
                autoCapitalize="words"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* Campo Usuário */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Usuário</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                value={usuario}
                onChangeText={setUsuario}
                placeholder="Digite seu nome de usuário"
                placeholderTextColor="#999"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* Campo Email */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Digite seu email"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* Campo Senha */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Senha</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={[styles.input, styles.inputWithIcon]}
                value={senha}
                onChangeText={setSenha}
                placeholder="Digite sua senha (min. 6 caracteres)"
                placeholderTextColor="#999"
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setMostrarSenha(!mostrarSenha)}
              >
                <Ionicons
                  name={mostrarSenha ? 'eye-off' : 'eye'}
                  size={24}
                  color="#666"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Campo Confirmar Senha */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Confirmar Senha</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={[styles.input, styles.inputWithIcon]}
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
                placeholder="Confirme sua senha"
                placeholderTextColor="#999"
                secureTextEntry={!mostrarConfirmarSenha}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setMostrarConfirmarSenha(!mostrarConfirmarSenha)}
              >
                <Ionicons
                  name={mostrarConfirmarSenha ? 'eye-off' : 'eye'}
                  size={24}
                  color="#666"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Botão Criar Conta */}
          <TouchableOpacity
            style={[styles.criarContaButton, carregando && styles.buttonDisabled]}
            onPress={criarConta}
            disabled={carregando}
          >
            <Text style={styles.criarContaButtonText}>
              {carregando ? 'Criando Conta...' : 'Criar Conta'}
            </Text>
          </TouchableOpacity>

          {/* Link para Login */}
          <View style={styles.linkContainer}>
            <Text style={styles.linkLabel}>Já tem uma conta? </Text>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.linkText}>Fazer Login</Text>
            </TouchableOpacity>
          </View>

          {/* Termos */}
          <View style={styles.termsContainer}>
            <Text style={styles.termsInfo}>
              Ao criar uma conta, você concorda com nossos
            </Text>
            <TouchableOpacity>
              <Text style={styles.termsText}>Termos e condições de uso</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.termsText}>Política de privacidade</Text>
            </TouchableOpacity>
          </View>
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
    backgroundColor: '#4CAF50',
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 20,
    padding: 10,
  },
  titleHeader: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 20,
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    fontWeight: '500',
  },
  inputWrapper: {
    position: 'relative',
  },
  input: {
    borderBottomWidth: 2,
    borderBottomColor: '#ddd',
    paddingVertical: 12,
    paddingHorizontal: 0,
    fontSize: 16,
    color: '#333',
    backgroundColor: 'transparent',
  },
  inputWithIcon: {
    paddingRight: 50,
  },
  eyeIcon: {
    position: 'absolute',
    right: 10,
    top: 12,
    padding: 5,
  },
  criarContaButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 25,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  criarContaButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  linkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  linkLabel: {
    color: '#666',
    fontSize: 16,
  },
  linkText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: 'bold',
  },
  termsContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  termsInfo: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 10,
  },
  termsText: {
    color: '#4285F4',
    fontSize: 14,
    textDecorationLine: 'underline',
    marginBottom: 10,
  },
});

export default CriarContaScreen;