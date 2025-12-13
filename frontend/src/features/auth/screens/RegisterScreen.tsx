import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { router } from 'expo-router';
import { theme } from '../../../shared/theme/theme';
import { Religion, Sect, Gender, MaritalStatus, RELIGION_SECT_MAP, RELIGION_DATA } from '../../../shared/types/user';
import { Ionicons } from '@expo/vector-icons';
import { SmartPicker } from '../../../shared/components/SmartPicker';
import { CountryCityPicker } from '../../../shared/components/CountryCityPicker';
import { COUNTRIES } from '../../../config/countries';

// Step Types
enum RegisterStep {
    BASIC_INFO = 0,
    DEMOGRAPHICS = 1,
    LOCATION = 2,
    RELIGION = 3
}

export const RegisterScreen = () => {
  const [step, setStep] = useState<RegisterStep>(RegisterStep.BASIC_INFO);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>(Gender.MALE);
  
  // Location
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [nationality, setNationality] = useState('');
  
  const [religion, setReligion] = useState<Religion>(Religion.ISLAM);
  const [sect, setSect] = useState<Sect>(Sect.SUNNI);
  const [maritalStatus, setMaritalStatus] = useState<MaritalStatus>(MaritalStatus.SINGLE);
  const [lookingFor, setLookingFor] = useState('Marriage');

  const [showReligionPicker, setShowReligionPicker] = useState(false);
  const [showSectPicker, setShowSectPicker] = useState(false);
  const [showMaritalPicker, setShowMaritalPicker] = useState(false);
  const [showNationalityPicker, setShowNationalityPicker] = useState(false);

  const { register, loading, error } = useAuthStore();

  useEffect(() => {
      const validSects = RELIGION_SECT_MAP[religion];
      if (validSects && validSects.length > 0) {
          setSect(validSects[0].value);
      }
  }, [religion]);

  const handleNext = () => {
      if (step === RegisterStep.BASIC_INFO) {
          if (!email || !password || !name) {
              Alert.alert("Missing Info", "Please fill in all fields.");
              return;
          }
          setStep(RegisterStep.DEMOGRAPHICS);
      } else if (step === RegisterStep.DEMOGRAPHICS) {
          if (!age) {
              Alert.alert("Missing Info", "Please enter your age.");
              return;
          }
          setStep(RegisterStep.LOCATION);
      } else if (step === RegisterStep.LOCATION) {
          if (!country || !city || !nationality) {
              Alert.alert("Missing Info", "Please complete all location fields.");
              return;
          }
          setStep(RegisterStep.RELIGION);
      }
  };

  const handleBack = () => {
      if (step > 0) setStep(step - 1);
      else router.back();
  };

  const handleSubmit = async () => {
    try {
        await register({ 
            email, password, name, 
            age: parseInt(age), 
            gender, 
            country, city, nationality,
            religion, sect, 
            marital_status: maritalStatus, 
            looking_for: lookingFor 
        });
        router.replace('/(tabs)');
    } catch (e) {
        // Error handled in store
    }
  };

  const renderBasicInfo = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>Let's get started</Text>
          <Text style={styles.stepSubtitle}>Basic details to create your account</Text>
          
          <Text style={styles.label}>Full Name</Text>
          <TextInput style={styles.input} placeholder="John Doe" value={name} onChangeText={setName} />
          
          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} placeholder="john@example.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          
          <Text style={styles.label}>Password</Text>
          <TextInput style={styles.input} placeholder="********" value={password} onChangeText={setPassword} secureTextEntry />
      </View>
  );

  const renderDemographics = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>Tell us about yourself</Text>
          <Text style={styles.stepSubtitle}>This helps us find the right matches</Text>
          
          <Text style={styles.label}>Age</Text>
          <TextInput style={styles.input} placeholder="25" value={age} onChangeText={setAge} keyboardType="number-pad" />
          
          <Text style={styles.label}>Gender</Text>
          <View style={styles.genderContainer}>
              <TouchableOpacity 
                  style={[styles.genderButton, gender === Gender.MALE && styles.genderButtonActive]} 
                  onPress={() => setGender(Gender.MALE)}
              >
                  <Ionicons name="male" size={24} color={gender === Gender.MALE ? '#fff' : '#000'} />
                  <Text style={[styles.genderText, gender === Gender.MALE && styles.genderTextActive]}>Male</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                  style={[styles.genderButton, gender === Gender.FEMALE && styles.genderButtonActive]} 
                  onPress={() => setGender(Gender.FEMALE)}
              >
                  <Ionicons name="female" size={24} color={gender === Gender.FEMALE ? '#fff' : '#000'} />
                  <Text style={[styles.genderText, gender === Gender.FEMALE && styles.genderTextActive]}>Female</Text>
              </TouchableOpacity>
          </View>
          <Text style={styles.warningText}>⚠️ Gender cannot be changed later</Text>
      </View>
  );

  const renderLocation = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>Where are you from?</Text>
          <Text style={styles.stepSubtitle}>Nationality & Residence</Text>
          
          {/* Nationality Picker */}
          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowNationalityPicker(true)}>
              <Text style={styles.label}>Nationality</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {nationality ? `${COUNTRIES.find(c => c.name === nationality)?.flag} ${nationality}` : 'Select'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <CountryCityPicker 
            country={country} 
            city={city} 
            setCountry={setCountry} 
            setCity={setCity} 
            labelCountry="Living in Country"
          />

          <SmartPicker
              visible={showNationalityPicker}
              onClose={() => setShowNationalityPicker(false)}
              title="Select Nationality"
              items={COUNTRIES.map(c => ({ label: c.name, value: c.name, flag: c.flag }))}
              selectedValue={nationality}
              onSelect={setNationality}
          />
      </View>
  );

  const renderReligion = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>Faith & Intentions</Text>
          <Text style={styles.stepSubtitle}>What are you looking for?</Text>
          
          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowReligionPicker(true)}>
              <Text style={styles.label}>Religion</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>{RELIGION_DATA.find(r => r.value === religion)?.icon} {religion}</Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowSectPicker(true)}>
              <Text style={styles.label}>Denomination</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>{sect}</Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowMaritalPicker(true)}>
              <Text style={styles.label}>Marital Status</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>{maritalStatus}</Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <SmartPicker
              visible={showReligionPicker}
              onClose={() => setShowReligionPicker(false)}
              title="Select Religion"
              items={RELIGION_DATA}
              selectedValue={religion}
              onSelect={setReligion}
          />
          <SmartPicker
              visible={showSectPicker}
              onClose={() => setShowSectPicker(false)}
              title="Select Denomination"
              items={RELIGION_SECT_MAP[religion]}
              selectedValue={sect}
              onSelect={setSect}
          />
          <SmartPicker
              visible={showMaritalPicker}
              onClose={() => setShowMaritalPicker(false)}
              title="Marital Status"
              items={Object.values(MaritalStatus).map(s => ({ label: s, value: s }))}
              selectedValue={maritalStatus}
              onSelect={setMaritalStatus}
          />
      </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color="#000" />
            </TouchableOpacity>
            <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${((step + 1) / 4) * 100}%` }]} />
            </View>
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                {step === RegisterStep.BASIC_INFO && renderBasicInfo()}
                {step === RegisterStep.DEMOGRAPHICS && renderDemographics()}
                {step === RegisterStep.LOCATION && renderLocation()}
                {step === RegisterStep.RELIGION && renderReligion()}
                
                {error && <Text style={styles.errorText}>{error}</Text>}

                <TouchableOpacity 
                    style={[styles.button, loading && styles.buttonDisabled]} 
                    onPress={step === RegisterStep.RELIGION ? handleSubmit : handleNext}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>
                        {loading ? "Processing..." : step === RegisterStep.RELIGION ? "Finish Setup" : "Continue"}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background,
  },
  header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.m,
      height: 50,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
  },
  backButton: {
      marginRight: theme.spacing.m,
  },
  progressBar: {
      flex: 1,
      height: 4,
      backgroundColor: theme.colors.border,
      borderRadius: 2,
  },
  progressFill: {
      height: '100%',
      backgroundColor: theme.colors.primary,
      borderRadius: 2,
  },
  container: {
      flex: 1,
  },
  content: {
      padding: theme.spacing.l,
      paddingBottom: 40,
  },
  stepContainer: {
      marginBottom: theme.spacing.l,
  },
  stepTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      color: theme.colors.primary,
      marginBottom: theme.spacing.xs,
  },
  stepSubtitle: {
      fontSize: 16,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.xl,
  },
  label: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: theme.spacing.s,
      marginTop: theme.spacing.m,
  },
  input: {
      backgroundColor: theme.colors.backgroundSecondary,
      borderRadius: theme.borderRadius.m,
      padding: theme.spacing.m,
      fontSize: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
  },
  genderContainer: {
      flexDirection: 'row',
      gap: theme.spacing.m,
  },
  genderButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.m,
      borderRadius: theme.borderRadius.m,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.white,
      gap: 8,
  },
  genderButtonActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
  },
  genderText: {
      fontSize: 16,
      fontWeight: '600',
  },
  genderTextActive: {
      color: '#fff',
  },
  warningText: {
      color: theme.colors.warning,
      fontSize: 12,
      marginTop: theme.spacing.s,
  },
  pickerButton: {
      backgroundColor: theme.colors.backgroundSecondary,
      borderRadius: theme.borderRadius.m,
      padding: theme.spacing.m,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: 16,
  },
  pickerValue: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
  },
  valueText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.text,
  },
  button: {
      backgroundColor: theme.colors.primary,
      borderRadius: 30,
      padding: theme.spacing.m,
      alignItems: 'center',
      marginTop: theme.spacing.xl,
  },
  buttonDisabled: {
      backgroundColor: theme.colors.textSecondary,
  },
  buttonText: {
      color: theme.colors.white,
      fontSize: 18,
      fontWeight: 'bold',
  },
  errorText: {
      color: theme.colors.error,
      textAlign: 'center',
      marginTop: theme.spacing.m,
  },
});
