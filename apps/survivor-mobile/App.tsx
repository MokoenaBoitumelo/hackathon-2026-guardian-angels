import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Screen = "login" | "home" | "panic" | "help" | "check" | "shelters" | "weather";

const colors = {
  ink: "#17352A",
  green: "#1F7A54",
  pale: "#EEF5F0",
  coral: "#C85A42",
  gold: "#F1C75B",
  paper: "#FCFCF8",
  white: "#FFFFFF",
};

const supportPlaces = [
  { name: "POWA (People Opposing Women Abuse)", detail: "Counseling and shelter support", phone: "0116424345", address: "Sunnyside Office Park, Parktown, Johannesburg" },
  { name: "SADAG Mental Health Line", detail: "24-hour emotional support and referrals", phone: "0800121314", address: "National helpline serving Johannesburg and South Africa" },
  { name: "LifeLine Johannesburg", detail: "Confidential counseling and crisis support", phone: "0861454545", address: "Johannesburg and surrounding Gauteng areas" },
];

const shelters = [
  { name: "Soweto Safe House", address: "Soweto, Johannesburg", status: "Demo: 3 beds available", distance: "Johannesburg", phone: "0119331234" },
  { name: "POWA Support Centre", address: "Parktown, Johannesburg", status: "Demo: 5 spaces available", distance: "Johannesburg", phone: "0116424345" },
  { name: "Johannesburg Crisis Shelter", address: "Johannesburg CBD", status: "Demo: 2 beds available", distance: "Johannesburg", phone: "0800555555" },
];

export default function App() {
  const [screen, setScreen] = useState<Screen>("login");

  if (screen === "weather") return <WeatherScreen onBack={() => setScreen("login")} />;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      {screen === "login" && <LoginScreen onContinue={() => setScreen("home")} />}
      {screen !== "login" && (
        <>
          <Header title={screenTitle(screen)} onBack={() => setScreen("home")} onLeave={() => setScreen("weather")} />
          <ScrollView contentContainerStyle={styles.content}>
            {screen === "home" && <HomeScreen onNavigate={setScreen} />}
            {screen === "panic" && <PanicScreen />}
            {screen === "help" && <PsychHelpScreen />}
            {screen === "check" && <SafetyCheckScreen />}
            {screen === "shelters" && <SheltersScreen />}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

function screenTitle(screen: Screen) {
  return {
    panic: "Panic button guide",
    help: "Psychological help",
    check: "Safety & scam check",
    shelters: "Safe places",
    home: "Moya",
  }[screen as "panic" | "help" | "check" | "shelters" | "home"];
}

function LoginScreen({ onContinue }: { onContinue: () => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    if (pin === "2580") {
      setError("");
      onContinue();
    } else {
      setError("Use demo PIN 2580");
    }
  };

  return (
    <View style={styles.loginWrap}>
      <View style={styles.brandMark}><Text style={styles.brandMarkText}>M</Text></View>
      <Text style={styles.brand}>MOYA</Text>
      <Text style={styles.loginTitle}>Private support check-in</Text>
      <Text style={styles.loginSub}>Demo access only. Do not enter real personal information.</Text>
      <TextInput
        value={pin}
        onChangeText={setPin}
        secureTextEntry
        keyboardType="number-pad"
        maxLength={4}
        placeholder="Demo PIN"
        placeholderTextColor="#7A887F"
        style={styles.pinInput}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.primaryButton} onPress={submit}><Text style={styles.primaryButtonText}>Continue safely</Text></Pressable>
    </View>
  );
}

function Header({ title, onBack, onLeave }: { title: string; onBack: () => void; onLeave: () => void }) {
  return (
    <View style={styles.header}>
      <Pressable onPress={onBack} hitSlop={12}><Text style={styles.headerLink}>Back</Text></Pressable>
      <Text style={styles.headerTitle}>{title}</Text>
      <Pressable onPress={onLeave} hitSlop={12}><Text style={styles.leaveLink}>Leave</Text></Pressable>
    </View>
  );
}

function HomeScreen({ onNavigate }: { onNavigate: (screen: Screen) => void }) {
  const actions = [
    { screen: "panic" as Screen, number: "01", title: "Panic button", detail: "Learn the emergency trigger step by step", color: colors.coral },
    { screen: "help" as Screen, number: "02", title: "Psychological help", detail: "Counseling and crisis support nearby", color: "#4F7A68" },
    { screen: "check" as Screen, number: "03", title: "Safety & scam check", detail: "Check a place or inspect a job post image", color: "#55758C" },
    { screen: "shelters" as Screen, number: "04", title: "Safe places", detail: "Find shelters and verified support centres", color: "#A56D35" },
  ];

  return (
    <>
      <Text style={styles.eyebrow}>SURVIVOR SUPPORT</Text>
      <Text style={styles.homeTitle}>What do you need today?</Text>
      <View style={styles.actionGrid}>
        {actions.map((action) => (
          <Pressable key={action.screen} style={({ pressed }) => [styles.actionCard, { backgroundColor: action.color, opacity: pressed ? 0.86 : 1 }]} onPress={() => onNavigate(action.screen)}>
            <Text style={styles.actionNumber}>{action.number}</Text>
            <View>
              <Text style={styles.actionTitle}>{action.title}</Text>
              <Text style={styles.actionDetail}>{action.detail}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </>
  );
}

function PanicScreen() {
  const [step, setStep] = useState(0);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [saved, setSaved] = useState(false);
  const steps = [
    "Allow Moya to use your location. Location is only requested for an emergency alert.",
    "Press the side or switch button twice to activate Moya.",
    "Then press the button three times to alert your emergency contact, the police and an ambulance.",
    "Keep the phone discreet and follow the emergency instructions shown in Moya.",
  ];

  useEffect(() => {
    AsyncStorage.getItem("moya-emergency-contact").then((value) => {
      if (!value) return;
      const contact = JSON.parse(value) as { name: string; phone: string };
      setContactName(contact.name || "");
      setContactPhone(contact.phone || "");
    }).catch(() => undefined);
  }, []);

  const saveContact = async () => {
    if (!contactName.trim() || !contactPhone.trim()) {
      Alert.alert("Add both details", "Enter a contact name and phone number.");
      return;
    }
    await AsyncStorage.setItem("moya-emergency-contact", JSON.stringify({ name: contactName.trim(), phone: contactPhone.trim() }));
    setSaved(true);
  };

  return (
    <>
      <Text style={styles.sectionIntro}>Learn the emergency sequence. No real alert is sent in this demo.</Text>
      <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${((step + 1) / steps.length) * 100}%` }]} /></View>
      <View style={styles.lessonCard}>
        <Text style={styles.lessonStep}>STEP {step + 1} OF {steps.length}</Text>
        <Text style={styles.lessonText}>{steps[step]}</Text>
      </View>
      <View style={styles.row}>
        <Pressable disabled={step === 0} style={[styles.secondaryButton, step === 0 && styles.disabled]} onPress={() => setStep(step - 1)}><Text style={styles.secondaryButtonText}>Previous</Text></Pressable>
        {step < steps.length - 1 ? (
          <Pressable style={styles.primaryButtonSmall} onPress={() => setStep(step + 1)}><Text style={styles.primaryButtonText}>Next</Text></Pressable>
        ) : (
          <Pressable style={[styles.primaryButtonSmall, { backgroundColor: colors.coral }]} onPress={() => Alert.alert("Practice complete", "No emergency services or contacts were notified.")}><Text style={styles.primaryButtonText}>Finish</Text></Pressable>
        )}
      </View>

      <View style={styles.contactCard}>
        <Text style={styles.sectionTitle}>Emergency contact</Text>
        <Text style={styles.sectionIntro}>Saved privately on this device for future emergency alerts.</Text>
        <TextInput value={contactName} onChangeText={(text) => { setContactName(text); setSaved(false); }} placeholder="Contact name" placeholderTextColor="#7A887F" style={styles.textInput} />
        <TextInput value={contactPhone} onChangeText={(text) => { setContactPhone(text); setSaved(false); }} placeholder="Phone number" placeholderTextColor="#7A887F" keyboardType="phone-pad" style={[styles.textInput, { marginTop: 10 }]} />
        {saved ? <Text style={styles.savedText}>Contact saved on this device.</Text> : null}
        <Pressable style={styles.primaryButtonSmallWide} onPress={saveContact}><Text style={styles.primaryButtonText}>Save emergency contact</Text></Pressable>
      </View>

      <View style={styles.warningCard}><Text style={styles.warningTitle}>Important</Text><Text style={styles.bodyText}>A normal app cannot reliably intercept the physical power/switch button. This guide is a planned production flow; the current prototype uses its in-app trigger.</Text></View>
    </>
  );
}

function PsychHelpScreen() {
  return (
    <>
      <Text style={styles.sectionIntro}>Confidential support options. Calling from a shared phone can expose your history.</Text>
      {supportPlaces.map((place) => (
        <View key={place.name} style={styles.listCard}>
          <Text style={styles.cardTitle}>{place.name}</Text>
          <Text style={styles.cardDetail}>{place.detail}</Text>
          <Text style={styles.detailLabel}>LOCATION</Text>
          <Text style={styles.cardDetail}>{place.address}</Text>
          <View style={styles.actionRow}>
            <Pressable style={styles.callButton} onPress={() => Linking.openURL(`tel:${place.phone}`)}><Text style={styles.callButtonText}>Call {place.phone}</Text></Pressable>
            <Pressable style={styles.mapButton} onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.address)}`)}><Text style={styles.mapButtonText}>Map</Text></Pressable>
          </View>
        </View>
      ))}
      <View style={styles.warningCard}><Text style={styles.warningTitle}>Privacy reminder</Text><Text style={styles.bodyText}>Use private browsing and clear call history where it is safe to do so. This demo does not verify current availability.</Text></View>
    </>
  );
}

function SafetyCheckScreen() {
  const [locationName, setLocationName] = useState("");
  const [locationResult, setLocationResult] = useState("");
  const [locationChecking, setLocationChecking] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageResult, setImageResult] = useState("");

  const checkLocation = async () => {
    const address = locationName.trim();
    if (!address) {
      setLocationResult("Enter a South African place name or address first.");
      return;
    }

    setLocationChecking(true);
    setLocationResult("");
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&countrycodes=za&q=${encodeURIComponent(address)}`, {
        headers: { "Accept-Language": "en-ZA", "User-Agent": "Moya-Safety-Prototype/1.0" },
      });
      const results = await response.json() as Array<{ display_name: string; lat: string; lon: string; type?: string; importance?: number }>;

      if (!results.length) {
        setLocationResult("No match found. Check the spelling, suburb and province. Do not travel until the address is confirmed.");
        return;
      }

      const confirmed = results[0];
      const weakMatch = Number(confirmed.importance || 0) < 0.35;
      setLocationResult(`Address found: ${confirmed.display_name}\nType: ${confirmed.type || "place"}\nMap point: ${confirmed.lat}, ${confirmed.lon}${weakMatch ? "\nLow-confidence match - verify the exact street number and suburb before travelling." : "\nThe address exists on the map; this does not prove that the location or person is safe."}`);
    } catch (_error) {
      setLocationResult("The address service could not be reached. Check your internet connection and try again.");
    } finally {
      setLocationChecking(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.7 });
    if (result.canceled) return;
    setImageUri(result.assets[0].uri);
    setImageResult("Image received. For this demo, any image is treated as an unverified post. Check the sender, address, fee requests, spelling and official domain before replying.");
  };

  return (
    <>
      <Text style={styles.sectionTitle}>Location check</Text>
      <TextInput value={locationName} onChangeText={setLocationName} placeholder="Enter place name or address" placeholderTextColor="#7A887F" style={styles.textInput} />
      <Pressable disabled={locationChecking} style={[styles.primaryButtonSmallWide, locationChecking && styles.disabled]} onPress={checkLocation}><Text style={styles.primaryButtonText}>{locationChecking ? "Checking address..." : "Check location"}</Text></Pressable>
      {locationResult ? <View style={styles.resultCard}><Text style={styles.resultText}>{locationResult}</Text></View> : null}

      <Text style={[styles.sectionTitle, { marginTop: 28 }]}>Job-post image check</Text>
      <Text style={styles.sectionIntro}>Upload a screenshot or photo. This demo does not perform OCR or verify the advertiser.</Text>
      <Pressable style={styles.uploadButton} onPress={pickImage}><Text style={styles.uploadButtonText}>Choose image</Text></Pressable>
      {imageUri ? <Image source={{ uri: imageUri }} style={styles.preview} resizeMode="cover" /> : null}
      {imageResult ? <View style={styles.resultCard}><Text style={styles.resultText}>{imageResult}</Text></View> : null}
    </>
  );
}

function SheltersScreen() {
  const [nearby, setNearby] = useState(false);

  const locate = async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    setNearby(permission.granted);
  };

  return (
    <>
      <View style={styles.locationRow}>
        <View><Text style={styles.sectionTitle}>Support spaces</Text><Text style={styles.sectionIntro}>{nearby ? "Demo locations near Johannesburg" : "Synthetic capacity data"}</Text></View>
        <Pressable style={styles.smallButton} onPress={locate}><Text style={styles.smallButtonText}>Use location</Text></Pressable>
      </View>
      {shelters.map((shelter) => (
        <View key={shelter.name} style={styles.listCard}>
          <View style={styles.shelterTop}><Text style={styles.cardTitle}>{shelter.name}</Text><Text style={styles.distance}>{shelter.distance}</Text></View>
          <Text style={styles.detailLabel}>LOCATION</Text>
          <Text style={styles.cardDetail}>{shelter.address}</Text>
          <Text style={styles.capacity}>{shelter.status}</Text>
          <View style={styles.actionRow}>
            <Pressable style={styles.callButton} onPress={() => Linking.openURL(`tel:${shelter.phone}`)}><Text style={styles.callButtonText}>Call {shelter.phone}</Text></Pressable>
            <Pressable style={styles.mapButton} onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shelter.address)}`)}><Text style={styles.mapButtonText}>Map</Text></Pressable>
          </View>
        </View>
      ))}
      <View style={styles.warningCard}><Text style={styles.warningTitle}>Before travelling</Text><Text style={styles.bodyText}>Call or confirm access first. These are demo providers and not live verified listings.</Text></View>
    </>
  );
}

function WeatherScreen({ onBack }: { onBack: () => void }) {
  return (
    <SafeAreaView style={styles.weatherSafe}>
      <View style={styles.weatherWrap}>
        <Text style={styles.weatherPlace}>Johannesburg</Text>
        <Text style={styles.weatherTemp}>24 deg</Text>
        <Text style={styles.weatherText}>Partly cloudy</Text>
        <View style={styles.weatherDivider} />
        <View style={styles.weatherRow}><Text style={styles.weatherLabel}>Tomorrow</Text><Text style={styles.weatherValue}>26 deg  /  sunny</Text></View>
        <View style={styles.weatherRow}><Text style={styles.weatherLabel}>Friday</Text><Text style={styles.weatherValue}>22 deg  /  showers</Text></View>
        <Pressable style={styles.weatherBack} onPress={onBack}><Text style={styles.weatherBackText}>Open Moya</Text></Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  loginWrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28, backgroundColor: colors.paper },
  brandMark: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  brandMarkText: { color: colors.gold, fontSize: 30, fontWeight: "800" },
  brand: { color: colors.ink, fontSize: 20, fontWeight: "900", letterSpacing: 4, marginBottom: 38 },
  loginTitle: { color: colors.ink, fontSize: 28, fontWeight: "800", marginBottom: 8 },
  loginSub: { color: "#68766E", textAlign: "center", lineHeight: 21, marginBottom: 24 },
  pinInput: { width: "100%", maxWidth: 380, height: 58, borderWidth: 1, borderColor: "#C9D2CC", borderRadius: 8, paddingHorizontal: 18, backgroundColor: colors.white, textAlign: "center", fontSize: 20, color: colors.ink },
  error: { color: colors.coral, marginTop: 10 },
  primaryButton: { width: "100%", maxWidth: 380, height: 54, borderRadius: 8, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center", marginTop: 18 },
  primaryButtonSmall: { flex: 1, height: 52, borderRadius: 8, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center", marginLeft: 8 },
  primaryButtonSmallWide: { height: 52, borderRadius: 8, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center", marginTop: 10 },
  primaryButtonText: { color: colors.white, fontSize: 16, fontWeight: "700" },
  header: { height: 64, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: "#DDE5DF" },
  headerTitle: { color: colors.ink, fontSize: 17, fontWeight: "800" },
  headerLink: { color: "#607067", fontSize: 15 },
  leaveLink: { color: colors.coral, fontSize: 15, fontWeight: "700" },
  content: { padding: 18, paddingBottom: 40 },
  eyebrow: { color: colors.green, fontSize: 12, fontWeight: "800", marginBottom: 8 },
  homeTitle: { color: colors.ink, fontSize: 30, fontWeight: "800", lineHeight: 36, marginBottom: 20 },
  actionGrid: { gap: 10 },
  actionCard: { minHeight: 112, borderRadius: 8, padding: 16, flexDirection: "row", alignItems: "flex-end", gap: 14 },
  actionNumber: { color: "rgba(255,255,255,0.65)", fontSize: 12, fontWeight: "800", alignSelf: "flex-start" },
  actionTitle: { color: colors.white, fontSize: 20, fontWeight: "800", marginBottom: 5 },
  actionDetail: { color: "rgba(255,255,255,0.82)", fontSize: 14, lineHeight: 20, maxWidth: 260 },
  emergencyNote: { marginTop: 18, borderLeftWidth: 4, borderLeftColor: colors.coral, backgroundColor: "#F7ECE8", padding: 14 },
  emergencyNoteTitle: { color: "#7A382A", fontWeight: "800", marginBottom: 4 },
  emergencyNoteText: { color: "#70483D", lineHeight: 20 },
  sectionIntro: { color: "#68766E", lineHeight: 21, marginBottom: 16 },
  progressTrack: { height: 7, backgroundColor: "#DCE6DF", borderRadius: 4, overflow: "hidden", marginBottom: 18 },
  progressFill: { height: 7, backgroundColor: colors.green },
  lessonCard: { minHeight: 190, borderRadius: 8, backgroundColor: colors.ink, padding: 22, justifyContent: "center" },
  lessonStep: { color: colors.gold, fontSize: 12, fontWeight: "800", marginBottom: 14 },
  lessonText: { color: colors.white, fontSize: 24, fontWeight: "700", lineHeight: 32 },
  row: { flexDirection: "row", marginTop: 14 },
  secondaryButton: { flex: 1, height: 52, borderRadius: 8, borderWidth: 1, borderColor: "#BEC9C2", alignItems: "center", justifyContent: "center", marginRight: 8 },
  secondaryButtonText: { color: colors.ink, fontWeight: "700" },
  disabled: { opacity: 0.35 },
  contactCard: { marginTop: 18, backgroundColor: "#FFFDF7", borderWidth: 1, borderColor: "#E3DDBF", borderRadius: 12, padding: 16 },
  savedText: { color: colors.green, fontWeight: "800", marginTop: 10 },
  warningCard: { marginTop: 18, backgroundColor: "#F2F1E6", borderRadius: 8, padding: 16 },
  warningTitle: { color: colors.ink, fontWeight: "800", marginBottom: 6 },
  bodyText: { color: "#5E685F", lineHeight: 20 },
  listCard: { backgroundColor: colors.white, borderWidth: 1, borderColor: "#DEE5E0", borderRadius: 8, padding: 16, marginBottom: 10 },
  cardTitle: { color: colors.ink, fontSize: 17, fontWeight: "800", marginBottom: 5 },
  cardDetail: { color: "#69756E", lineHeight: 20, marginBottom: 12 },
  detailLabel: { color: "#87958D", fontSize: 11, fontWeight: "800", marginBottom: 4 },
  actionRow: { flexDirection: "row", gap: 8, marginTop: 4 },
  callButton: { flex: 1, height: 44, borderRadius: 7, backgroundColor: colors.pale, alignItems: "center", justifyContent: "center" },
  callButtonText: { color: colors.green, fontWeight: "800" },
  mapButton: { width: 78, height: 44, borderRadius: 7, borderWidth: 1, borderColor: "#BCD0C4", alignItems: "center", justifyContent: "center" },
  mapButtonText: { color: colors.ink, fontWeight: "800" },
  sectionTitle: { color: colors.ink, fontSize: 21, fontWeight: "800", marginBottom: 10 },
  textInput: { height: 54, borderWidth: 1, borderColor: "#C9D2CC", borderRadius: 8, paddingHorizontal: 14, backgroundColor: colors.white, color: colors.ink },
  resultCard: { backgroundColor: colors.pale, borderLeftWidth: 4, borderLeftColor: colors.green, borderRadius: 6, padding: 14, marginTop: 12 },
  resultText: { color: colors.ink, lineHeight: 21 },
  uploadButton: { height: 54, borderWidth: 1, borderColor: colors.ink, borderRadius: 8, alignItems: "center", justifyContent: "center", borderStyle: "dashed" },
  uploadButtonText: { color: colors.ink, fontWeight: "800" },
  preview: { width: "100%", height: 220, borderRadius: 8, marginTop: 12 },
  locationRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  smallButton: { backgroundColor: colors.pale, borderRadius: 7, paddingHorizontal: 12, height: 40, justifyContent: "center" },
  smallButtonText: { color: colors.green, fontWeight: "800", fontSize: 12 },
  shelterTop: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  distance: { color: colors.coral, fontSize: 12, fontWeight: "800" },
  capacity: { color: colors.green, fontWeight: "800" },
  weatherSafe: { flex: 1, backgroundColor: "#DDE8ED" },
  weatherWrap: { flex: 1, padding: 28, paddingTop: 80 },
  weatherPlace: { color: "#48606B", fontSize: 20, fontWeight: "700" },
  weatherTemp: { color: "#263D48", fontSize: 74, fontWeight: "300", marginTop: 12 },
  weatherText: { color: "#48606B", fontSize: 18, marginBottom: 36 },
  weatherDivider: { height: 1, backgroundColor: "#BECFD7", marginBottom: 12 },
  weatherRow: { height: 48, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#BECFD7" },
  weatherLabel: { color: "#48606B" },
  weatherValue: { color: "#263D48", fontWeight: "700" },
  weatherBack: { marginTop: 44, alignSelf: "flex-start", paddingVertical: 10, opacity: 0.5 },
  weatherBackText: { color: "#48606B", fontSize: 12 },
});
