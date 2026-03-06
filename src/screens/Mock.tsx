import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { esenApi } from '../services/api';
import { GenerateOutbreakRequestDto } from '../types';
import Layout from '../components/Layout'; // Yeni ortak tasarımımız

export default function MockScreen({ navigation }: any) {
    // Bölge bilgileri için state'ler
    const [regionId, setRegionId] = useState('');
    const [regions, setRegions] = useState<any[]>([]);
    const [city, setCity] = useState('');
    const [town, setTown] = useState('');
    const [neighborhood, setNeighborhood] = useState('');

    // API'den bölgeleri çekme mantığın (Korundu)
    useEffect(() => {
        const fetchRegions = async () => {
            try {
                const regionsData = await esenApi.getAllRegions();
                setRegions(regionsData);
            } catch (error) {
                console.error("Bölge verileri alınırken hata oluştu:", error);
            }
        };

        fetchRegions();
    }, []);

    // 7 günlük tablo verisini tutacak state array'i
    const [metrics, setMetrics] = useState(
        Array.from({ length: 7 }, (_, i) => ({
            day: i + 1,
            sales: '',
            temp: '',
            humidity: ''
        }))
    );

    const [isLoading, setIsLoading] = useState(false);

    // Belirli bir günün değerini güncelleyen yardımcı fonksiyon
    const updateMetric = (index: number, field: 'sales' | 'temp' | 'humidity', value: string) => {
        const newMetrics = [...metrics];
        newMetrics[index][field] = value;
        setMetrics(newMetrics);
    };

    // Verileri API'ye gönderme fonksiyonu (Senin ID eşleştirme mantığın korundu)
    const handleGenerate = async () => {
        if (!city || !town || !neighborhood) {
            Alert.alert('Eksik Bilgi', 'Lütfen İl, İlçe ve Mahalle alanlarını doldurun.');
            return;
        }

        const dto: GenerateOutbreakRequestDto = {
            city: city.trim(),
            town: town.trim(),
            neighborhood: neighborhood.trim(),
            metrics: metrics.map((m, index) => {
                const date = new Date();
                date.setDate(date.getDate() + index);

                return {
                    date: date.toISOString().split('T')[0],
                    totalSales: Number(m.sales) || 0,
                    averageTemperature: Number(m.temp) || 0,
                    averageHumidity: Number(m.humidity) || 0,
                    city: city.trim(),
                    town: town.trim(),
                    regionId: Array.isArray(regions) ? regions.find((r: any) => r.city === city.trim() && r.town === town.trim())?.id || 'b06948ff-d919-4276-8a36-b1a3d7878c0e' : 'b06948ff-d919-4276-8a36-b1a3d7878c0e'
                };
            })
        };

        setIsLoading(true);
        try {
            await esenApi.generateOutbreak(dto);

            Alert.alert('Başarılı', 'Salgın verileri başarıyla oluşturuldu ve analiz edildi!', [
                { text: 'Tamam', onPress: () => navigation.goBack() }
            ]);
        } catch (error: any) {
            console.error("Mock veri hatası:", error);
            Alert.alert('Hata', 'Veriler gönderilirken bir sorun oluştu.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Layout isScrollable={true} style={styles.layoutFix}>
            <Text style={styles.title}>Salgın Simülasyonu</Text>
            <Text style={styles.subtitle}>Sistemi test etmek için 7 günlük sanal veri üretin.</Text>

            {/* Bölge Girişleri */}
            <View style={styles.regionCard}>
                <View style={styles.row}>
                    <TextInput
                        style={[styles.input, { flex: 1, marginRight: 10 }]}
                        placeholder="İl"
                        placeholderTextColor="#A0AAB5"
                        value={city}
                        onChangeText={setCity}
                    />
                    <TextInput
                        style={[styles.input, { flex: 1 }]}
                        placeholder="İlçe"
                        placeholderTextColor="#A0AAB5"
                        value={town}
                        onChangeText={setTown}
                    />
                </View>
                <TextInput
                    style={[styles.input, { marginBottom: 0 }]}
                    placeholder="Mahalle"
                    placeholderTextColor="#A0AAB5"
                    value={neighborhood}
                    onChangeText={setNeighborhood}
                />
            </View>

            {/* Modern Tablo */}
            <View style={styles.tableContainer}>
                <View style={styles.tableHeader}>
                    <Text style={[styles.headerText, { flex: 0.5 }]}>Gün</Text>
                    <Text style={styles.headerText}>Satış</Text>
                    <Text style={styles.headerText}>Sıcaklık</Text>
                    <Text style={styles.headerText}>Nem</Text>
                </View>

                {/* 7 Günlük Tablo Satırları */}
                {metrics.map((item, index) => (
                    <View key={item.day} style={[styles.tableRow, index === 6 && { borderBottomWidth: 0 }]}>
                        <View style={styles.dayCell}>
                            <Text style={styles.dayText}>{item.day}</Text>
                        </View>
                        <TextInput
                            style={styles.cellInput}
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor="#BDC3C7"
                            value={item.sales}
                            onChangeText={(val) => updateMetric(index, 'sales', val)}
                        />
                        <TextInput
                            style={styles.cellInput}
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor="#BDC3C7"
                            value={item.temp}
                            onChangeText={(val) => updateMetric(index, 'temp', val)}
                        />
                        <TextInput
                            style={[styles.cellInput, { borderRightWidth: 0 }]}
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor="#BDC3C7"
                            value={item.humidity}
                            onChangeText={(val) => updateMetric(index, 'humidity', val)}
                        />
                    </View>
                ))}
            </View>

            {/* Gönder Butonu */}
            <TouchableOpacity
                style={[styles.generateButton, isLoading && { opacity: 0.7 }]}
                onPress={handleGenerate}
                disabled={isLoading}
            >
                {isLoading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.generateButtonText}>Verileri Gönder & Analiz Et</Text>
                )}
            </TouchableOpacity>
        </Layout>
    );
}

const styles = StyleSheet.create({
    layoutFix: { paddingBottom: 50 },
    title: { fontSize: 26, fontWeight: 'bold', color: '#1A2530', marginBottom: 5, marginTop: 10 },
    subtitle: { fontSize: 15, color: '#7F8C8D', marginBottom: 25 },

    regionCard: { backgroundColor: '#FFFFFF', padding: 15, borderRadius: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2, marginBottom: 25, borderWidth: 1, borderColor: '#E8ECEF' },
    row: { flexDirection: 'row', marginBottom: 15 },
    input: { backgroundColor: '#F9FAFB', height: 50, borderRadius: 10, paddingHorizontal: 15, fontSize: 16, color: '#2C3E50', borderWidth: 1, borderColor: '#E8ECEF' },

    tableContainer: { backgroundColor: '#FFFFFF', borderRadius: 15, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2, borderWidth: 1, borderColor: '#E8ECEF' },
    tableHeader: { flexDirection: 'row', backgroundColor: '#F0F3F4', paddingVertical: 12, borderBottomWidth: 1, borderColor: '#E8ECEF' },
    headerText: { flex: 1, color: '#34495E', textAlign: 'center', fontWeight: 'bold', fontSize: 14 },

    tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderColor: '#F0F3F4' },
    dayCell: { flex: 0.5, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB', borderRightWidth: 1, borderColor: '#F0F3F4' },
    dayText: { fontSize: 16, fontWeight: 'bold', color: '#7F8C8D' },
    cellInput: { flex: 1, height: 50, textAlign: 'center', fontSize: 16, color: '#2C3E50', borderRightWidth: 1, borderColor: '#F0F3F4' },

    generateButton: { backgroundColor: '#27AE60', height: 55, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 30, shadowColor: '#27AE60', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
    generateButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 0.5 }
});