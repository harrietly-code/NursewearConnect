import React, { useEffect, useState } from 'react';
import { StatusBar, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import useStore from './src/store';
import RootNavigator from './src/navigation';
import SplashScreen from './src/screens/SplashScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import { Colors } from './src/theme';

export default function App() {
  const [phase, setPhase] = useState('splash'); // splash | onboarding | app
  const { loadSession } = useStore();

  useEffect(() => {
    // Splash shows for ~3s, then we check session + onboarding
  }, []);

  const handleSplashDone = async () => {
    await loadSession();
    const seen = await AsyncStorage.getItem('nwc_onboarded');
    if (!seen) {
      setPhase('onboarding');
    } else {
      setPhase('app');
    }
  };

  const handleOnboardingDone = async () => {
    await AsyncStorage.setItem('nwc_onboarded', '1');
    setPhase('app');
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      {phase === 'splash' && <SplashScreen onFinish={handleSplashDone} />}
      {phase === 'onboarding' && <OnboardingScreen onDone={handleOnboardingDone} />}
      {phase === 'app' && <RootNavigator />}
    </SafeAreaProvider>
  );
}
