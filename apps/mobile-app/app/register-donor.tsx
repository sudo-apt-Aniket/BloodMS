import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useApp } from "@/context/AppContext";
import { BloodGroup, BLOOD_GROUPS, Donor } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

export default function RegisterDonorScreen() {
  const colors = useColors();
  const { addDonor } = useApp();
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | null>(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [available, setAvailable] = useState(true);

  function handleSave() {
    if (!name.trim()) {
      Alert.alert("Missing Name", "Please enter your full name.");
      return;
    }
    if (!bloodGroup) {
      Alert.alert("Missing Blood Group", "Please select your blood group.");
      return;
    }
    if (!address.trim()) {
      Alert.alert("Missing Address", "Please enter your address so donors can find you.");
      return;
    }

    const newDonor: Donor = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: name.trim(),
      bloodGroup,
      distance: "< 1 km",
      available,
      phone: phone.trim() || "+91 98200 00000",
      address: address.trim(),
      coordinate: { latitude: 19.0760, longitude: 72.8777 },
    };

    addDonor(newDonor);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      "Registered!",
      `Thank you, ${newDonor.name}! You've been added as a ${bloodGroup} donor.`,
      [{ text: "Done", onPress: () => router.back() }]
    );
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.container, Platform.OS === "web" && styles.webContainer]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </TouchableOpacity>
          <View style={styles.titleCol}>
            <Text style={[styles.title, { color: colors.foreground }]}>Register as Donor</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Help someone in need
            </Text>
          </View>
        </View>

        {/* Name */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Full Name *</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={name}
            onChangeText={setName}
            placeholder="Enter your full name"
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="words"
          />
        </View>

        {/* Phone */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Phone Number</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={phone}
            onChangeText={setPhone}
            placeholder="+91 98200 00000"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="phone-pad"
          />
        </View>

        {/* Address */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Address *</Text>
          <TextInput
            style={[styles.input, styles.addressInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            value={address}
            onChangeText={setAddress}
            placeholder="e.g. 14, Linking Road, Bandra West, Mumbai"
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="words"
            multiline
            numberOfLines={2}
          />
        </View>

        {/* Blood group */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Blood Group *</Text>
          <View style={styles.grid}>
            {BLOOD_GROUPS.map((bg) => {
              const isSelected = bloodGroup === bg;
              return (
                <TouchableOpacity
                  key={bg}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.card,
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setBloodGroup(bg);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipText, { color: isSelected ? "#fff" : colors.foreground }]}>
                    {bg}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Availability toggle */}
        <View style={[styles.toggleRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.toggleInfo}>
            <Text style={[styles.toggleLabel, { color: colors.foreground }]}>Available to Donate Now</Text>
            <Text style={[styles.toggleSub, { color: colors.mutedForeground }]}>
              {available ? "You will appear in search results" : "You won't appear in search results"}
            </Text>
          </View>
          <Switch
            value={available}
            onValueChange={(v) => {
              Haptics.selectionAsync();
              setAvailable(v);
            }}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#fff"
          />
        </View>

        {/* Save button */}
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <Feather name="check-circle" size={20} color="#fff" />
          <Text style={styles.saveBtnText}>Register as Donor</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
    gap: 24,
  },
  webContainer: { paddingTop: 87 },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  backBtn: { marginTop: 2, padding: 4 },
  titleCol: { flex: 1, gap: 4 },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular" },
  field: { gap: 8 },
  label: { fontSize: 14, fontFamily: "Inter_500Medium" },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  addressInput: {
    minHeight: 72,
    textAlignVertical: "top",
    paddingTop: 14,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  chip: {
    width: "22%",
    minWidth: 68,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  chipText: { fontSize: 17, fontFamily: "Inter_700Bold" },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  toggleInfo: { flex: 1, gap: 2 },
  toggleLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  toggleSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 14,
    marginTop: 8,
  },
  saveBtnText: { color: "#fff", fontSize: 17, fontFamily: "Inter_600SemiBold" },
});
