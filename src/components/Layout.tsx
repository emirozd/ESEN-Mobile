// src/components/Layout.tsx
import React from 'react';
import { SafeAreaView, KeyboardAvoidingView, Platform, StyleSheet, View, ScrollView } from 'react-native';

type LayoutProps = {
    children: React.ReactNode;
    isScrollable?: boolean;
    style?: object;
};

export default function Layout({ children, isScrollable = false, style }: LayoutProps) {
    // İçeriğin kaydırılabilir olup olmamasına göre sarmalayıcıyı seçiyoruz
    const ContentWrapper = isScrollable ? ScrollView : View;

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.keyboardAware}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ContentWrapper
                    contentContainerStyle={isScrollable ? [styles.scrollContainer, style] : undefined}
                    style={!isScrollable ? [styles.container, style] : undefined}
                    showsVerticalScrollIndicator={false}
                >
                    {children}
                </ContentWrapper>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F4F7F6', // Modern, çok açık gri/mavi arkaplan
    },
    keyboardAware: {
        flex: 1,
    },
    container: {
        flex: 1,
        padding: 24,
    },
    scrollContainer: {
        flexGrow: 1,
        padding: 24,
    }
});