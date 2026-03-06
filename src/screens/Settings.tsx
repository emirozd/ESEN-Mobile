import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Switch, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserInfoDto } from '../types';
import Layout from '../components/Layout';

export default function SettingsScreen({ route, navigation }: any) {
    const userInfo: UserInfoDto | undefined = route.params?.userInfo;
    const [fullName, setFullName] = useState(userInfo ? `${userInfo.name} ${userInfo.surname}` : '');
    const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);

    const toggleSwitch = () => setIsNotificationsEnabled(previousState => !previousState);

    const handleLogout = async () => {
        try {
            await AsyncStorage.removeItem('@user_info');
            // Çıkış yapınca geçmişi tamamen silip Login'e dönüyoruz
            navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        } catch (error) {
            console.error("Çıkış yapılırken hata:", error);
        }
    };

    return (
        <Layout isScrollable={true} style={styles.layoutFix}>
            <Text style={styles.headerTitle}>Hesap Ayarları</Text>

            {/* Profil Bilgisi */}
            <View style={styles.section}>
                <Text style={styles.sectionLabel}>Profil Bilgileri</Text>
                <TextInput
                    style={styles.inputReadOnly}
                    value={fullName}
                    editable={false}
                />
                <TextInput
                    style={styles.inputReadOnly}
                    value={userInfo?.email}
                    editable={false}
                />
            </View>

            {/* Takip Edilen Bölge */}
            <View style={styles.section}>
                <Text style={styles.sectionLabel}>Takip Edilen Bölge</Text>
                <View style={styles.infoCard}>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoKey}>İl:</Text>
                        <Text style={styles.infoValue}>{userInfo?.city || '-'}</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.infoRow}>
                        <Text style={styles.infoKey}>İlçe:</Text>
                        <Text style={styles.infoValue}>{userInfo?.town || '-'}</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.infoRow}>
                        <Text style={styles.infoKey}>Mahalle:</Text>
                        <Text style={styles.infoValue}>{userInfo?.neighborhood || '-'}</Text>
                    </View>
                </View>
            </View>

            {/* Bildirim Ayarları */}
            <View style={styles.section}>
                <Text style={styles.sectionLabel}>Tercihler</Text>
                <View style={styles.switchCard}>
                    <Text style={styles.switchLabel}>Anlık Bildirimler</Text>
                    <Switch
                        trackColor={{ false: "#E8ECEF", true: "#3498DB" }}
                        thumbColor={isNotificationsEnabled ? "#FFFFFF" : "#F4F7F6"}
                        onValueChange={toggleSwitch}
                        value={isNotificationsEnabled}
                    />
                </View>
            </View>

            {/* Çıkış Butonu */}
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutButtonText}>Güvenli Çıkış Yap</Text>
            </TouchableOpacity>
        </Layout>
    );
}

const styles = StyleSheet.create({
    layoutFix: { paddingBottom: 40 },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#1A2530', marginBottom: 25, marginTop: 10 },

    section: { marginBottom: 25 },
    sectionLabel: { fontSize: 15, fontWeight: 'bold', color: '#7F8C8D', marginBottom: 10, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 0.5 },

    inputReadOnly: {
        backgroundColor: '#E8ECEF', // Okunamaz olduğunu belli etmek için gri ton
        height: 55,
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#34495E',
        marginBottom: 10,
        fontWeight: '500'
    },

    infoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#E8ECEF',
    },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
    infoKey: { fontSize: 16, color: '#7F8C8D', fontWeight: '500' },
    infoValue: { fontSize: 16, color: '#2C3E50', fontWeight: 'bold' },
    divider: { height: 1, backgroundColor: '#F0F3F4' },

    switchCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 18,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#E8ECEF',
    },
    switchLabel: { fontSize: 16, color: '#2C3E50', fontWeight: '600' },

    logoutButton: {
        backgroundColor: '#E74C3C',
        height: 55,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
        shadowColor: '#E74C3C',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    logoutButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 }
});