import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';

// Import Global Provider
import { AppProvider } from './AppContext';

// Import Separate Screen Files
import { HomeScreen } from './HomeScreen';
import { CartScreen } from './CartScreen';
import { CheckoutScreen } from './CheckoutScreen';

// 1. Navigation Types
export type RootStackParamList = {
  Home: undefined;
  Cart: undefined;
  Checkout: { buyNowItem?: any } | undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName="Home"
          screenOptions={{ 
            headerShown: false, // Custom headers are used within the screens
            headerTitleAlign: 'center',
            // FIX: Replaced opacity fade with horizontal slide animation
            cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
          }}
        >
          <Stack.Screen 
            name="Home" 
            component={HomeScreen} 
          />
          
          <Stack.Screen 
            name="Cart" 
            component={CartScreen} 
          />
          
          <Stack.Screen 
            name="Checkout" 
            component={CheckoutScreen} 
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}