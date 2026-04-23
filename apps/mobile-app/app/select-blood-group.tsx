import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useApp } from "@/context/AppContext";
import { BloodGroup, BLOOD_GROUPS } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

export default function SelectBloodGroupScreen() {
  const colors = useColors();
  const { setSelectedBloodGroup } = useApp();
  const [selected, setSelected] = useState<BloodGroup | null>(null);

  function handleSelect(bg: BloodGroup) {
    Haptics.selectionAsync();
    setSelected(bg);
  }

  function handleFindHelp() {
    if (!selected) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedBloodGroup(selected);
    router.push("/results");
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.container, Platform.OS === "web" && styles.webContainer]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </TouchableOpacity>
          <View style={styles.titleCol}>
            <Text style={[styles.title, { color: colors.foreground }]}>Select Blood Group</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Choose the blood type you need
            </Text>
          </View>
        </View>

        <View style={styles.grid}>
          {BLOOD_GROUPS.map((bg) => {
            const isSelected = selected === bg;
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
                onPress={() => handleSelect(bg)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: isSelected ? "#fff" : colors.foreground },
                  ]}
                >
                  {bg}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[
            styles.findBtn,
            {
              backgroundColor: selected ? colors.primary : colors.muted,
              opacity: selected ? 1 : 0.6,
            },
          ]}
          onPress={handleFindHelp}
          disabled={!selected}
          activeOpacity={0.85}
        >
          <Feather name="search" size={20} color={selected ? "#fff" : colors.mutedForeground} />
          <Text
            style={[
              styles.findBtnText,
              { color: selected ? "#fff" : colors.mutedForeground },
            ]}
          >
            Find Help
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 32,
    gap: 32,
  },
  webContainer: {
    paddingTop: 87,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  backBtn: {
    marginTop: 2,
    padding: 4,
  },
  titleCol: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "center",
  },
  chip: {
    width: "22%",
    minWidth: 72,
    paddingVertical: 20,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  chipText: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.2,
  },
  findBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 14,
  },
  findBtnText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
});
