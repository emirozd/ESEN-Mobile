import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { esenApi } from '../services/api';
import { UserRegistrationDto } from '../types';
import { getDeviceToken } from '../services/firebase';
import Layout from '../components/Layout'; // Ortak tasarımımız

export default function RegisterScreen({ navigation }: any) {
    const [name, setName] = useState('');
    const [surname, setSurname] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [city, setCity] = useState('');
    const [town, setTown] = useState('');
    const [neighborhood, setNeighborhood] = useState('');

    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async () => {
        if (!name || !surname || !email || !password || !city || !town || !neighborhood) {
            Alert.alert('Eksik Bilgi', 'Lütfen tüm alanları doldurun.');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Hata', 'Şifreler birbiriyle uyuşmuyor.');
            return;
        }

        setIsLoading(true);

        try {
            let pushToken = await getDeviceToken();
            if (!pushToken) {
                pushToken = "token-alinamadi-" + Math.floor(Math.random() * 10000);
            }

            const userData: UserRegistrationDto = {
                name: name.trim(),
                surname: surname.trim(),
                email: email.trim().toLowerCase(),
                password: password,
                city: city.trim(),
                town: town.trim(),
                neighborhood: neighborhood.trim(),
                device_token: pushToken
            };

            await esenApi.register(userData);
            Alert.alert('Başarılı!', 'Kayıt işlemi başarıyla tamamlandı.');
            navigation.navigate('Login');

        } catch (error: any) {
            console.error("Kayıt hatası:", error);
            if (error.response && error.response.data) {
                const errorMessage = typeof error.response.data === 'string'
                    ? error.response.data : JSON.stringify(error.response.data, null, 2);
                Alert.alert('Kayıt Reddedildi', errorMessage);
            } else {
                Alert.alert('Bağlantı Hatası', 'Sunucuya ulaşılamadı.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        // Ekranın kaydırılabilir olması için isScrollable veriyoruz
        <Layout isScrollable={true} style={styles.layoutFix}>
            <View style={styles.headerContainer}>
                <Text style={styles.title}>Yeni Hesap Oluştur</Text>
                <Text style={styles.subTitle}>Salgınlardan haberdar olmak için katılın</Text>
            </View>

            <View style={styles.formSection}>
                <Text style={styles.sectionTitle}>Kişisel Bilgiler</Text>
                <View style={styles.row}>
                    <TextInput style={[styles.input, styles.halfInput, { marginRight: 10 }]} placeholder="Ad" placeholderTextColor="#A0AAB5" value={name} onChangeText={setName} />
                    <TextInput style={[styles.input, styles.halfInput]} placeholder="Soyad" placeholderTextColor="#A0AAB5" value={surname} onChangeText={setSurname} />
                </View>
                <TextInput style={styles.input} placeholder="E-posta" placeholderTextColor="#A0AAB5" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />

                <TextInput style={styles.input} placeholder="Şifre" placeholderTextColor="#A0AAB5" secureTextEntry value={password} onChangeText={setPassword} />
                <TextInput style={styles.input} placeholder="Şifre Tekrar" placeholderTextColor="#A0AAB5" secureTextEntry value={confirmPassword} onChangeText={setConfirmPassword} />
            </View>

            <View style={styles.formSection}>
                <Text style={styles.sectionTitle}>Bölge Bilgileri</Text>
                <View style={styles.regionBox}>
                    <TextInput style={styles.regionInput} placeholder="İl (Örn: Bursa)" placeholderTextColor="#A0AAB5" value={city} onChangeText={setCity} />
                    <View style={styles.divider} />
                    <TextInput style={styles.regionInput} placeholder="İlçe (Örn: Nilüfer)" placeholderTextColor="#A0AAB5" value={town} onChangeText={setTown} />
                    <View style={styles.divider} />
                    <TextInput style={styles.regionInput} placeholder="Mahalle (Örn: Kızılcıklı)" placeholderTextColor="#A0AAB5" value={neighborhood} onChangeText={setNeighborhood} />
                </View>
            </View>

            <TouchableOpacity
                style={[styles.button, isLoading && styles.buttonDisabled]}
                onPress={handleRegister}
                disabled={isLoading}
            >
                {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Kayıt Ol</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={styles.backToLogin} onPress={() => navigation.navigate('Login')}>
                <Text style={styles.backToLoginText}>Zaten hesabınız var mı? Giriş Yapın</Text>
            </TouchableOpacity>
        </Layout>
    );
}

const styles = StyleSheet.create({
    layoutFix: { paddingBottom: 40 },
    headerContainer: { marginBottom: 30, marginTop: 10 },
    title: { fontSize: 28, fontWeight: 'bold', color: '#1A2530', marginBottom: 5 },
    subTitle: { fontSize: 15, color: '#7F8C8D' },

    formSection: { marginBottom: 25 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#34495E', marginBottom: 12, marginLeft: 5 },

    row: { flexDirection: 'row' },
    halfInput: { flex: 1 },
    input: {
        backgroundColor: '#FFFFFF',
        height: 55,
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#2C3E50',
        borderWidth: 1,
        borderColor: '#E8ECEF',
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },

    regionBox: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E8ECEF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    regionInput: { height: 55, paddingHorizontal: 16, fontSize: 16, color: '#2C3E50' },
    divider: { height: 1, backgroundColor: '#E8ECEF', marginHorizontal: 10 },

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
    buttonDisabled: { backgroundColor: '#95A5A6', shadowOpacity: 0, elevation: 0 },
    buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },

    backToLogin: { marginTop: 25, alignItems: 'center' },
    backToLoginText: { color: '#7F8C8D', fontSize: 15, fontWeight: '500' }
});