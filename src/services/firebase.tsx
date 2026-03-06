import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Uygulama açıkken bildirim gelirse nasıl davranacağını belirliyoruz
// Uygulama açıkken bildirim gelirse nasıl davranacağını belirliyoruz
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        // Yeni Expo sürümlerinin istediği iki yeni zorunlu alan:
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

export const getDeviceToken = async () => {
    let token = '';

    // 1. Cihaz fiziksel bir telefon mu? (Emülatörlerde bildirim token'ı alınamaz)
    if (Device.isDevice) {
        // 2. Mevcut izinleri kontrol et
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        // 3. İzin yoksa kullanıcıdan iste (Ekranda "ESEN size bildirim göndermek istiyor" çıkar)
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        // 4. İzin verilmediyse işlemi iptal et
        if (finalStatus !== 'granted') {
            console.log('Bildirim izni alınamadı!');
            return '';
        }

        try {
            // 5. Cihazın benzersiz Token'ını alıyoruz
            // Expo'nun kendi push token servisini kullanıyoruz. (Eğer backend direkt Firebase kullanıyorsa getDevicePushTokenAsync() de kullanılabilir)
            const tokenData = await Notifications.getExpoPushTokenAsync();
            token = tokenData.data;
            console.log("Cihaz Token'ı başarıyla alındı:", token);
        } catch (error) {
            console.error("Token alınırken hata:", error);
        }
    } else {
        console.log('Bildirimler için fiziksel bir cihaz (telefon) kullanmalısınız.');
    }

    // Android cihazlar için bildirim kanalı ayarı (Android 8.0 ve üzeri için zorunludur)
    if (Platform.OS === 'android') {
        Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
        });
    }

    return token;
};