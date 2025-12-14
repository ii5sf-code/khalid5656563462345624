import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { router } from 'expo-router';
import { theme } from '../../../shared/theme/theme';
import { 
    Religion, Sect, Gender, MaritalStatus, MarriageType, HasChildren,
    EmploymentStatus, Education, Personality,
    RELIGION_SECT_MAP, RELIGION_DATA, INTERESTS_DATA, 
    MARITAL_STATUS_DATA, MARRIAGE_TYPE_DATA, HAS_CHILDREN_DATA,
    EMPLOYMENT_DATA, EDUCATION_DATA, PERSONALITY_DATA,
    HEIGHT_OPTIONS, WEIGHT_OPTIONS, SKIN_TONE_DATA, LANGUAGES_DATA, FUTURE_PLANS_DATA,
    HEALTH_STATUS_DATA, SMOKING_DATA, DRINKING_DATA, HALAL_FOOD_DATA, HIJAB_DATA,
    RELIGIOUS_COMMITMENT_DATA, GOOD_CHARACTER_DATA, PERSONALITY_TRAITS_DATA
} from '../../../shared/types/user';
import { Ionicons } from '@expo/vector-icons';
import { SmartPicker } from '../../../shared/components/SmartPicker';
import { CountryCityPicker } from '../../../shared/components/CountryCityPicker';
import { COUNTRIES } from '../../../config/countries';

enum RegisterStep {
    BASIC_INFO = 0,
    DOB = 1,
    LOCATION = 2,
    APPEARANCE = 3,
    RELIGION = 4,
    MARITAL = 5,
    WORK = 6,
    LIFESTYLE = 7,
    PERSONALITY = 8,
    INTERESTS = 9
}

const TOTAL_STEPS = 10;

export const RegisterScreen = () => {
  const [step, setStep] = useState<RegisterStep>(RegisterStep.BASIC_INFO);
  
  // Basic
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender>(Gender.MALE);
  
  // DOB
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [age, setAge] = useState(0);
  
  // Location
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [nationality, setNationality] = useState('');
  
  // Appearance
  const [height, setHeight] = useState<number | null>(null);
  const [weight, setWeight] = useState<number | null>(null);
  const [skinTone, setSkinTone] = useState('');
  const [healthStatus, setHealthStatus] = useState('Healthy');
  
  // Faith
  const [religion, setReligion] = useState<Religion>(Religion.ISLAM);
  const [sect, setSect] = useState<Sect>(Sect.SUNNI);
  
  // Marital
  const [maritalStatus, setMaritalStatus] = useState<MaritalStatus>(MaritalStatus.SINGLE);
  const [marriageType, setMarriageType] = useState<MarriageType>(MarriageType.FIRST_MARRIAGE);
  const [hasChildren, setHasChildren] = useState<HasChildren>(HasChildren.NO);
  const [futurePlans, setFuturePlans] = useState('');
  
  // Work
  const [employment, setEmployment] = useState<EmploymentStatus>(EmploymentStatus.EMPLOYED);
  const [jobTitle, setJobTitle] = useState('');
  const [education, setEducation] = useState<Education>(Education.BACHELORS);
  
  // Lifestyle
  const [smoking, setSmoking] = useState('');
  const [drinking, setDrinking] = useState('');
  const [halalFood, setHalalFood] = useState('');
  const [hijab, setHijab] = useState('');
  const [religiousCommitment, setReligiousCommitment] = useState('');
  const [selectedGoodCharacter, setSelectedGoodCharacter] = useState<string[]>([]);
  const [selectedPersonalityTraits, setSelectedPersonalityTraits] = useState<string[]>([]);

  // Personality
  const [personality, setPersonality] = useState<Personality>(Personality.AMBIVERT);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['Arabic', 'English']);
  const [bio, setBio] = useState('');

  // Interests
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  // Pickers
  const [showReligionPicker, setShowReligionPicker] = useState(false);
  const [showSectPicker, setShowSectPicker] = useState(false);
  const [showMaritalPicker, setShowMaritalPicker] = useState(false);
  const [showNationalityPicker, setShowNationalityPicker] = useState(false);
  const [showHeightPicker, setShowHeightPicker] = useState(false);
  const [showWeightPicker, setShowWeightPicker] = useState(false);
  const [showSkinTonePicker, setShowSkinTonePicker] = useState(false);
  const [showHealthPicker, setShowHealthPicker] = useState(false);
  const [showMarriageTypePicker, setShowMarriageTypePicker] = useState(false);
  const [showChildrenPicker, setShowChildrenPicker] = useState(false);
  const [showFuturePlansPicker, setShowFuturePlansPicker] = useState(false);
  const [showEmploymentPicker, setShowEmploymentPicker] = useState(false);
  const [showEducationPicker, setShowEducationPicker] = useState(false);
  const [showPersonalityPicker, setShowPersonalityPicker] = useState(false);
  const [showLanguagesPicker, setShowLanguagesPicker] = useState(false);
  // Lifestyle pickers
  const [showSmokingPicker, setShowSmokingPicker] = useState(false);
  const [showDrinkingPicker, setShowDrinkingPicker] = useState(false);
  const [showHalalPicker, setShowHalalPicker] = useState(false);
  const [showHijabPicker, setShowHijabPicker] = useState(false);
  const [showReligiousCommitmentPicker, setShowReligiousCommitmentPicker] = useState(false);

  const { register, loading, error } = useAuthStore();

  useEffect(() => {
      const validSects = RELIGION_SECT_MAP[religion];
      if (validSects && validSects.length > 0) {
          setSect(validSects[0].value);
      }
  }, [religion]);

  const calculateAge = () => {
      if (!day || !month || !year) return 0;
      const birthDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      const today = new Date();
      let calcAge = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          calcAge--;
      }
      return calcAge;
  };

  const handleNext = () => {
      if (step === RegisterStep.BASIC_INFO) {
          if (!email || !password || !name) {
              Alert.alert("Missing Info", "Please fill in all fields.");
              return;
          }
          setStep(RegisterStep.DOB);
      } else if (step === RegisterStep.DOB) {
          const calcAge = calculateAge();
          if (calcAge < 18) {
              Alert.alert("Age Restriction", "You must be at least 18 years old.");
              return;
          }
          setAge(calcAge);
          setStep(RegisterStep.LOCATION);
      } else if (step === RegisterStep.LOCATION) {
          if (!country || !city || !nationality) {
              Alert.alert("Missing Info", "Please complete all location fields.");
              return;
          }
          setStep(RegisterStep.APPEARANCE);
      } else if (step === RegisterStep.APPEARANCE) {
          setStep(RegisterStep.RELIGION);
      } else if (step === RegisterStep.RELIGION) {
          setStep(RegisterStep.MARITAL);
      } else if (step === RegisterStep.MARITAL) {
          setStep(RegisterStep.WORK);
      } else if (step === RegisterStep.WORK) {
          setStep(RegisterStep.LIFESTYLE);
      } else if (step === RegisterStep.LIFESTYLE) {
          setStep(RegisterStep.PERSONALITY);
      } else if (step === RegisterStep.PERSONALITY) {
          setStep(RegisterStep.INTERESTS);
      }
  };

  const handleBack = () => {
      if (step > 0) setStep(step - 1);
      else router.back();
  };

  const handleSubmit = async () => {
    if (selectedInterests.length < 3) {
        Alert.alert("Interests", "Please select at least 3 interests.");
        return;
    }
    
    try {
        const dob = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        await register({ 
            email, password, name, 
            age, dob,
            gender, 
            country, city, nationality,
            height, weight,
            skin_tone: skinTone,
            health_status: healthStatus,
            religion, sect, 
            marital_status: maritalStatus, 
            marriage_type: marriageType,
            has_children: hasChildren,
            future_plans: futurePlans,
            employment, job_title: jobTitle, education,
            // Lifestyle fields
            smoking,
            drinking,
            halal_food: halalFood,
            hijab: gender === Gender.FEMALE ? hijab : undefined,
            religious_commitment: religiousCommitment,
            good_character: selectedGoodCharacter,
            personality_traits: selectedPersonalityTraits,
            // Personality
            personality, languages: selectedLanguages, bio,
            looking_for: "Marriage",
            interests: selectedInterests
        });
        router.replace('/(tabs)');
    } catch (e) {
        // Error handled in store
    }
  };

  const toggleInterest = (interest: string) => {
      if (selectedInterests.includes(interest)) {
          setSelectedInterests(selectedInterests.filter(i => i !== interest));
      } else {
          if (selectedInterests.length >= 10) return;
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

  const toggleGoodCharacter = (value: string) => {
      if (selectedGoodCharacter.includes(value)) {
          setSelectedGoodCharacter(selectedGoodCharacter.filter(v => v !== value));
      } else {
          setSelectedGoodCharacter([...selectedGoodCharacter, value]);
      }
  };

  const togglePersonalityTrait = (value: string) => {
      if (selectedPersonalityTraits.includes(value)) {
          setSelectedPersonalityTraits(selectedPersonalityTraits.filter(v => v !== value));
      } else {
          if (selectedPersonalityTraits.length >= 6) return; // Max 6 traits
          setSelectedPersonalityTraits([...selectedPersonalityTraits, value]);
      }
  };

  const renderBasicInfo = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>👤 Basic Info</Text>
          <Text style={styles.stepSubtitle}>Let's create your account</Text>
          
          <Text style={styles.label}>Full Name</Text>
          <TextInput style={styles.input} placeholder="John Doe" value={name} onChangeText={setName} />
          
          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} placeholder="john@example.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          
          <Text style={styles.label}>Password</Text>
          <TextInput style={styles.input} placeholder="********" value={password} onChangeText={setPassword} secureTextEntry />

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
      </View>
  );

  const renderDOB = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>🎂 Date of Birth</Text>
          <Text style={styles.stepSubtitle}>Your age will be calculated</Text>
          
          <View style={styles.dobRow}>
              <View style={{flex: 1}}>
                  <Text style={styles.label}>Day</Text>
                  <TextInput style={styles.input} placeholder="DD" value={day} onChangeText={setDay} keyboardType="number-pad" maxLength={2} />
              </View>
              <View style={{flex: 1, marginHorizontal: 10}}>
                  <Text style={styles.label}>Month</Text>
                  <TextInput style={styles.input} placeholder="MM" value={month} onChangeText={setMonth} keyboardType="number-pad" maxLength={2} />
              </View>
              <View style={{flex: 1}}>
                  <Text style={styles.label}>Year</Text>
                  <TextInput style={styles.input} placeholder="YYYY" value={year} onChangeText={setYear} keyboardType="number-pad" maxLength={4} />
              </View>
          </View>
          
          {day && month && year && (
              <Text style={styles.agePreview}>Age: {calculateAge()}</Text>
          )}
      </View>
  );

  const renderLocation = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>📍 Where are you from?</Text>
          <Text style={styles.stepSubtitle}>Nationality & Residence</Text>
          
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

  const renderAppearance = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>📏 Appearance & Health</Text>
          <Text style={styles.stepSubtitle}>Physical characteristics</Text>
          
          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowHeightPicker(true)}>
              <Text style={styles.label}>Height / الطول</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {height ? HEIGHT_OPTIONS.find(h => h.value === height)?.label : 'Select'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowWeightPicker(true)}>
              <Text style={styles.label}>Weight / الوزن</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {weight ? WEIGHT_OPTIONS.find(w => w.value === weight)?.label : 'Select'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowSkinTonePicker(true)}>
              <Text style={styles.label}>Skin Tone / لون البشرة</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {skinTone ? `${SKIN_TONE_DATA.find(s => s.value === skinTone)?.icon} ${skinTone}` : 'Select'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowHealthPicker(true)}>
              <Text style={styles.label}>Health Status / الحالة الصحية</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {healthStatus ? `${HEALTH_STATUS_DATA.find(h => h.value === healthStatus)?.icon} ${healthStatus}` : 'Select'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <SmartPicker
              visible={showHeightPicker}
              onClose={() => setShowHeightPicker(false)}
              title="Select Height / الطول"
              items={HEIGHT_OPTIONS.map(h => ({ label: h.label, value: h.value }))}
              selectedValue={height}
              onSelect={setHeight}
          />

          <SmartPicker
              visible={showWeightPicker}
              onClose={() => setShowWeightPicker(false)}
              title="Select Weight / الوزن"
              items={WEIGHT_OPTIONS.map(w => ({ label: w.label, value: w.value }))}
              selectedValue={weight}
              onSelect={setWeight}
          />

          <SmartPicker
              visible={showSkinTonePicker}
              onClose={() => setShowSkinTonePicker(false)}
              title="Skin Tone / لون البشرة"
              items={SKIN_TONE_DATA.map(s => ({ label: s.label, value: s.value, icon: s.icon }))}
              selectedValue={skinTone}
              onSelect={setSkinTone}
          />

          <SmartPicker
              visible={showHealthPicker}
              onClose={() => setShowHealthPicker(false)}
              title="Health Status / الحالة الصحية"
              items={HEALTH_STATUS_DATA.map(h => ({ label: h.label, value: h.value, icon: h.icon }))}
              selectedValue={healthStatus}
              onSelect={setHealthStatus}
          />
      </View>
  );

  const renderReligion = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>🕌 Faith</Text>
          <Text style={styles.stepSubtitle}>Your religious background</Text>
          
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
      </View>
  );

  const renderMarital = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>💍 Marital & Family</Text>
          <Text style={styles.stepSubtitle}>Your status and intentions</Text>
          
          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowMaritalPicker(true)}>
              <Text style={styles.label}>Marital Status</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {MARITAL_STATUS_DATA.find(m => m.value === maritalStatus)?.icon} {maritalStatus}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowMarriageTypePicker(true)}>
              <Text style={styles.label}>Marriage Type</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {MARRIAGE_TYPE_DATA.find(m => m.value === marriageType)?.icon} {marriageType}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowChildrenPicker(true)}>
              <Text style={styles.label}>Children</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {HAS_CHILDREN_DATA.find(h => h.value === hasChildren)?.icon} {hasChildren}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowFuturePlansPicker(true)}>
              <Text style={styles.label}>Future Plans</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {futurePlans ? `${FUTURE_PLANS_DATA.find(f => f.value === futurePlans)?.icon} ${futurePlans}` : 'Select'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <SmartPicker visible={showMaritalPicker} onClose={() => setShowMaritalPicker(false)} title="Marital Status"
              items={MARITAL_STATUS_DATA} selectedValue={maritalStatus} onSelect={setMaritalStatus} />
          <SmartPicker visible={showMarriageTypePicker} onClose={() => setShowMarriageTypePicker(false)} title="Marriage Type"
              items={MARRIAGE_TYPE_DATA} selectedValue={marriageType} onSelect={setMarriageType} />
          <SmartPicker visible={showChildrenPicker} onClose={() => setShowChildrenPicker(false)} title="Children"
              items={HAS_CHILDREN_DATA} selectedValue={hasChildren} onSelect={setHasChildren} />
          <SmartPicker visible={showFuturePlansPicker} onClose={() => setShowFuturePlansPicker(false)} title="Future Plans"
              items={FUTURE_PLANS_DATA} selectedValue={futurePlans} onSelect={setFuturePlans} />
      </View>
  );

  const renderWork = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>💼 Work & Education</Text>
          <Text style={styles.stepSubtitle}>Your professional background</Text>
          
          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowEmploymentPicker(true)}>
              <Text style={styles.label}>Employment</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {EMPLOYMENT_DATA.find(e => e.value === employment)?.icon} {employment}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <Text style={styles.label}>Job Title (Optional)</Text>
          <TextInput style={styles.input} placeholder="e.g. Software Engineer" value={jobTitle} onChangeText={setJobTitle} />

          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowEducationPicker(true)}>
              <Text style={styles.label}>Education</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {EDUCATION_DATA.find(e => e.value === education)?.icon} {education}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <SmartPicker visible={showEmploymentPicker} onClose={() => setShowEmploymentPicker(false)} title="Employment Status"
              items={EMPLOYMENT_DATA} selectedValue={employment} onSelect={setEmployment} />
          <SmartPicker visible={showEducationPicker} onClose={() => setShowEducationPicker(false)} title="Education Level"
              items={EDUCATION_DATA} selectedValue={education} onSelect={setEducation} />
      </View>
  );

  const renderLifestyle = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>🌟 نمط الحياة / Lifestyle</Text>
          <Text style={styles.stepSubtitle}>أخبرنا عن عاداتك وأسلوب حياتك</Text>
          
          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowReligiousCommitmentPicker(true)}>
              <Text style={styles.label}>الالتزام الديني / Religious Commitment</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {religiousCommitment ? `${RELIGIOUS_COMMITMENT_DATA.find(r => r.value === religiousCommitment)?.icon} ${religiousCommitment}` : 'اختر / Select'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowSmokingPicker(true)}>
              <Text style={styles.label}>التدخين / Smoking</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {smoking ? `${SMOKING_DATA.find(s => s.value === smoking)?.icon} ${SMOKING_DATA.find(s => s.value === smoking)?.label}` : 'اختر / Select'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowDrinkingPicker(true)}>
              <Text style={styles.label}>الكحول / Drinking</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {drinking ? `${DRINKING_DATA.find(d => d.value === drinking)?.icon} ${DRINKING_DATA.find(d => d.value === drinking)?.label}` : 'اختر / Select'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowHalalPicker(true)}>
              <Text style={styles.label}>الأكل الحلال / Halal Food</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {halalFood ? `${HALAL_FOOD_DATA.find(h => h.value === halalFood)?.icon} ${halalFood}` : 'اختر / Select'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          {gender === Gender.FEMALE && (
              <TouchableOpacity style={styles.pickerButton} onPress={() => setShowHijabPicker(true)}>
                  <Text style={styles.label}>الحجاب / Hijab</Text>
                  <View style={styles.pickerValue}>
                      <Text style={styles.valueText}>
                          {hijab ? `${HIJAB_DATA.find(h => h.value === hijab)?.icon} ${hijab}` : 'اختر / Select'}
                      </Text>
                      <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
                  </View>
              </TouchableOpacity>
          )}

          <Text style={styles.label}>حسن الخلق / Good Character (اختر أكثر من واحد)</Text>
          <View style={styles.chipsContainer}>
              {GOOD_CHARACTER_DATA.map((item) => {
                  const isSelected = selectedGoodCharacter.includes(item.value);
                  return (
                      <TouchableOpacity 
                          key={item.value} 
                          style={[styles.chip, isSelected && styles.chipSelected]}
                          onPress={() => toggleGoodCharacter(item.value)}
                      >
                          <Text style={styles.chipIcon}>{item.icon}</Text>
                          <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{item.label}</Text>
                      </TouchableOpacity>
                  );
              })}
          </View>

          <SmartPicker visible={showReligiousCommitmentPicker} onClose={() => setShowReligiousCommitmentPicker(false)} title="الالتزام الديني"
              items={RELIGIOUS_COMMITMENT_DATA} selectedValue={religiousCommitment} onSelect={setReligiousCommitment} />
          <SmartPicker visible={showSmokingPicker} onClose={() => setShowSmokingPicker(false)} title="التدخين"
              items={SMOKING_DATA} selectedValue={smoking} onSelect={setSmoking} />
          <SmartPicker visible={showDrinkingPicker} onClose={() => setShowDrinkingPicker(false)} title="الكحول"
              items={DRINKING_DATA} selectedValue={drinking} onSelect={setDrinking} />
          <SmartPicker visible={showHalalPicker} onClose={() => setShowHalalPicker(false)} title="الأكل الحلال"
              items={HALAL_FOOD_DATA} selectedValue={halalFood} onSelect={setHalalFood} />
          <SmartPicker visible={showHijabPicker} onClose={() => setShowHijabPicker(false)} title="الحجاب"
              items={HIJAB_DATA} selectedValue={hijab} onSelect={setHijab} />
      </View>
  );

  const renderPersonality = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>✨ الشخصية / Personality</Text>
          <Text style={styles.stepSubtitle}>أخبرنا عن شخصيتك</Text>
          
          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowPersonalityPicker(true)}>
              <Text style={styles.label}>نوع الشخصية / Personality Type</Text>
              <View style={styles.pickerValue}>
                  <Text style={styles.valueText}>
                      {PERSONALITY_DATA.find(p => p.value === personality)?.icon} {personality}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
              </View>
          </TouchableOpacity>

          <Text style={styles.label}>سمات الشخصية / Personality Traits (اختر حتى 6)</Text>
          <View style={styles.chipsContainer}>
              {PERSONALITY_TRAITS_DATA.map((item) => {
                  const isSelected = selectedPersonalityTraits.includes(item.value);
                  return (
                      <TouchableOpacity 
                          key={item.value} 
                          style={[styles.chip, isSelected && styles.chipSelected]}
                          onPress={() => togglePersonalityTrait(item.value)}
                      >
                          <Text style={styles.chipIcon}>{item.icon}</Text>
                          <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{item.label}</Text>
                      </TouchableOpacity>
                  );
              })}
          </View>
          <Text style={styles.selectedCount}>{selectedPersonalityTraits.length}/6 مختار</Text>

          <Text style={styles.label}>اللغات / Languages</Text>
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

          <Text style={styles.label}>نبذة عني / Bio</Text>
          <TextInput 
              style={[styles.input, styles.bioInput]} 
              placeholder="اكتب شيئاً عن نفسك... / Write something about yourself..." 
              value={bio} 
              onChangeText={setBio} 
              multiline 
              numberOfLines={4}
              maxLength={300}
          />
          <Text style={styles.charCount}>{bio.length}/300</Text>

          <SmartPicker visible={showPersonalityPicker} onClose={() => setShowPersonalityPicker(false)} title="نوع الشخصية"
              items={PERSONALITY_DATA} selectedValue={personality} onSelect={setPersonality} />
      </View>
  );

  const renderInterests = () => (
      <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>❤️ Interests</Text>
          <Text style={styles.stepSubtitle}>Select at least 3 things you love</Text>
          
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
          <Text style={styles.selectedCount}>{selectedInterests.length}/10 selected</Text>
      </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color="#000" />
            </TouchableOpacity>
            <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${((step + 1) / TOTAL_STEPS) * 100}%` }]} />
            </View>
            <Text style={styles.stepIndicator}>{step + 1}/{TOTAL_STEPS}</Text>
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {step === RegisterStep.BASIC_INFO && renderBasicInfo()}
                {step === RegisterStep.DOB && renderDOB()}
                {step === RegisterStep.LOCATION && renderLocation()}
                {step === RegisterStep.APPEARANCE && renderAppearance()}
                {step === RegisterStep.RELIGION && renderReligion()}
                {step === RegisterStep.MARITAL && renderMarital()}
                {step === RegisterStep.WORK && renderWork()}
                {step === RegisterStep.LIFESTYLE && renderLifestyle()}
                {step === RegisterStep.PERSONALITY && renderPersonality()}
                {step === RegisterStep.INTERESTS && renderInterests()}
                
                {error && <Text style={styles.errorText}>{error}</Text>}

                <TouchableOpacity 
                    style={[styles.button, loading && styles.buttonDisabled]} 
                    onPress={step === RegisterStep.INTERESTS ? handleSubmit : handleNext}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>
                        {loading ? "Processing..." : step === RegisterStep.INTERESTS ? "🎉 Finish Setup" : "Continue →"}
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
  stepIndicator: {
      marginLeft: 10,
      fontSize: 12,
      color: theme.colors.textSecondary,
      fontWeight: '600',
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
  bioInput: {
      height: 100,
      textAlignVertical: 'top',
  },
  charCount: {
      textAlign: 'right',
      color: theme.colors.textSecondary,
      fontSize: 12,
      marginTop: 4,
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
  dobRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
  },
  agePreview: {
      textAlign: 'center',
      marginTop: 20,
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.primary,
  },
  chipsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
      marginTop: 10,
  },
  chip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.backgroundSecondary,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 24,
      paddingHorizontal: 16,
      paddingVertical: 10,
      gap: 8,
  },
  chipSelected: {
      backgroundColor: theme.colors.primaryLight,
      borderColor: theme.colors.primary,
  },
  chipIcon: {
      fontSize: 18,
  },
  chipText: {
      fontSize: 14,
      color: theme.colors.text,
      fontWeight: '500',
  },
  chipTextSelected: {
      color: theme.colors.primary,
      fontWeight: 'bold',
  },
  selectedCount: {
      textAlign: 'center',
      marginTop: 16,
      fontSize: 14,
      color: theme.colors.textSecondary,
  },
});
