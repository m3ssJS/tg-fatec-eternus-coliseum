import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '../screens/LoginScreen';
import CriarContaScreen from '../screens/CriarContaScreen';
import HomeScreen from '../screens/HomeScreen';
import MeusCampeonatosScreen from '../screens/MeusCampeonatosScreen';
import EscolherModalidadeScreen from '../screens/EscolherModalidadeScreen';
import CriarCampeonatoScreen from '../screens/CriarCampeonatoScreen';
import DetalhesCampeonatoScreen from '../screens/DetalhesCampeonatoScreen';
import EditarCampeonatoScreen from '../screens/EditarCampeonatoScreen';

// 🚀 NOVAS IMPORTAÇÕES - Cadastro de Equipes e Jogadores
import CadastroEquipesScreen from '../screens/CadastroEquipesScreen';
import CadastroJogadoresScreen from '../screens/CadastroJogadoresScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          // Transições mais suaves
          cardStyleInterpolator: ({ current, layouts }) => {
            return {
              cardStyle: {
                transform: [
                  {
                    translateX: current.progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [layouts.screen.width, 0],
                    }),
                  },
                ],
              },
            };
          },
        }}
      >
        {/* ====== TELAS DE AUTENTICAÇÃO ====== */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="CriarConta" component={CriarContaScreen} />
        
        {/* ====== TELA PRINCIPAL ====== */}
        <Stack.Screen name="Home" component={HomeScreen} />
        
        {/* ====== TELAS DE CAMPEONATOS ====== */}
        <Stack.Screen name="MeusCampeonatos" component={MeusCampeonatosScreen} />
        <Stack.Screen name="EscolherModalidade" component={EscolherModalidadeScreen} />
        <Stack.Screen name="CriarCampeonato" component={CriarCampeonatoScreen} />
        <Stack.Screen name="DetalhesCampeonato" component={DetalhesCampeonatoScreen} />
        <Stack.Screen name="EditarCampeonato" component={EditarCampeonatoScreen} />

        {/* ====== 🚀 NOVAS TELAS - EQUIPES E JOGADORES ====== */}
        <Stack.Screen 
          name="CadastroEquipes" 
          component={CadastroEquipesScreen}
          options={{
            title: 'Cadastro de Equipes',
            // Adicionar animação específica se necessário
            cardStyleInterpolator: ({ current, layouts }) => {
              return {
                cardStyle: {
                  transform: [
                    {
                      translateX: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [layouts.screen.width, 0],
                      }),
                    },
                  ],
                },
              };
            },
          }}
        />
        
        <Stack.Screen 
          name="CadastroJogadores" 
          component={CadastroJogadoresScreen}
          options={{
            title: 'Cadastro de Jogadores',
            // Adicionar animação específica se necessário
            cardStyleInterpolator: ({ current, layouts }) => {
              return {
                cardStyle: {
                  transform: [
                    {
                      translateX: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [layouts.screen.width, 0],
                      }),
                    },
                  ],
                },
              };
            },
          }}
        />

        {/* ====== TELAS FUTURAS - COMENTADAS ATÉ IMPLEMENTAÇÃO ====== */}
        {/* 
        <Stack.Screen name="Chaveamento" component={ChaveamentoScreen} />
        <Stack.Screen name="Classificacao" component={ClassificacaoScreen} />
        <Stack.Screen name="LancarResultados" component={LancarResultadosScreen} />
        <Stack.Screen name="RelatorioFinal" component={RelatorioFinalScreen} />
        <Stack.Screen name="ExportarDados" component={ExportarDadosScreen} />
        <Stack.Screen name="CompartilharResultados" component={CompartilharResultadosScreen} />
        <Stack.Screen name="GerenciarInscricoes" component={GerenciarInscricoesScreen} />
        <Stack.Screen name="ConfigurarRegras" component={ConfigurarRegrasScreen} />
        <Stack.Screen name="PaginaOrganizador" component={PaginaOrganizadorScreen} />
        <Stack.Screen name="PlanosAssinatura" component={PlanosAssinaturaScreen} />
        <Stack.Screen name="CampeonatosSeguindo" component={CampeonatosSeguindoScreen} />
        <Stack.Screen name="Arbitragem" component={ArbitragemScreen} />
        */}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;