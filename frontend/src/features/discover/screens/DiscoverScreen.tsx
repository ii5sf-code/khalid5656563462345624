import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, Dimensions, TouchableOpacity, ActivityIndicator, Modal, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDiscoverStore } from '../store/discoverStore';
import { theme } from '../../../shared/theme/theme';
import { Ionicons, FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import { GestureHandlerRootView, PanGestureHandler } from 'react-native-gesture-handler';
import Animated, { useAnimatedGestureHandler, useAnimatedStyle, useSharedValue, withSpring, runOnJS, interpolate, Extrapolate, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { FilterModal } from '../components/FilterModal';
import { Preferences } from '../../../shared/types/user';

const { width, height } = Dimensions.get('window');

const Card = ({ user, onSwipe }: { user: any, onSwipe: (dir: 'left' | 'right') => void }) => {
    const x = useSharedValue(0);
    const rotation = useSharedValue(0);

    const gestureHandler = useAnimatedGestureHandler({
        onStart: () => {},
        onActive: (event) => {
            x.value = event.translationX;
            rotation.value = event.translationX / 20;
        },
        onEnd: (event) => {
            if (event.translationX > 120) {
                x.value = withSpring(500);
                runOnJS(onSwipe)('right');
            } else if (event.translationX < -120) {
                x.value = withSpring(-500);
                runOnJS(onSwipe)('left');
            } else {
                x.value = withSpring(0);
                rotation.value = withSpring(0);
            }
        },
    });

    const animatedStyle = useAnimatedStyle(() => {
        const rotate = `${rotation.value}deg`;
        return {
            transform: [{ translateX: x.value }, { rotate }],
        };
    });

    const likeOpacityStyle = useAnimatedStyle(() => ({
        opacity: interpolate(x.value, [0, 100], [0, 1], Extrapolate.CLAMP),
    }));

    const nopeOpacityStyle = useAnimatedStyle(() => ({
        opacity: interpolate(x.value, [-100, 0], [1, 0], Extrapolate.CLAMP),
    }));

    return (
        <PanGestureHandler onGestureEvent={gestureHandler}>
            <Animated.View style={[styles.card, animatedStyle]}>
                <View style={styles.cardInner}>
                    {user.avatar || user.photos?.[0] ? (
                        <Image source={{ uri: user.avatar || user.photos[0] }} style={styles.image} />
                    ) : (
                        <View style={[styles.image, styles.placeholder]}>
                             <Text style={{fontSize: 80}}>👤</Text>
                        </View>
                    )}
                    
                    <Animated.View style={[styles.overlay, styles.likeOverlay, likeOpacityStyle]}>
                        <Text style={styles.likeText}>LIKE</Text>
                    </Animated.View>
                    <Animated.View style={[styles.overlay, styles.nopeOverlay, nopeOpacityStyle]}>
                        <Text style={styles.nopeText}>NOPE</Text>
                    </Animated.View>

                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.8)']}
                        style={styles.gradient}
                    >
                        <View style={styles.infoContainer}>
                            <View style={styles.headerRow}>
                                <Text style={styles.name}>{user.name}</Text>
                                <Text style={styles.age}>{user.age}</Text>
                                <Ionicons name="checkmark-circle" size={20} color="#2196F3" style={{ marginLeft: 6 }} />
                            </View>
                            
                            <View style={styles.locationRow}>
                                <Ionicons name="location-sharp" size={14} color="#fff" />
                                <Text style={styles.location}>{user.city}, {user.country}</Text>
                            </View>

                            <View style={styles.tagsRow}>
                                <View style={styles.tag}>
                                    <FontAwesome5 name="moon" size={10} color="#fff" />
                                    <Text style={styles.tagText}>{user.religion}</Text>
                                </View>
                                <View style={styles.tag}>
                                    <Text style={styles.tagText}>{user.sect}</Text>
                                </View>
                            </View>
                        </View>
                    </LinearGradient>
                </View>
            </Animated.View>
        </PanGestureHandler>
    );
};

export const DiscoverScreen = () => {
    const { recommendations, fetchRecommendations, loading, swipe, match, clearMatch } = useDiscoverStore();
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState<Preferences>({
        age_min: 18,
        age_max: 50,
        preferred_religions: [],
        preferred_sects: [],
        preferred_countries: []
    });

    useEffect(() => {
        fetchRecommendations(filters);
    }, []);

    const handleApplyFilters = (newFilters: Preferences) => {
        setFilters(newFilters);
        fetchRecommendations(newFilters);
    };

    const handleSwipe = (direction: 'left' | 'right') => {
        if (recommendations.length > 0) {
            swipe(recommendations[0].id, direction === 'right' ? 'like' : 'pass');
        }
    };

    const topCard = recommendations[0];
    const nextCard = recommendations.length > 1 ? recommendations[1] : null;

    return (
        <GestureHandlerRootView style={styles.container}>
            <SafeAreaView style={{flex: 1}} edges={['top', 'left', 'right']}> 
                {/* We handle bottom edge manually via footer padding to avoid double padding if tabs are present */}
                
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.logoRow}>
                        <Text style={styles.headerTitle}>Halal</Text>
                        <Text style={[styles.headerTitle, {color: theme.colors.primary}]}>Voice</Text>
                    </View>
                    <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilters(true)}>
                        <Ionicons name="options-outline" size={24} color={theme.colors.text} />
                    </TouchableOpacity>
                </View>

                {/* Main Content Area */}
                <View style={styles.contentArea}>
                    {loading && recommendations.length === 0 ? (
                        <View style={styles.centerContainer}>
                            <ActivityIndicator size="large" color={theme.colors.primary} />
                            <Text style={styles.loadingText}>Finding people nearby...</Text>
                        </View>
                    ) : recommendations.length === 0 ? (
                        <View style={styles.centerContainer}>
                            <View style={styles.emptyIconCircle}>
                                <Ionicons name="people" size={50} color={theme.colors.textLight} />
                            </View>
                            <Text style={styles.emptyTitle}>No more profiles</Text>
                            <Text style={styles.emptySubtitle}>Check back later or adjust your filters.</Text>
                            <TouchableOpacity onPress={() => fetchRecommendations(filters)} style={styles.refreshButton}>
                                <Text style={styles.refreshButtonText}>Refresh</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.deckContainer}>
                            {nextCard && (
                                <View style={[styles.card, styles.nextCard]}>
                                    <View style={styles.cardInner}>
                                        {nextCard.avatar ? (
                                            <Image source={{ uri: nextCard.avatar }} style={styles.image} />
                                        ) : (
                                            <View style={[styles.image, styles.placeholder]}>
                                                <Text style={{fontSize: 80}}>👤</Text>
                                            </View>
                                        )}
                                        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.5)']} style={styles.gradient} />
                                    </View>
                                </View>
                            )}
                            
                            {topCard && (
                                <Card 
                                    key={topCard.id} 
                                    user={topCard} 
                                    onSwipe={handleSwipe} 
                                />
                            )}
                        </View>
                    )}
                </View>

                {/* Controls Footer */}
                <View style={styles.footer}>
                    <View style={styles.controls}>
                        <TouchableOpacity style={[styles.controlButton, styles.passButton]} onPress={() => handleSwipe('left')}>
                            <Ionicons name="close" size={32} color="#FF4D4D" />
                        </TouchableOpacity>
                        
                        <TouchableOpacity style={[styles.controlButton, styles.superButton]}>
                            <Ionicons name="star" size={22} color="#fff" />
                        </TouchableOpacity>
                        
                        <TouchableOpacity style={[styles.controlButton, styles.likeButton]} onPress={() => handleSwipe('right')}>
                            <Ionicons name="heart" size={32} color="#00C853" />
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>

            {/* Filter Modal */}
            <FilterModal 
                visible={showFilters} 
                onClose={() => setShowFilters(false)} 
                filters={filters}
                onApply={handleApplyFilters}
            />

            {/* Match Modal */}
            <Modal visible={!!match} transparent animationType="fade">
                <View style={styles.matchModal}>
                    <View style={styles.matchContent}>
                        <View style={styles.matchHeader}>
                            <Text style={styles.matchTitle}>It's a Match!</Text>
                            <Text style={styles.matchSubtitle}>You and {match?.name} like each other</Text>
                        </View>
                        
                        <View style={styles.matchAvatars}>
                            <View style={[styles.matchAvatar, { transform: [{ rotate: '-10deg' }, { translateX: 20 }] }]}>
                                <Text style={{fontSize: 40}}>👤</Text>
                            </View>
                            <View style={[styles.matchAvatar, { transform: [{ rotate: '10deg' }, { translateX: -20 }], zIndex: -1 }]}>
                                <Text style={{fontSize: 40}}>{match?.name?.[0]}</Text>
                            </View>
                        </View>

                        <View style={styles.matchActions}>
                            <TouchableOpacity style={styles.messageButton} onPress={clearMatch}>
                                <Ionicons name="chatbubble-ellipses" size={20} color="#fff" style={{marginRight: 8}} />
                                <Text style={styles.messageButtonText}>Start Chatting</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity style={styles.keepSwipingButton} onPress={clearMatch}>
                                <Text style={styles.keepSwipingText}>Keep Swiping</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </GestureHandlerRootView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 10,
        backgroundColor: '#F5F7FA',
        zIndex: 10, // Ensure header is above card
    },
    logoRow: {
        flexDirection: 'row',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: theme.colors.text,
        letterSpacing: -0.5,
    },
    filterButton: {
        padding: 8,
        backgroundColor: '#fff',
        borderRadius: 12,
        ...theme.shadows.soft,
    },
    contentArea: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10, // Add spacing before footer
    },
    footer: {
        paddingBottom: 20, // Keep padding for buttons
        paddingTop: 10,
        zIndex: 20, // Ensure footer is above everything
    },
    deckContainer: {
        width: width,
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    card: {
        width: width * 0.92,
        height: '100%', 
        borderRadius: 24,
        ...theme.shadows.medium,
        position: 'absolute',
    },
    cardInner: {
        flex: 1,
        borderRadius: 24,
        overflow: 'hidden',
        backgroundColor: '#fff',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    placeholder: {
        backgroundColor: '#E0E0E0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    gradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 250,
        justifyContent: 'flex-end',
        padding: 20,
    },
    infoContainer: {
        marginBottom: 10,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    name: {
        fontSize: 32,
        fontWeight: '800',
        color: '#fff',
        marginRight: 8,
    },
    age: {
        fontSize: 26,
        fontWeight: '400',
        color: '#fff',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
        opacity: 0.9,
    },
    location: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '500',
        marginLeft: 4,
    },
    tagsRow: {
        flexDirection: 'row',
        marginTop: 12,
        gap: 8,
    },
    tag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
        gap: 6,
    },
    tagText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    emptyIconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        ...theme.shadows.soft,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: theme.colors.textSecondary,
        fontWeight: '500',
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 16,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginBottom: 24,
    },
    refreshButton: {
        paddingHorizontal: 32,
        paddingVertical: 14,
        backgroundColor: theme.colors.primary,
        borderRadius: 30,
        ...theme.shadows.soft,
    },
    refreshButtonText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 16,
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 25,
    },
    controlButton: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        ...theme.shadows.medium,
    },
    passButton: {
        borderWidth: 1,
        borderColor: '#FFEAEA',
    },
    likeButton: {
        borderWidth: 1,
        borderColor: '#E8F5E9',
    },
    superButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#2196F3',
        marginTop: 10,
        elevation: 6,
    },
    overlay: {
        position: 'absolute',
        top: 50,
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderWidth: 4,
        borderRadius: 12,
        zIndex: 10,
    },
    likeOverlay: {
        left: 40,
        borderColor: '#00C853',
        transform: [{ rotate: '-15deg' }],
    },
    nopeOverlay: {
        right: 40,
        borderColor: '#FF4D4D',
        transform: [{ rotate: '15deg' }],
    },
    likeText: {
        fontSize: 32,
        fontWeight: '900',
        color: '#00C853',
        letterSpacing: 2,
    },
    nopeText: {
        fontSize: 32,
        fontWeight: '900',
        color: '#FF4D4D',
        letterSpacing: 2,
    },
    nextCard: {
        transform: [{ scale: 0.96 }, { translateY: 12 }],
        zIndex: -1,
        opacity: 0.8,
    },
    matchModal: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.85)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    matchContent: {
        width: '100%',
        alignItems: 'center',
        padding: 30,
    },
    matchHeader: {
        alignItems: 'center',
        marginBottom: 40,
    },
    matchTitle: {
        fontSize: 42,
        fontWeight: '900',
        color: '#FFFFFF',
        fontStyle: 'italic',
        textShadowColor: theme.colors.primary,
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 10,
    },
    matchSubtitle: {
        color: '#FFF',
        fontSize: 16,
        marginTop: 8,
        fontWeight: '500',
    },
    matchAvatars: {
        flexDirection: 'row',
        height: 150,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 60,
    },
    matchAvatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: '#fff',
        overflow: 'hidden',
    },
    matchActions: {
        width: '100%',
        gap: 16,
    },
    messageButton: {
        flexDirection: 'row',
        backgroundColor: theme.colors.primary,
        width: '100%',
        paddingVertical: 18,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        ...theme.shadows.medium,
    },
    messageButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 18,
    },
    keepSwipingButton: {
        paddingVertical: 12,
        alignItems: 'center',
    },
    keepSwipingText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
