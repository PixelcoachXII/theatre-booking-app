import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { getAuth } from './utils/auth';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import ShowDetailsScreen from './screens/ShowDetailsScreen';
import BookingScreen from './screens/BookingScreen';
import ProfileScreen from './screens/ProfileScreen';

const AuthStack = createNativeStackNavigator();
const MainStack = createNativeStackNavigator();

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

useEffect(() => {
  const checkAuth = async () => {
    // Small delay to catch tokens saved by login flow
    await new Promise(resolve => setTimeout(resolve, 100));
    const { token } = await getAuth();
    console.log('🔍 Auth check result:', { token: !!token });
    setIsAuthenticated(!!token);
  };
  checkAuth();
}, []);

  if (isAuthenticated === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        {isAuthenticated ? (
          <MainStack.Navigator>
            <MainStack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
            <MainStack.Screen name="ShowDetails" component={ShowDetailsScreen} options={{ title: 'Showtimes' }} />
            <MainStack.Screen name="Booking" component={BookingScreen} options={{ title: 'Book Tickets' }} />
            <MainStack.Screen name="Profile" component={ProfileScreen} options={{ title: 'My Reservations' }} />
          </MainStack.Navigator>
        ) : (
          <AuthStack.Navigator screenOptions={{ headerShown: false }}>
            <AuthStack.Screen name="Login" component={LoginScreen} />
            <AuthStack.Screen name="Register" component={RegisterScreen} />
          </AuthStack.Navigator>
        )}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}