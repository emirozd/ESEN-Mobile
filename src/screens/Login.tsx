import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { esenApi } from '../services/api';
import { UserInfoDto } from '../types';
import Layout from '../components/Layout'; // Yeni Layout'umuzu ekledik

export default function LoginScreen({ navigation }: any) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isCheckingSession, setIsCheckingSession] = useState(true);
    const [userInfo, setUserInfo] = useState<UserInfoDto | null>(null);

    useEffect(() => {
        checkSession();
    }, []);

    const checkSession = async () => {
        try {
            const storedUser = await AsyncStorage.getItem('@user_info');
            if (storedUser) {
                const parsedUser: UserInfoDto = JSON.parse(storedUser);
                setUserInfo(parsedUser);
                navigation.replace('Home', { userInfo: parsedUser });
            } else {
                setIsCheckingSession(false);
            }
        } catch (error) {
            console.error("Oturum kontrol hatası:", error);
            setIsCheckingSession(false);
        }
    };

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Eksik Bilgi', 'Lütfen e-posta ve şifrenizi girin.');
            return;
        }

        setIsLoading(true);
        try {
            const loginResponse = await esenApi.login(email.trim(), password);
            const userId = loginResponse.userId || loginResponse.id;

            if (!userId) {
                throw new Error('Kullanıcı ID alınamadı');
            }

            const responseData = await esenApi.getUserInfo(userId);
            const userData: UserInfoDto = responseData.user;

            await AsyncStorage.setItem('@user_info', JSON.stringify(userData));
            setUserInfo(userData);
            navigation.replace('Home', { userInfo: userData });

        } catch (error: any) {
            console.error("Giriş hatası:", error);
            Alert.alert('Giriş Başarısız', 'E-posta veya şifre hatalı. Lütfen tekrar deneyin.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isCheckingSession) {
        return (
            <Layout style={styles.centerLayout}>
                <ActivityIndicator size="large" color="#2C3E50" />
            </Layout>
        );
    }

    return (
        <Layout>
            <View style={styles.headerContainer}>
                <View style={styles.logoCircle}>
                    <Text style={styles.logoText}>ESEN</Text>
                </View>
                <Text style={styles.welcomeText}>Tekrar Hoş Geldiniz</Text>
                <Text style={styles.subText}>Devam etmek için giriş yapın</Text>
            </View>

            <View style={styles.formContainer}>
                <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>E-posta</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="ornek@mail.com"
                        placeholderTextColor="#A0AAB5"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={setEmail}
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Şifre</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="••••••••"
                        placeholderTextColor="#A0AAB5"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />
                </View>

                <TouchableOpacity
                    style={[styles.button, isLoading && styles.buttonDisabled]}
                    onPress={handleLogin}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#ffffff" />
                    ) : (
                        <Text style={styles.buttonText}>Giriş Yap</Text>
                    )}
                </TouchableOpacity>

                <View style={styles.registerContainer}>
                    <Text style={styles.registerText}>Hesabınız yok mu? </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                        <Text style={styles.registerLink}>Hemen Kaydolun</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Layout>
    );
}

const styles = StyleSheet.create({
    centerLayout: { justifyContent: 'center', alignItems: 'center' },

    headerContainer: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 40,
    },
    logoCircle: {
        width: 100,
        height: 100,
        backgroundColor: '#2C3E50',
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#2C3E50',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        elevation: 10,
        marginBottom: 20,
    },
    logoText: {
        fontSize: 28,
        fontWeight: '900',
        color: '#FFFFFF',
        letterSpacing: 2,
    },
    welcomeText: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#1A2530',
        marginBottom: 8,
    },
    subText: {
        fontSize: 16,
        color: '#7F8C8D',
    },

    formContainer: {
        flex: 1,
    },
    inputContainer: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#34495E',
        marginBottom: 8,
        marginLeft: 4,
    },
    input: {
        backgroundColor: '#FFFFFF',
        height: 55,
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#2C3E50',
        borderWidth: 1,
        borderColor: '#E8ECEF',
        // Hafif Gölgelendirme
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },

    button: {
        backgroundColor: '#3498DB',
        height: 55,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#3498DB',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 6,
    },
    buttonDisabled: {
        backgroundColor: '#95A5A6',
        shadowOpacity: 0,
        elevation: 0,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
    },

    registerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 30,
    },
    registerText: {
        color: '#7F8C8D',
        fontSize: 15,
    },
    registerLink: {
        color: '#3498DB',
        fontSize: 15,
        fontWeight: 'bold',
    }
});