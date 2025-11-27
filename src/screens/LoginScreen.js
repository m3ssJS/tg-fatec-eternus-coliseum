import React, { useState, useEffect } from 'react';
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

const LoginScreen = ({ navigation }) => {
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  // Verificar se já existe usuário logado
  useEffect(() => {
    verificarUsuarioLogado();
  }, []);

  const verificarUsuarioLogado = async () => {
    try {
      const usuarioSalvo = await StorageService.getItem('usuarioLogado');
      if (usuarioSalvo) {
        // Se já estiver logado, navegar para a tela principal
        navigation.replace('Home');
      }
    } catch (error) {
      console.error('Erro ao verificar usuário logado:', error);
    }
  };

  const realizarLogin = async () => {
    // Validações básicas
    if (!usuario.trim()) {
      Alert.alert('Erro', 'Por favor, insira o usuário');
      return;
    }

    if (!senha.trim()) {
      Alert.alert('Erro', 'Por favor, insira a senha');
      return;
    }

    if (senha.length < 6) {
      Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres');
      return;
    }

    setCarregando(true);

    try {
      // Simular verificação de login (aqui você pode implementar sua lógica)
      // Por enquanto, vamos aceitar qualquer usuário/senha válidos
      
      // Buscar usuários cadastrados
      const usuariosCadastrados = await StorageService.getItem('usuarios') || [];
      
      // Verificar se o usuário existe
      const usuarioEncontrado = usuariosCadastrados.find(
        user => user.usuario === usuario && user.senha === senha
      );

      if (usuarioEncontrado) {
        // Login bem-sucedido
        await StorageService.setItem('usuarioLogado', {
          id: usuarioEncontrado.id,
          nome: usuarioEncontrado.nome, // Adicionar o nome completo
          usuario: usuarioEncontrado.usuario,
          email: usuarioEncontrado.email,
          dataLogin: new Date().toISOString()
        });

        Alert.alert('Sucesso', 'Login realizado com sucesso!', [
          {
            text: 'OK',
            onPress: () => {
              navigation.replace('Home');
            }
          }
        ]);
      } else {
        // Verificar se é primeira vez - criar usuário padrão para testes
        if (usuariosCadastrados.length === 0 && usuario === 'admin' && senha === '123456') {
          const novoUsuario = {
            id: Date.now(),
            nome: 'Administrador', // Adicionar nome para usuário padrão
            usuario: 'admin',
            email: 'admin@compeonator.com',
            senha: '123456',
            dataCadastro: new Date().toISOString()
          };

          await StorageService.setItem('usuarios', [novoUsuario]);
          
          await StorageService.setItem('usuarioLogado', {
            id: novoUsuario.id,
            nome: novoUsuario.nome || 'Administrador', // Adicionar nome para usuário admin
            usuario: novoUsuario.usuario,
            email: novoUsuario.email,
            dataLogin: new Date().toISOString()
          });

          Alert.alert('Bem-vindo!', 'Usuário admin criado com sucesso!');
        } else {
          Alert.alert('Erro', 'Usuário ou senha incorretos');
        }
      }
    } catch (error) {
      console.error('Erro no login:', error);
      Alert.alert('Erro', 'Ocorreu um erro ao fazer login');
    } finally {
      setCarregando(false);
    }
  };

  const navegarParaCriarConta = () => {
    navigation.navigate('CriarConta');
  };

  const loginComGoogle = () => {
    Alert.alert('Em breve', 'Login com Google será implementado em breve!');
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
          {/* Nome do App com espaço para logo */}
          <View style={styles.appNameContainer}>
            <View style={styles.logoPlaceholder}>
              {/* Espaço reservado para o logo */}
              <Ionicons name="trophy" size={40} color="#FFD700" />
            </View>
            <Text style={styles.appName}>Eternus Coliseum</Text>
          </View>
          
          <Text style={styles.titleHeader}>Login</Text>
        </View>

        {/* Formulário */}
        <View style={styles.formContainer}>
          {/* Campo Usuário */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Usuário</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                value={usuario}
                onChangeText={setUsuario}
                placeholder="Digite seu usuário"
                placeholderTextColor="#999"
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
                placeholder="Digite sua senha"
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

          {/* Link Criar Conta */}
          <View style={styles.linkContainer}>
            <TouchableOpacity onPress={navegarParaCriarConta}>
              <Text style={styles.linkText}>Criar nova conta</Text>
            </TouchableOpacity>

            {/* Botão Login */}
            <TouchableOpacity
              style={[styles.loginButton, carregando && styles.buttonDisabled]}
              onPress={realizarLogin}
              disabled={carregando}
            >
              <Text style={styles.loginButtonText}>
                {carregando ? 'Entrando...' : 'Login'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Botão Google */}
          <TouchableOpacity style={styles.googleButton} onPress={loginComGoogle}>
            <Ionicons name="logo-google" size={20} color="#4285F4" />
            <Text style={styles.googleButtonText}>Entrar com Google</Text>
          </TouchableOpacity>

          {/* Links de Termos */}
          <View style={styles.termsContainer}>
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
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  appNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    marginTop: 10,
  },
  logoPlaceholder: {
    width: 50,
    height: 50,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 10,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    letterSpacing: 1,
  },
  titleHeader: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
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
  linkContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  linkText: {
    color: '#4CAF50',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
  loginButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 100,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  googleButtonText: {
    color: '#333',
    fontSize: 16,
    marginLeft: 10,
    fontWeight: '500',
  },
  termsContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  termsText: {
    color: '#4285F4',
    fontSize: 14,
    textDecorationLine: 'underline',
    marginBottom: 10,
  },
});

export default LoginScreen;