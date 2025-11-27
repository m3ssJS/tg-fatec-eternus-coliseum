//DEBUG
import AsyncStorage from '@react-native-async-storage/async-storage';

if (__DEV__) {
  // Mostrar todos os dados no console
  AsyncStorage.getAllKeys().then(keys => {
    AsyncStorage.multiGet(keys).then(data => {
      console.log('📦 AsyncStorage Data:', data);
    });
  });
}


import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
