import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function DonorProfileScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { donors, updateDonorAvailability } = useApp();

  const donor = donors.find((d) => d.id === id);

  if (!donor) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
        <View style={styles.notFound}>
          <Feather name="user-x" size={40} color={colors.mutedForeground} />
          <Text style={[styles.notFoundText, { color: colors.mutedForeground }]}>Donor not found</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[styles.goBack, { color: colors.primary }]}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isFit = donor.healthStatus === "fit";
  const avatarBg = isFit ? colors.primary : colors.muted;
  const avatarTextColor = isFit ? "#fff" : colors.mutedForeground;

  function handleContact() {
    if (!isFit) {
      Alert.alert(
        "Donor Not Eligible",
        `${donor!.name} is currently not eligible for donation.`,
        [{ text: "OK" }]
      );
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Contact Donor", `Calling ${donor!.name}...\n${donor!.phone}`, [{ text: "OK" }]);
  }

  function handleToggleAvailability(value: boolean) {
    Haptics.selectionAsync();
    updateDonorAvailability(donor!.id, value);
  }

  function YesNo({ value, label }: { value: boolean; label: string }) {
    return (
      <View style={styles.yesNoRow}>
        <Text style={[styles.yesNoLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <View
          style={[
            styles.yesNoBadge,
            {
              backgroundColor: value ? colors.warningLight : colors.successLight,
              borderColor: value ? colors.warning + "55" : colors.success + "55",
            },
          ]}
        >
          <Text style={[styles.yesNoBadgeText, { color: value ? colors.warning : colors.success }]}>
            {value ? "Yes" : "No"}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.container, Platform.OS === "web" && styles.webContainer]}
        showsVerticalScrollIndicator={false}
      >
        {/* Nav */}
        <View style={styles.nav}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.navTitle, { color: colors.foreground }]}>Donor Profile</Text>
          <View style={{ width: 30 }} />
        </View>

        {/* Not eligible banner */}
        {!isFit && (
          <View style={[styles.warningBanner, { backgroundColor: colors.warningLight, borderColor: colors.warning + "55" }]}>
            <Feather name="alert-triangle" size={16} color={colors.warning} />
            <Text style={[styles.warningText, { color: colors.warning }]}>
              This donor is currently not eligible for donation
            </Text>
          </View>
        )}

        {/* Avatar */}
        <View style={styles.avatarArea}>
          <View style={[styles.avatar, { backgroundColor: avatarBg }]}>
            <Text style={[styles.avatarInitial, { color: avatarTextColor }]}>
              {donor.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.donorName, { color: isFit ? colors.foreground : colors.mutedForeground }]}>
            {donor.name}
          </Text>
          <Text style={[styles.donorMeta, { color: colors.mutedForeground }]}>
            {donor.age} yrs · {donor.gender}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: donor.available ? colors.successLight : colors.muted }]}>
            <View style={[styles.statusDot, { backgroundColor: donor.available ? colors.success : colors.mutedForeground }]} />
            <Text style={[styles.statusText, { color: donor.available ? colors.success : colors.mutedForeground }]}>
              {donor.available ? "Available" : "Unavailable"}
            </Text>
          </View>
        </View>

        {/* Stat cards */}
        <View style={styles.statRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Blood Group</Text>
            <Text style={[styles.statValue, { color: isFit ? colors.primary : colors.mutedForeground }]}>
              {donor.bloodGroup}
            </Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Distance</Text>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{donor.distance}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Last Donated</Text>
            <Text style={[styles.statValueSm, { color: colors.foreground }]}>{donor.lastDonation}</Text>
          </View>
        </View>

        {/* Health section */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Feather name="heart" size={15} color={isFit ? colors.primary : colors.mutedForeground} />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Health Profile</Text>
          </View>

          <View style={[styles.healthStatusRow, { backgroundColor: isFit ? colors.successLight : colors.warningLight, borderColor: isFit ? colors.success + "44" : colors.warning + "44" }]}>
            <Feather
              name={isFit ? "check-circle" : "x-circle"}
              size={18}
              color={isFit ? colors.success : colors.warning}
            />
            <Text style={[styles.healthStatusText, { color: isFit ? colors.success : colors.warning }]}>
              {isFit ? "Fit for donation" : "Not eligible"}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <YesNo value={donor.smokes} label="Smoker" />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <YesNo value={donor.drinks} label="Drinks Alcohol" />
        </View>

        {/* Contact info */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Feather name="info" size={15} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Contact Info</Text>
          </View>
          <View style={styles.infoRow}>
            <Feather name="phone" size={16} color={colors.primary} />
            <Text style={[styles.infoText, { color: colors.foreground }]}>{donor.phone}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.infoRow}>
            <Feather name="map-pin" size={16} color={colors.primary} />
            <Text style={[styles.infoText, { color: colors.foreground, flex: 1 }]}>{donor.address}</Text>
          </View>
        </View>

        {/* Availability toggle */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.toggleLabel, { color: colors.foreground }]}>Available to Donate</Text>
              <Text style={[styles.toggleSub, { color: colors.mutedForeground }]}>Toggle your current availability</Text>
            </View>
            <Switch
              value={donor.available}
              onValueChange={handleToggleAvailability}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Contact button */}
        <TouchableOpacity
          style={[
            styles.contactBtn,
            { backgroundColor: isFit ? colors.primary : colors.muted },
          ]}
          onPress={handleContact}
          activeOpacity={0.85}
        >
          <Feather name="phone-call" size={20} color={isFit ? "#fff" : colors.mutedForeground} />
          <Text style={[styles.contactBtnText, { color: isFit ? "#fff" : colors.mutedForeground }]}>
            {isFit ? "Contact Donor" : "Not Eligible for Donation"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 14,
  },
  webContainer: { paddingTop: 83 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  goBack: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  nav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: { padding: 4 },
  navTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  warningText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  avatarArea: { alignItems: "center", gap: 6, paddingVertical: 8 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarInitial: { fontSize: 36, fontFamily: "Inter_700Bold" },
  donorName: { fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: -0.3 },
  donorMeta: { fontSize: 14, fontFamily: "Inter_400Regular" },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 2,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  statRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statValueSm: { fontSize: 13, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  healthStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  healthStatusText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  divider: { height: 1, marginHorizontal: 16 },
  yesNoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  yesNoLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  yesNoBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  yesNoBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  infoText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  toggleLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  toggleSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  contactBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 14,
    marginTop: 4,
  },
  contactBtnText: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
});
