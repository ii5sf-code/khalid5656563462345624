import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Dimensions, TouchableOpacity, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { theme } from '../../../shared/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const SLIDES = [
    {
        id: 1,
        title: "Find your perfect match",
        description: "HalalVoice helps you find a partner who shares your values and beliefs.",
        icon: "heart"
    },
    {
        id: 2,
        title: "Respectful & Halal",
        description: "A safe environment for serious relationships and marriage.",
        icon: "shield-checkmark"
    },
    {
        id: 3,
        title: "Voice Match",
        description: "Connect on a deeper level through voice intros before you match.",
        icon: "mic"
    }
];

export const OnboardingScreen = () => {
    const [currentSlide, setCurrentSlide] = useState(0);

    const handleNext = () => {
        if (currentSlide < SLIDES.length - 1) {
            setCurrentSlide(currentSlide + 1);
        } else {
            // End of onboarding
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                
                {/* Header Logo */}
                <View style={styles.logoContainer}>
                    <Image source={require('../../../../assets/images/logo-gold.png')} style={styles.logo} resizeMode="contain" />
                </View>

                {/* Carousel Placeholder */}
                <View style={styles.carouselContainer}>
                    <View style={styles.iconContainer}>
                        <Ionicons name={SLIDES[currentSlide].icon as any} size={80} color={theme.colors.primary} />
                    </View>
                    <Text style={styles.title}>{SLIDES[currentSlide].title}</Text>
                    <Text style={styles.description}>{SLIDES[currentSlide].description}</Text>
                    
                    <View style={styles.pagination}>
                        {SLIDES.map((_, index) => (
                            <View 
                                key={index} 
                                style={[
                                    styles.paginationDot, 
                                    index === currentSlide ? styles.paginationDotActive : null
                                ]} 
                            />
                        ))}
                    </View>
                </View>

                {/* Auth Buttons */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity style={[styles.socialButton, styles.googleButton]} onPress={() => {}}>
                        <Ionicons name="logo-google" size={24} color="#000" />
                        <Text style={styles.socialButtonText}>Continue with Google</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.socialButton, styles.appleButton]} onPress={() => {}}>
                         <Ionicons name="logo-apple" size={24} color="#fff" />
                        <Text style={[styles.socialButtonText, { color: '#fff' }]}>Continue with Apple</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.emailButton} onPress={() => router.push('/auth/register')}>
                         <LinearGradient 
                            colors={[theme.colors.primary, theme.colors.primaryDark]}
                            style={styles.gradientButton}
                         >
                            <Text style={styles.emailButtonText}>Continue with Email</Text>
                         </LinearGradient>
                    </TouchableOpacity>

                    <View style={styles.loginRow}>
                        <Text style={styles.loginText}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => router.push('/auth/login')}>
                            <Text style={styles.loginLink}>Log in</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    content: {
        flex: 1,
        justifyContent: 'space-between',
        padding: theme.spacing.l,
    },
    logoContainer: {
        alignItems: 'center',
        marginTop: 20,
    },
    logo: {
        width: 150,
        height: 60,
    },
    carouselContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconContainer: {
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: theme.colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: theme.colors.primary,
        textAlign: 'center',
        marginBottom: theme.spacing.m,
    },
    description: {
        fontSize: 16,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        paddingHorizontal: theme.spacing.m,
        lineHeight: 24,
    },
    pagination: {
        flexDirection: 'row',
        marginTop: theme.spacing.xl,
    },
    paginationDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: theme.colors.border,
        marginHorizontal: 4,
    },
    paginationDotActive: {
        backgroundColor: theme.colors.primary,
        width: 24,
    },
    buttonContainer: {
        gap: theme.spacing.m,
    },
    socialButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.spacing.m,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: theme.colors.border,
        gap: 12,
    },
    googleButton: {
        backgroundColor: theme.colors.white,
    },
    appleButton: {
        backgroundColor: '#000',
        borderColor: '#000',
    },
    socialButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    },
    emailButton: {
        borderRadius: 30,
        overflow: 'hidden',
    },
    gradientButton: {
        padding: theme.spacing.m,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emailButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    loginRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: theme.spacing.s,
    },
    loginText: {
        color: theme.colors.textSecondary,
    },
    loginLink: {
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
});
