import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// 1. Ekranlarımızı içe aktarıyoruz
import LoginScreen from '../screens/Login';
import RegisterScreen from '../screens/Register';
import HomeScreen from '../screens/Home';
import SettingsScreen from '../screens/Settings';
import MockScreen from '../screens/Mock';

// 2. TypeScript için ekranların tiplerini tanımlıyoruz
export type RootStackParamList = {
        Login: undefined;
        Register: undefined;
        Home: undefined;
        Settings: undefined;
        Mock: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// 3. İŞTE BURASI EKSİK OLAN KISIM: Uygulamanın navigasyonunu dışa aktarıyoruz
export default function AppNavigator() {
        return (
                <NavigationContainer>
                        <Stack.Navigator initialRouteName="Login">

                                <Stack.Screen
                                        name="Login"
                                        component={LoginScreen}
                                        options={{ headerShown: false }}
                                />

                                <Stack.Screen
                                        name="Register"
                                        component={RegisterScreen}
                                        options={{ title: 'Kayıt Ol', headerBackTitle: 'Geri' }}
                                />

                                <Stack.Screen
                                        name="Home"
                                        component={HomeScreen}
                                        options={{ headerShown: false, gestureEnabled: false }}
                                />

                                <Stack.Screen
                                        name="Settings"
                                        component={SettingsScreen}
                                        options={{ title: 'Ayarlar' }}
                                />

                                <Stack.Screen
                                        name="Mock"
                                        component={MockScreen}
                                        options={{ title: 'Mock Veri Üret' }}
                                />

                        </Stack.Navigator>
                </NavigationContainer>
        );
}