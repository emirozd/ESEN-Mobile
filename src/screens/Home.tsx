import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Platform, Animated } from 'react-native';
import { WebView } from 'react-native-webview';
import { esenApi } from '../services/api';
import { UserInfoDto } from '../types';
import Layout from '../components/Layout';

export default function HomeScreen({ route, navigation }: any) {
    const userInfo: UserInfoDto | undefined = route.params?.userInfo;
    const [notifications, setNotifications] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Yanıp sönme animasyonu için referans değeri
    const pulseAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (userInfo && userInfo.id) {
            fetchNotifications();
        } else {
            setIsLoading(false);
        }
    }, [userInfo]);

    const fetchNotifications = async () => {
        try {
            const responseData = await esenApi.getNotifications(userInfo!.id);
            const fetchedNotifications = responseData.notifications || [];
            setNotifications(fetchedNotifications);

            // EĞER BİLDİRİM (SALGIN) VARSA ANİMASYONU BAŞLAT
            if (fetchedNotifications.length > 0) {
                Animated.loop(
                    Animated.sequence([
                        Animated.timing(pulseAnim, {
                            toValue: 0.4, // Kırmızılığın yoğunluğu (0.4 = %40 saydam)
                            duration: 800, // 0.8 saniyede kızarır
                            useNativeDriver: false,
                        }),
                        Animated.timing(pulseAnim, {
                            toValue: 0, // Geri normale döner
                            duration: 800,
                            useNativeDriver: false,
                        })
                    ])
                ).start();
            } else {
                pulseAnim.setValue(0); // Bildirim yoksa animasyonu durdur
            }

        } catch (error) {
            console.error("Bildirimler çekilirken hata:", error);
        } finally {
            setIsLoading(false);
        }
    };

    if (!userInfo) {
        return (
            <Layout style={styles.centerContainer}>
                <Text style={styles.errorText}>Lütfen önce giriş yapın.</Text>
                <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Login')}>
                    <Text style={styles.buttonText}>Giriş Sayfasına Dön</Text>
                </TouchableOpacity>
            </Layout>
        );
    }

    // Kullanıcının adresini Google Maps'in anlayacağı formata çeviriyoruz
    const fullAddress = `${userInfo.neighborhood} Mahallesi, ${userInfo.town}, ${userInfo.city}`;
    const mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(fullAddress)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

    return (
        <Layout isScrollable={true}>
            {/* Modern Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Merhaba, {userInfo.name}</Text>
                    <Text style={styles.dateText}>{new Date().toLocaleDateString('tr-TR', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
                </View>
                <TouchableOpacity style={styles.settingsIcon} onPress={() => navigation.navigate('Settings', { userInfo })}>
                    <Text style={styles.iconText}>⚙️</Text>
                </TouchableOpacity>
            </View>

            {/* Bölge & HARİTA Kartı */}
            <View style={styles.mapCard}>
                <View style={styles.mapHeader}>
                    <Text style={styles.mapTitle}>{userInfo.neighborhood} Mah.</Text>
                    <Text style={styles.mapSubtitle}>{userInfo.city} / {userInfo.town}</Text>
                </View>

                <View style={styles.mapContainer}>
                    {/* Platform Web ise iframe, Mobil ise WebView kullanıyoruz */}
                    {Platform.OS === 'web' ? (
                        React.createElement('iframe', {
                            src: mapUrl,
                            style: { width: '100%', height: '100%', border: 0 }
                        })
                    ) : (
                        <WebView source={{ uri: mapUrl }} style={{ flex: 1 }} />
                    )}

                    {/* KIRMIZI YANIP SÖNEN ALARM KATMANI */}
                    <Animated.View
                        pointerEvents="none" // Haritaya tıklamayı engellememesi için
                        style={[
                            StyleSheet.absoluteFillObject,
                            {
                                backgroundColor: 'red',
                                opacity: pulseAnim,
                            }
                        ]}
                    />
                </View>
            </View>

            {/* Bildirimler Alanı */}
            <Text style={styles.sectionTitle}>Bölgesel Durum</Text>

            {isLoading ? (
                <ActivityIndicator size="large" color="#3498DB" style={{ marginTop: 20 }} />
            ) : notifications.length > 0 ? (
                notifications.map((notif, index) => (
                    <View key={notif.id || index} style={[styles.alertCard, styles.cardDanger]}>
                        <View style={styles.alertContent}>
                            <View style={styles.alertTextContainer}>
                                <Text style={styles.alertTitle}>⚠️ {notif.title}</Text>
                                <Text style={styles.alertMessage}>{notif.message}</Text>
                            </View>
                            <Text style={styles.alertDate}>
                                {notif.createdAt ? notif.createdAt.split('T')[0] : ''}
                            </Text>
                        </View>
                    </View>
                ))
            ) : (
                <View style={styles.emptyNotification}>
                    <Text style={styles.emptyText}>Şu an için bölgenizde bir bildirim bulunmuyor.</Text>
                </View>
            )}

            {/* Mock Veri Butonu */}
            <TouchableOpacity style={styles.mockButton} onPress={() => navigation.navigate('Mock')}>
                <Text style={styles.mockButtonText}>Salgın Simülasyonu (Mock) 🔬</Text>
            </TouchableOpacity>
        </Layout>
    );
}

const styles = StyleSheet.create({
    centerContainer: { justifyContent: 'center', alignItems: 'center' },
    errorText: { fontSize: 18, color: '#34495E', marginBottom: 20 },

    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30, paddingTop: 10 },
    greeting: { fontSize: 24, fontWeight: 'bold', color: '#1A2530' },
    dateText: { fontSize: 14, color: '#7F8C8D', marginTop: 4 },
    settingsIcon: { backgroundColor: '#FFFFFF', padding: 12, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
    iconText: { fontSize: 20 },

    mapCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginBottom: 30, shadowColor: '#3498DB', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 15, elevation: 8 },
    mapHeader: { marginBottom: 15 },
    mapTitle: { fontSize: 22, color: '#2C3E50', fontWeight: 'bold' },
    mapSubtitle: { fontSize: 15, color: '#7F8C8D', marginTop: 2 },

    // YENİ HARİTA ALANI STİLLERİ
    mapContainer: {
        width: '100%',
        height: 200, // Harita yüksekliği
        borderRadius: 15,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E8ECEF',
        position: 'relative', // Üzerindeki kırmızı katman için gerekli
    },

    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#34495E', marginBottom: 15, marginLeft: 5 },

    alertCard: { backgroundColor: '#FFFFFF', borderRadius: 15, marginBottom: 15, padding: 18, borderLeftWidth: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
    cardDanger: { borderLeftColor: '#E74C3C' },

    alertContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    alertTextContainer: { flex: 1, paddingRight: 10 },
    alertTitle: { fontSize: 16, fontWeight: 'bold', color: '#E74C3C', marginBottom: 6 },
    alertMessage: { fontSize: 14, color: '#34495E', lineHeight: 20 },
    alertDate: { fontSize: 13, color: '#95A5A6', fontWeight: '500', marginTop: 2 },

    emptyNotification: { backgroundColor: '#FFFFFF', padding: 20, borderRadius: 15, alignItems: 'center', borderWidth: 1, borderColor: '#E8ECEF' },
    emptyText: { color: '#7F8C8D', fontSize: 15 },

    button: { backgroundColor: '#3498DB', padding: 15, borderRadius: 12, marginTop: 20 },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

    mockButton: { backgroundColor: '#2C3E50', paddingVertical: 16, borderRadius: 15, marginTop: 40, alignItems: 'center', shadowColor: '#2C3E50', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
    mockButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 0.5 }
});