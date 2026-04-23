import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Image,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";

export default function EntryScreen() {
  const colors = useColors();

  function handleNeedBlood() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/select-blood-group?mode=need");
  }

  function handleDonate() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/register-donor");
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.container, Platform.OS === "web" && styles.webContainer]}>
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={require("../assets/images/icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={[styles.appName, { color: colors.primary }]}>BloodMS</Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
            Blood Management System
          </Text>
        </View>

        {/* Hero message */}
        <View style={styles.heroBox}>
          <Text style={[styles.heroTitle, { color: colors.foreground }]}>
            Every Second Counts
          </Text>
          <Text style={[styles.heroSub, { color: colors.mutedForeground }]}>
            Find compatible donors and hospitals near you in moments of emergency.
          </Text>
        </View>

        {/* Action buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
            onPress={handleNeedBlood}
            activeOpacity={0.85}
          >
            <Feather name="alert-circle" size={22} color="#fff" />
            <Text style={[styles.primaryBtnText, { color: colors.primaryForeground }]}>
              I Need Blood
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryBtn, { borderColor: colors.primary, backgroundColor: colors.secondary }]}
            onPress={handleDonate}
            activeOpacity={0.85}
          >
            <Feather name="heart" size={22} color={colors.primary} />
            <Text style={[styles.secondaryBtnText, { color: colors.primary }]}>
              I Want to Donate
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
    gap: 32,
  },
  webContainer: {
    paddingTop: 67,
    paddingBottom: 34,
  },
  header: {
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 22,
    marginBottom: 4,
  },
  appName: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  heroBox: {
    gap: 10,
  },
  heroTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    letterSpacing: -0.3,
  },
  heroSub: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  actions: {
    gap: 14,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 14,
  },
  primaryBtnText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 14,
    borderWidth: 2,
  },
  secondaryBtnText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
});
