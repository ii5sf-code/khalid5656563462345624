import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, Dimensions, TouchableOpacity, ActivityIndicator, Modal } from 'react-native';
import { useDiscoverStore } from '../store/discoverStore';
import { theme } from '../../../shared/theme/theme';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { GestureHandlerRootView, PanGestureHandler } from 'react-native-gesture-handler';
import Animated, { useAnimatedGestureHandler, useAnimatedStyle, useSharedValue, withSpring, runOnJS, interpolate, Extrapolate } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

const Card = ({ user, onSwipe }: { user: any, onSwipe: (dir: 'left' | 'right') => void }) => {
    const x = useSharedValue(0);
    const rotation = useSharedValue(0);

    const gestureHandler = useAnimatedGestureHandler({
        onStart: () => {},
        onActive: (event) => {
            x.value = event.translationX;
            rotation.value = event.translationX / 10;
        },
        onEnd: (event) => {
            if (event.translationX > 150) {
                x.value = withSpring(500);
                runOnJS(onSwipe)('right');
            } else if (event.translationX < -150) {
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

    // Overlay Opacity
    const likeOpacityStyle = useAnimatedStyle(() => ({
        opacity: interpolate(x.value, [0, 150], [0, 1], Extrapolate.CLAMP),
    }));

    const nopeOpacityStyle = useAnimatedStyle(() => ({
        opacity: interpolate(x.value, [-150, 0], [1, 0], Extrapolate.CLAMP),
    }));

    return (
        <PanGestureHandler onGestureEvent={gestureHandler}>
            <Animated.View style={[styles.card, animatedStyle]}>
                {/* Image */}
                <View style={styles.imageContainer}>
                    {user.avatar || user.photos?.[0] ? (
                        <Image source={{ uri: user.avatar || user.photos[0] }} style={styles.image} />
                    ) : (
                        <View style={[styles.image, styles.placeholder]}>
                             <Text style={{fontSize: 80}}>👤</Text>
                        </View>
                    )}
                    
                    {/* Overlays */}
                    <Animated.View style={[styles.overlay, styles.likeOverlay, likeOpacityStyle]}>
                        <Text style={styles.overlayText}>LIKE</Text>
                    </Animated.View>
                    <Animated.View style={[styles.overlay, styles.nopeOverlay, nopeOpacityStyle]}>
                        <Text style={[styles.overlayText, {color: 'red', borderColor: 'red'}]}>NOPE</Text>
                    </Animated.View>

                    {/* Info Gradient/Overlay */}
                    <View style={styles.infoContainer}>
                        <View style={styles.headerRow}>
                            <Text style={styles.name}>{user.name}, {user.age}</Text>
                            <Ionicons name="checkmark-circle" size={24} color="#2196F3" />
                        </View>
                        
                        <View style={styles.locationRow}>
                            <Ionicons name="location-sharp" size={16} color="#fff" />
                            <Text style={styles.location}>{user.city}, {user.country}</Text>
                        </View>

                        <View style={styles.tagsRow}>
                            <View style={styles.tag}>
                                <FontAwesome5 name="moon" size={12} color="#fff" />
                                <Text style={styles.tagText}>{user.religion}</Text>
                            </View>
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>{user.sect}</Text>
                            </View>
                        </View>
                    </View>
                </View>
            </Animated.View>
        </PanGestureHandler>
    );
};

export const DiscoverScreen = () => {
    const { recommendations, fetchRecommendations, loading, swipe, match, clearMatch } = useDiscoverStore();

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const handleSwipe = (direction: 'left' | 'right') => {
        if (recommendations.length > 0) {
            swipe(recommendations[0].id, direction === 'right' ? 'like' : 'pass');
        }
    };

    if (loading && recommendations.length === 0) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={{marginTop: 10}}>Finding matches...</Text>
            </View>
        );
    }

    if (recommendations.length === 0) {
        return (
            <View style={styles.centerContainer}>
                <Ionicons name="search" size={50} color="#ccc" />
                <Text style={styles.emptyText}>No more profiles nearby.</Text>
                <TouchableOpacity onPress={fetchRecommendations} style={styles.refreshButton}>
                    <Text style={styles.refreshButtonText}>Refresh</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // We only render the top card swipeable, and one below it as static backdrop
    const topCard = recommendations[0];
    const nextCard = recommendations.length > 1 ? recommendations[1] : null;

    return (
        <GestureHandlerRootView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Image source={require('../../../assets/images/adaptive-icon.png')} style={{width: 30, height: 30}} resizeMode="contain" />
                <Text style={styles.headerTitle}>HalalVoice</Text>
                <TouchableOpacity>
                    <Ionicons name="filter" size={24} color={theme.colors.text} />
                </TouchableOpacity>
            </View>

            <View style={styles.deckContainer}>
                {nextCard && (
                    <View style={[styles.card, styles.nextCard]}>
                        <View style={styles.imageContainer}>
                             {nextCard.avatar ? (
                                <Image source={{ uri: nextCard.avatar }} style={styles.image} />
                            ) : (
                                <View style={[styles.image, styles.placeholder]}>
                                     <Text style={{fontSize: 80}}>👤</Text>
                                </View>
                            )}
                            <View style={styles.infoContainer}>
                                <Text style={styles.name}>{nextCard.name}, {nextCard.age}</Text>
                            </View>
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

            {/* Controls */}
            <View style={styles.controls}>
                <TouchableOpacity style={[styles.controlButton, styles.passButton]} onPress={() => handleSwipe('left')}>
                    <Ionicons name="close" size={30} color="#FF4D4D" />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.controlButton, styles.superButton]}>
                    <Ionicons name="star" size={24} color="#2196F3" />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.controlButton, styles.likeButton]} onPress={() => handleSwipe('right')}>
                    <Ionicons name="heart" size={30} color="#4CAF50" />
                </TouchableOpacity>
            </View>

            {/* Match Modal */}
            <Modal visible={!!match} transparent animationType="slide">
                <View style={styles.matchModal}>
                    <Text style={styles.matchTitle}>It's a Match!</Text>
                    <Text style={styles.matchSubtitle}>You and {match?.name} liked each other.</Text>
                    
                    <View style={styles.matchAvatars}>
                        <View style={styles.matchAvatar}>
                             <Text style={{fontSize: 40}}>👤</Text>
                        </View>
                        <View style={styles.matchAvatar}>
                             <Text style={{fontSize: 40}}>{match?.name?.[0]}</Text>
                        </View>
                    </View>

                    <TouchableOpacity style={styles.messageButton} onPress={clearMatch}>
                        <Text style={styles.messageButtonText}>Send a Message</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.keepSwipingButton} onPress={clearMatch}>
                        <Text style={styles.keepSwipingText}>Keep Swiping</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        </GestureHandlerRootView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    deckContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    card: {
        width: width * 0.9,
        height: height * 0.65,
        borderRadius: 20,
        backgroundColor: '#fff',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5,
        position: 'absolute',
    },
    nextCard: {
        transform: [{ scale: 0.95 }, { translateY: 10 }],
        zIndex: -1,
    },
    imageContainer: {
        flex: 1,
        borderRadius: 20,
        overflow: 'hidden',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    placeholder: {
        backgroundColor: '#eee',
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    name: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 4,
    },
    location: {
        color: '#fff',
        fontSize: 16,
    },
    tagsRow: {
        flexDirection: 'row',
        marginTop: 12,
        gap: 8,
    },
    tag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 6,
    },
    tagText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    emptyText: {
        fontSize: 18,
        color: '#666',
        marginTop: 20,
    },
    refreshButton: {
        marginTop: 20,
        padding: 10,
        backgroundColor: theme.colors.primary,
        borderRadius: 20,
    },
    refreshButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 30,
        gap: 20,
    },
    controlButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    passButton: {
        borderWidth: 1,
        borderColor: '#FF4D4D',
    },
    likeButton: {
        borderWidth: 1,
        borderColor: '#4CAF50',
    },
    superButton: {
        width: 45,
        height: 45,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: '#2196F3',
        marginTop: 10, // Slight offset
    },
    overlay: {
        position: 'absolute',
        top: 40,
        paddingHorizontal: 20,
        paddingVertical: 5,
        borderWidth: 3,
        borderRadius: 8,
        zIndex: 10,
    },
    likeOverlay: {
        left: 40,
        borderColor: '#4CAF50',
        transform: [{ rotate: '-15deg' }],
    },
    nopeOverlay: {
        right: 40,
        borderColor: '#FF4D4D',
        transform: [{ rotate: '15deg' }],
    },
    overlayText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#4CAF50',
    },
    // Match Modal
    matchModal: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    matchTitle: {
        fontSize: 40,
        fontWeight: 'bold',
        color: '#4CAF50', // Or a nice gradient
        marginBottom: 10,
        fontStyle: 'italic',
    },
    matchSubtitle: {
        color: '#fff',
        fontSize: 16,
        marginBottom: 40,
    },
    matchAvatars: {
        flexDirection: 'row',
        gap: 20,
        marginBottom: 50,
    },
    matchAvatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    messageButton: {
        backgroundColor: theme.colors.primary,
        width: '100%',
        padding: 16,
        borderRadius: 30,
        alignItems: 'center',
        marginBottom: 16,
    },
    messageButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 18,
    },
    keepSwipingButton: {
        padding: 10,
    },
    keepSwipingText: {
        color: '#fff',
        fontSize: 16,
    },
});
