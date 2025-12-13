import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Platform, KeyboardAvoidingView, Alert, Image, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { theme } from '../../../shared/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../auth/store/authStore';
import * as ImagePicker from 'expo-image-picker';
import { 
    MaritalStatus, PractisingLevel, 
    MARITAL_STATUS_DATA, EMPLOYMENT_DATA, EDUCATION_DATA, PERSONALITY_DATA,
    HEIGHT_OPTIONS, SKIN_TONE_DATA, LANGUAGES_DATA, INTERESTS_DATA
} from '../../../shared/types/user';
import { CountryCityPicker } from '../../../shared/components/CountryCityPicker';
import { SmartPicker } from '../../../shared/components/SmartPicker';
import { COUNTRIES } from '../../../config/countries';

const SMOKING_OPTIONS = [
    { label: "No", value: "No", icon: "🚭" },
    { label: "Yes", value: "Yes", icon: "🚬" },
    { label: "Occasionally", value: "Occasionally", icon: "🔄" },
];

const DRINKING_OPTIONS = [
    { label: "No", value: "No", icon: "🚫" },
    { label: "Yes", value: "Yes", icon: "🍷" },
    { label: "Occasionally", value: "Occasionally", icon: "🔄" },
];

export const EditProfileScreen = () => {
    const user = useAuthStore(state => state.user);
    const updateProfile = useAuthStore(state => state.updateProfile);
    
    // Local State
    const [name, setName] = useState(user?.name || '');
    const [bio, setBio] = useState(user?.bio || '');
    
    // Location
    const [city, setCity] = useState(user?.city || '');
    const [country, setCountry] = useState(user?.country || '');
    const [nationality, setNationality] = useState(user?.nationality || '');
    
    // Appearance
    const [height, setHeight] = useState<number | null>(user?.height || null);
    const [skinTone, setSkinTone] = useState(user?.skin_tone || '');
    
    // Life & Family
    const [maritalStatus, setMaritalStatus] = useState(user?.marital_status || MaritalStatus.SINGLE);
    const [employment, setEmployment] = useState(user?.employment || '');
    const [jobTitle, setJobTitle] = useState(user?.job_title || '');
    
    // Habits
    const [smoking, setSmoking] = useState(user?.smoking || 'No');
    const [drinking, setDrinking] = useState(user?.drinking || 'No');

    // Interests & Languages
    const [selectedInterests, setSelectedInterests] = useState<string[]>(user?.interests || []);
    const [selectedLanguages, setSelectedLanguages] = useState<string[]>(user?.languages || ['Arabic', 'English']);

    // Photos
    const [photos, setPhotos] = useState<string[]>(user?.photos || []);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);

    const [saving, setSaving] = useState(false);
    const [showNationalityPicker, setShowNationalityPicker] = useState(false);
    const [showHeightPicker, setShowHeightPicker] = useState(false);
    const [showSkinTonePicker, setShowSkinTonePicker] = useState(false);
    const [showMaritalPicker, setShowMaritalPicker] = useState(false);
    const [showEmploymentPicker, setShowEmploymentPicker] = useState(false);
    const [showSmokingPicker, setShowSmokingPicker] = useState(false);
    const [showDrinkingPicker, setShowDrinkingPicker] = useState(false);
    const [showInterestsPicker, setShowInterestsPicker] = useState(false);
    const [showLanguagesPicker, setShowLanguagesPicker] = useState(false);

    const toggleInterest = (interest: string) => {
        if (selectedInterests.includes(interest)) {
            setSelectedInterests(selectedInterests.filter(i => i !== interest));
        } else if (selectedInterests.length < 10) {
            setSelectedInterests([...selectedInterests, interest]);
        }
    };

    const toggleLanguage = (lang: string) => {
        if (selectedLanguages.includes(lang)) {
            setSelectedLanguages(selectedLanguages.filter(l => l !== lang));
        } else {
            setSelectedLanguages([...selectedLanguages, lang]);
        }
    };

    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permissionResult.granted) {
            Alert.alert("Permission Required", "Please allow access to your photo library");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
            base64: true,
        });

        if (!result.canceled && result.assets[0]) {
            setUploadingPhoto(true);
            try {
                const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
                setPhotos([...photos, base64Image]);
                // First photo becomes avatar
                if (photos.length === 0) {
                    await updateProfile({ avatar: base64Image });
                }
            } catch (e) {
                Alert.alert("Error", "Failed to upload photo");
            } finally {
                setUploadingPhoto(false);
            }
        }
    };

    const removePhoto = (index: number) => {
        const newPhotos = photos.filter((_, i) => i !== index);
        setPhotos(newPhotos);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateProfile({
                name, bio, city, country, nationality,
                height, skin_tone: skinTone,
                marital_status: maritalStatus, employment, job_title: jobTitle,
                smoking, drinking,
                interests: selectedInterests, languages: selectedLanguages,
                photos: photos,
                avatar: photos[0] || user?.avatar
            });
            router.back();
        } catch (e) {
            Alert.alert("Error", "Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.cancelBtn}>
                    <Ionicons name="close" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Profile</Text>
                <TouchableOpacity onPress={handleSave} disabled={saving} style={styles.saveBtn}>
                    <Text style={styles.saveText}>{saving ? "..." : "Save"}</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1}}>
                <ScrollView contentContainerStyle={styles.content}>
                    
                    {/* Photos Section */}
                    <Text style={styles.sectionHeader}>صوري ({photos.length}/6)</Text>
                    <View style={styles.card}>
                        <View style={styles.photosGrid}>
                            {[0, 1, 2, 3, 4, 5].map((index) => (
                                <TouchableOpacity 
                                    key={index} 
                                    style={styles.photoSlot}
                                    onPress={() => photos[index] ? removePhoto(index) : pickImage()}
                                >
                                    {photos[index] ? (
                                        <View style={styles.photoContainer}>
                                            <Image source={{ uri: photos[index] }} style={styles.photo} />
                                            <TouchableOpacity style={styles.removePhotoBtn} onPress={() => removePhoto(index)}>
                                                <Ionicons name="close-circle" size={24} color="#FF4458" />
                                            </TouchableOpacity>
                                            {index === 0 && (
                                                <View style={styles.mainPhotoBadge}>
                                                    <Text style={styles.mainPhotoText}>الرئيسية</Text>
                                                </View>
                                            )}
                                        </View>
                                    ) : (
                                        <View style={styles.emptyPhotoSlot}>
                                            {uploadingPhoto ? (
                                                <ActivityIndicator color={theme.colors.primary} />
                                            ) : (
                                                <Ionicons name="add" size={32} color={theme.colors.primary} />
                                            )}
                                        </View>
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                        <Text style={styles.photoHint}>الصورة الأولى ستكون صورتك الرئيسية</Text>
                    </View>
                    
                    <Text style={styles.sectionHeader}>BASIC INFO</Text>
                    <View style={styles.card}>
                        <View style={styles.inputRow}>
                            <Text style={styles.label}>Name</Text>
                            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" />
                        </View>
                        
                        <TouchableOpacity style={styles.inputRow} onPress={() => setShowNationalityPicker(true)}>
                            <Text style={styles.label}>Nationality</Text>
                            <Text style={styles.valueText}>
                                {nationality ? `${COUNTRIES.find(c => c.name === nationality)?.flag} ${nationality}` : 'Select'}
                            </Text>
                        </TouchableOpacity>

                        <View style={{borderBottomWidth: 1, borderBottomColor: '#F5F5F5'}}>
                            <CountryCityPicker 
                                country={country} 
                                city={city} 
                                setCountry={setCountry} 
                                setCity={setCity} 
                            />
                        </View>
                    </View>

                    <Text style={styles.sectionHeader}>APPEARANCE</Text>
                    <View style={styles.card}>
                        <TouchableOpacity style={styles.inputRow} onPress={() => setShowHeightPicker(true)}>
                            <Text style={styles.label}>Height</Text>
                            <Text style={styles.valueText}>
                                {height ? HEIGHT_OPTIONS.find(h => h.value === height)?.label : 'Select'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.inputRow, {borderBottomWidth: 0}]} onPress={() => setShowSkinTonePicker(true)}>
                            <Text style={styles.label}>Skin Tone</Text>
                            <Text style={styles.valueText}>
                                {skinTone ? `${SKIN_TONE_DATA.find(s => s.value === skinTone)?.icon} ${skinTone}` : 'Select'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.sectionHeader}>ABOUT ME</Text>
                    <View style={styles.card}>
                        <TextInput 
                            style={styles.bioInput} 
                            value={bio} 
                            onChangeText={setBio} 
                            multiline 
                            placeholder="Write something nice about yourself..."
                            placeholderTextColor="#ccc"
                            maxLength={300}
                        />
                        <Text style={styles.charCount}>{bio.length}/300</Text>
                    </View>

                    <Text style={styles.sectionHeader}>WORK</Text>
                    <View style={styles.card}>
                        <TouchableOpacity style={styles.inputRow} onPress={() => setShowEmploymentPicker(true)}>
                            <Text style={styles.label}>Status</Text>
                            <Text style={styles.valueText}>
                                {employment ? `${EMPLOYMENT_DATA.find(e => e.value === employment)?.icon} ${employment}` : 'Select'}
                            </Text>
                        </TouchableOpacity>

                        <View style={[styles.inputRow, {borderBottomWidth: 0}]}>
                            <Text style={styles.label}>Job Title</Text>
                            <TextInput style={styles.input} value={jobTitle} onChangeText={setJobTitle} placeholder="e.g. Engineer" />
                        </View>
                    </View>

                    <Text style={styles.sectionHeader}>LIFESTYLE</Text>
                    <View style={styles.card}>
                        <TouchableOpacity style={styles.inputRow} onPress={() => setShowMaritalPicker(true)}>
                            <Text style={styles.label}>Marital Status</Text>
                            <Text style={styles.valueText}>
                                {MARITAL_STATUS_DATA.find(m => m.value === maritalStatus)?.icon} {maritalStatus}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.inputRow} onPress={() => setShowSmokingPicker(true)}>
                            <Text style={styles.label}>Smoking</Text>
                            <Text style={styles.valueText}>
                                {SMOKING_OPTIONS.find(s => s.value === smoking)?.icon} {smoking}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.inputRow, {borderBottomWidth: 0}]} onPress={() => setShowDrinkingPicker(true)}>
                            <Text style={styles.label}>Drinking</Text>
                            <Text style={styles.valueText}>
                                {DRINKING_OPTIONS.find(d => d.value === drinking)?.icon} {drinking}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.sectionHeader}>INTERESTS ({selectedInterests.length}/10)</Text>
                    <View style={styles.card}>
                        <View style={styles.chipsContainer}>
                            {INTERESTS_DATA.map((item) => {
                                const isSelected = selectedInterests.includes(item.value);
                                return (
                                    <TouchableOpacity 
                                        key={item.value} 
                                        style={[styles.chip, isSelected && styles.chipSelected]}
                                        onPress={() => toggleInterest(item.value)}
                                    >
                                        <Text style={styles.chipIcon}>{item.icon}</Text>
                                        <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{item.label}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    <Text style={styles.sectionHeader}>LANGUAGES</Text>
                    <View style={styles.card}>
                        <View style={styles.chipsContainer}>
                            {LANGUAGES_DATA.map((item) => {
                                const isSelected = selectedLanguages.includes(item.value);
                                return (
                                    <TouchableOpacity 
                                        key={item.value} 
                                        style={[styles.chip, isSelected && styles.chipSelected]}
                                        onPress={() => toggleLanguage(item.value)}
                                    >
                                        <Text style={styles.chipIcon}>{item.icon}</Text>
                                        <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{item.label}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    <View style={{height: 100}} /> 
                </ScrollView>
            </KeyboardAvoidingView>

            <SmartPicker visible={showNationalityPicker} onClose={() => setShowNationalityPicker(false)} title="Select Nationality"
                items={COUNTRIES.map(c => ({ label: c.name, value: c.name, flag: c.flag }))} selectedValue={nationality} onSelect={setNationality} />
            <SmartPicker visible={showHeightPicker} onClose={() => setShowHeightPicker(false)} title="Select Height"
                items={HEIGHT_OPTIONS.map(h => ({ label: h.label, value: h.value }))} selectedValue={height} onSelect={setHeight} />
            <SmartPicker visible={showSkinTonePicker} onClose={() => setShowSkinTonePicker(false)} title="Skin Tone"
                items={SKIN_TONE_DATA} selectedValue={skinTone} onSelect={setSkinTone} />
            <SmartPicker visible={showMaritalPicker} onClose={() => setShowMaritalPicker(false)} title="Marital Status"
                items={MARITAL_STATUS_DATA} selectedValue={maritalStatus} onSelect={setMaritalStatus} />
            <SmartPicker visible={showEmploymentPicker} onClose={() => setShowEmploymentPicker(false)} title="Employment"
                items={EMPLOYMENT_DATA} selectedValue={employment} onSelect={setEmployment} />
            <SmartPicker visible={showSmokingPicker} onClose={() => setShowSmokingPicker(false)} title="Smoking"
                items={SMOKING_OPTIONS} selectedValue={smoking} onSelect={setSmoking} />
            <SmartPicker visible={showDrinkingPicker} onClose={() => setShowDrinkingPicker(false)} title="Drinking"
                items={DRINKING_OPTIONS} selectedValue={drinking} onSelect={setDrinking} />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    cancelBtn: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '600',
    },
    saveBtn: {
        padding: 8,
    },
    saveText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    content: {
        padding: 20,
    },
    sectionHeader: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.colors.textSecondary,
        marginBottom: 8,
        marginLeft: 16,
        marginTop: 16,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    label: {
        fontSize: 16,
        color: theme.colors.text,
        fontWeight: '500',
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: theme.colors.text,
        textAlign: 'right',
    },
    bioInput: {
        height: 100,
        fontSize: 16,
        color: theme.colors.text,
        paddingVertical: 12,
        textAlignVertical: 'top',
        lineHeight: 24,
    },
    charCount: {
        textAlign: 'right',
        color: theme.colors.textSecondary,
        fontSize: 12,
        paddingBottom: 8,
    },
    valueText: {
        fontSize: 16,
        color: theme.colors.primary,
        fontWeight: '600',
    },
    chipsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        paddingVertical: 12,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F7FA',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 8,
        gap: 6,
    },
    chipSelected: {
        backgroundColor: theme.colors.primaryLight,
        borderColor: theme.colors.primary,
    },
    chipIcon: {
        fontSize: 16,
    },
    chipText: {
        fontSize: 13,
        color: theme.colors.text,
        fontWeight: '500',
    },
    chipTextSelected: {
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    photosGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        paddingVertical: 12,
    },
    photoSlot: {
        width: '30%',
        aspectRatio: 1,
        borderRadius: 12,
        overflow: 'hidden',
    },
    photoContainer: {
        width: '100%',
        height: '100%',
        position: 'relative',
    },
    photo: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    removePhotoBtn: {
        position: 'absolute',
        top: 4,
        right: 4,
        backgroundColor: '#fff',
        borderRadius: 12,
    },
    mainPhotoBadge: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: theme.colors.primary,
        paddingVertical: 4,
        alignItems: 'center',
    },
    mainPhotoText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: 'bold',
    },
    emptyPhotoSlot: {
        width: '100%',
        height: '100%',
        backgroundColor: '#F5F7FA',
        borderWidth: 2,
        borderColor: '#E0E0E0',
        borderStyle: 'dashed',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    photoHint: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        paddingBottom: 8,
    },
});
