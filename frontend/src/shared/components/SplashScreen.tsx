import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
    onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
    const logoScale = useRef(new Animated.Value(0)).current;
    const logoOpacity = useRef(new Animated.Value(0)).current;
    const textOpacity = useRef(new Animated.Value(0)).current;
    const subtitleOpacity = useRef(new Animated.Value(0)).current;
    const heartScale = useRef(new Animated.Value(0)).current;
    
    useEffect(() => {
        // Animation sequence
        Animated.sequence([
            // Logo appears with bounce
            Animated.parallel([
                Animated.spring(logoScale, {
                    toValue: 1,
                    tension: 50,
                    friction: 7,
                    useNativeDriver: true,
                }),
                Animated.timing(logoOpacity, {
                    toValue: 1,
                    duration: 500,
                    useNativeDriver: true,
                }),
            ]),
            // App name fades in
            Animated.timing(textOpacity, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }),
            // Subtitle fades in
            Animated.timing(subtitleOpacity, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }),
            // Heart pulse animation
            Animated.loop(
                Animated.sequence([
                    Animated.timing(heartScale, {
                        toValue: 1.2,
                        duration: 500,
                        useNativeDriver: true,
                    }),
                    Animated.timing(heartScale, {
                        toValue: 1,
                        duration: 500,
                        useNativeDriver: true,
                    }),
                ]),
                { iterations: 2 }
            ),
        ]).start(() => {
            // After animation, wait a bit then finish
            setTimeout(onFinish, 500);
        });
    }, []);

    return (
        <LinearGradient
            colors={['#00897B', '#00695C', '#004D40']}
            style={styles.container}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        >
            <StatusBar barStyle="light-content" />
            
            {/* Background pattern */}
            <View style={styles.pattern}>
                {[...Array(20)].map((_, i) => (
                    <View key={i} style={[styles.patternDot, { 
                        left: Math.random() * width, 
                        top: Math.random() * height,
                        opacity: Math.random() * 0.3 + 0.1,
                    }]} />
                ))}
            </View>

            {/* Logo */}
            <Animated.View style={[
                styles.logoContainer,
                {
                    transform: [{ scale: logoScale }],
                    opacity: logoOpacity,
                }
            ]}>
                <View style={styles.logoCircle}>
                    <Animated.View style={{ transform: [{ scale: heartScale }] }}>
                        <MaterialCommunityIcons name="heart-multiple" size={60} color="#fff" />
                    </Animated.View>
                </View>
            </Animated.View>

            {/* App Name */}
            <Animated.Text style={[styles.appName, { opacity: textOpacity }]}>
                حلال فويس
            </Animated.Text>
            <Animated.Text style={[styles.appNameEn, { opacity: textOpacity }]}>
                HalalVoice
            </Animated.Text>

            {/* Subtitle */}
            <Animated.Text style={[styles.subtitle, { opacity: subtitleOpacity }]}>
                ابحث عن شريك حياتك
            </Animated.Text>

            {/* Bottom Islamic pattern */}
            <View style={styles.bottomDecoration}>
                <View style={styles.decorationLine} />
                <MaterialCommunityIcons name="star-four-points" size={20} color="rgba(255,255,255,0.5)" />
                <View style={styles.decorationLine} />
            </View>

            {/* Version */}
            <Text style={styles.version}>الإصدار 1.0.0</Text>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pattern: {
        ...StyleSheet.absoluteFillObject,
    },
    patternDot: {
        position: 'absolute',
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#fff',
    },
    logoContainer: {
        marginBottom: 30,
    },
    logoCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    appName: {
        fontSize: 42,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 2, height: 2 },
        textShadowRadius: 4,
    },
    appNameEn: {
        fontSize: 24,
        fontWeight: '600',
        color: 'rgba(255,255,255,0.9)',
        marginBottom: 20,
    },
    subtitle: {
        fontSize: 18,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 10,
    },
    bottomDecoration: {
        position: 'absolute',
        bottom: 80,
        flexDirection: 'row',
        alignItems: 'center',
    },
    decorationLine: {
        width: 40,
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.3)',
        marginHorizontal: 10,
    },
    version: {
        position: 'absolute',
        bottom: 40,
        color: 'rgba(255,255,255,0.5)',
        fontSize: 12,
    },
});

export default SplashScreen;
