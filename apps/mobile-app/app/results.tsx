import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT } from "@/components/MapViewShim";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { Donor, Hospital, MOCK_HOSPITALS } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";
import { isCompatible, isExactMatch } from "@/utils/bloodCompatibility";

const MUMBAI_CENTER = {
  latitude: 19.0760,
  longitude: 72.8777,
  latitudeDelta: 0.18,
  longitudeDelta: 0.18,
};

const NEAREST_PIN_COLOR = "#F59E0B";
const COMPATIBLE_PIN_COLOR = "#3B82F6";

type MatchType = "exact" | "compatible";
type EnrichedDonor = Donor & { matchType: MatchType };

function parseKm(dist: string): number {
  if (dist.startsWith("<")) return 0.5;
  const m = dist.match(/[\d.]+/);
  return m ? parseFloat(m[0]) : 999;
}

export default function ResultsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { selectedBloodGroup, donors } = useApp();
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationDenied, setLocationDenied] = useState(false);
  const [isSearching, setIsSearching] = useState(true);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsSearching(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") { setLocationDenied(true); return; }
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
        setUserLocation(coords);
        mapRef.current?.animateToRegion({ ...coords, latitudeDelta: 0.08, longitudeDelta: 0.08 }, 800);
      } catch {}
    })();
  }, []);

  function handleCenterOnMe() {
    if (!userLocation) {
      if (locationDenied) Alert.alert("Location Denied", "Please enable location permission in your device settings.", [{ text: "OK" }]);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    mapRef.current?.animateToRegion({ ...userLocation, latitudeDelta: 0.04, longitudeDelta: 0.04 }, 600);
  }

  const filteredDonors = useMemo<EnrichedDonor[]>(() => {
    const eligible = donors.filter((d) => d.available && d.healthStatus === "fit");

    if (!selectedBloodGroup) {
      return eligible
        .map((d) => ({ ...d, matchType: "exact" as MatchType }))
        .sort((a, b) => parseKm(a.distance) - parseKm(b.distance));
    }

    const matched = eligible
      .filter((d) => isCompatible(d.bloodGroup, selectedBloodGroup))
      .map((d) => ({
        ...d,
        matchType: isExactMatch(d.bloodGroup, selectedBloodGroup) ? ("exact" as MatchType) : ("compatible" as MatchType),
      }));

    return matched.sort((a, b) => {
      if (a.matchType === "exact" && b.matchType !== "exact") return -1;
      if (a.matchType !== "exact" && b.matchType === "exact") return 1;
      return parseKm(a.distance) - parseKm(b.distance);
    });
  }, [donors, selectedBloodGroup]);

  const nearestDonor = filteredDonors[0] ?? null;
  const exactCount = filteredDonors.filter((d) => d.matchType === "exact").length;
  const compatibleCount = filteredDonors.filter((d) => d.matchType === "compatible").length;

  const filteredHospitals = useMemo(() => {
    if (!selectedBloodGroup) return MOCK_HOSPITALS;
    return MOCK_HOSPITALS.filter((h) => (h.bloodGroups[selectedBloodGroup] ?? 0) > 0);
  }, [selectedBloodGroup]);

  function markerColor(item: EnrichedDonor): string {
    if (item.id === nearestDonor?.id) return NEAREST_PIN_COLOR;
    if (item.matchType === "compatible") return COMPATIBLE_PIN_COLOR;
    return colors.mapDonor;
  }

  function handleContact(donor: Donor) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Contact Donor", `Calling ${donor.name}...\n${donor.phone}`, [{ text: "OK" }]);
  }

  function handleDonorPress(donor: Donor) {
    setSelectedDonor(donor);
    mapRef.current?.animateToRegion(
      { latitude: donor.coordinate.latitude, longitude: donor.coordinate.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 },
      600
    );
  }

  function handleHospitalContact(hospital: Hospital) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(hospital.name, `${hospital.address}\n\nContacting blood bank...`, [{ text: "OK" }]);
  }

  function stockColor(units: number) {
    if (units >= 10) return colors.success;
    if (units >= 5) return colors.warning;
    return colors.destructive;
  }

  function stockLabel(units: number) {
    if (units >= 10) return "High";
    if (units >= 5) return "Low";
    return "Critical";
  }

  const renderDonorCard = (item: EnrichedDonor) => {
    const isSelected = selectedDonor?.id === item.id;
    const isNearest = nearestDonor?.id === item.id;
    const exact = item.matchType === "exact";

    const accentColor = isNearest
      ? NEAREST_PIN_COLOR
      : exact
      ? colors.mapDonor
      : COMPATIBLE_PIN_COLOR;

    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: isNearest ? NEAREST_PIN_COLOR : isSelected ? colors.primary : colors.border,
            borderWidth: isNearest || isSelected ? 2 : 1,
          },
        ]}
        onPress={() => handleDonorPress(item)}
        activeOpacity={0.85}
      >
        {/* Top row: nearest + match type badges */}
        {(isNearest || true) && (
          <View style={styles.badgeRow}>
            {isNearest && (
              <View style={[styles.badge, { backgroundColor: NEAREST_PIN_COLOR }]}>
                <Feather name="star" size={10} color="#fff" />
                <Text style={styles.badgeText}>Nearest</Text>
              </View>
            )}
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: exact ? colors.successLight : "#EFF6FF",
                  borderWidth: 1,
                  borderColor: exact ? colors.success + "44" : COMPATIBLE_PIN_COLOR + "44",
                },
              ]}
            >
              <View style={[styles.badgeDot, { backgroundColor: exact ? colors.success : COMPATIBLE_PIN_COLOR }]} />
              <Text style={[styles.matchText, { color: exact ? colors.success : COMPATIBLE_PIN_COLOR }]}>
                {exact ? "Exact Match" : "Compatible"}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.donorRow}>
          <View style={[styles.bloodBadge, { backgroundColor: exact ? colors.accent : "#EFF6FF" }]}>
            <Text style={[styles.bloodBadgeText, { color: accentColor }]}>{item.bloodGroup}</Text>
          </View>
          <View style={styles.donorInfo}>
            <TouchableOpacity onPress={() => router.push(`/donor/${item.id}`)}>
              <Text style={[styles.donorName, { color: colors.foreground }]}>{item.name}</Text>
            </TouchableOpacity>
            <View style={styles.metaRow}>
              <Feather name="map-pin" size={12} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{item.distance} away</Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: accentColor }]}
            onPress={() => handleContact(item)}
            activeOpacity={0.8}
          >
            <Feather name="phone" size={14} color="#fff" />
            <Text style={styles.actionBtnText}>Contact</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHospitalCard = (item: Hospital) => {
    const units = selectedBloodGroup ? (item.bloodGroups[selectedBloodGroup] ?? 0) : null;
    const sc = units !== null ? stockColor(units) : colors.success;
    const sl = units !== null ? stockLabel(units) : null;

    return (
      <View key={item.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
        <View style={styles.hospitalRow}>
          <View style={[styles.hospitalIcon, { backgroundColor: colors.accent }]}>
            <Feather name="activity" size={20} color={colors.primary} />
          </View>
          <View style={styles.hospitalInfo}>
            <Text style={[styles.hospitalName, { color: colors.foreground }]} numberOfLines={1}>{item.name}</Text>
            <View style={styles.metaRow}>
              <Feather name="map-pin" size={12} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]} numberOfLines={1}>
                {item.address.split(",").slice(-2).join(",").trim()}
              </Text>
            </View>
          </View>
        </View>
        {units !== null && (
          <View style={[styles.stockRow, { borderTopColor: colors.border }]}>
            <View style={[styles.stockPill, { backgroundColor: sc + "22", borderColor: sc + "55" }]}>
              <View style={[styles.stockDot, { backgroundColor: sc }]} />
              <Text style={[styles.stockPillText, { color: sc }]}>{sl}</Text>
            </View>
            <Text style={[styles.stockUnits, { color: colors.foreground }]}>
              <Text style={{ fontFamily: "Inter_700Bold", color: colors.primary }}>{selectedBloodGroup}</Text>
              {"  "}
              <Text style={{ fontFamily: "Inter_700Bold" }}>{units}</Text>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}> units available</Text>
            </Text>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.primary }]}
              onPress={() => handleHospitalContact(item)}
              activeOpacity={0.8}
            >
              <Feather name="phone" size={14} color="#fff" />
              <Text style={styles.actionBtnText}>Call</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  if (isSearching) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 67 + 12 : insets.top + 12 }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>
              {selectedBloodGroup ? `${selectedBloodGroup} Blood Search` : "All Available"}
            </Text>
          </View>
        </View>
        <View style={styles.loadingBody}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingTitle, { color: colors.foreground }]}>Searching nearby donors...</Text>
          <Text style={[styles.loadingSubtitle, { color: colors.mutedForeground }]}>
            Checking compatibility across Mumbai
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? 67 + 12 : insets.top + 12 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            {selectedBloodGroup ? `${selectedBloodGroup} Blood Search` : "All Available"}
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            {exactCount} exact · {compatibleCount} compatible · {filteredHospitals.length} hospitals
          </Text>
        </View>
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          provider={PROVIDER_DEFAULT}
          initialRegion={MUMBAI_CENTER}
          showsUserLocation={Platform.OS !== "web"}
          showsMyLocationButton={false}
        >
          {filteredDonors.map((donor) => (
            <Marker
              key={donor.id}
              coordinate={donor.coordinate}
              title={donor.name}
              description={`${donor.bloodGroup} · ${donor.matchType === "exact" ? "Exact Match" : "Compatible"} · ${donor.distance}`}
              pinColor={markerColor(donor)}
              onPress={() => handleDonorPress(donor)}
            />
          ))}
          {filteredHospitals.map((hospital) => (
            <Marker
              key={hospital.id}
              coordinate={hospital.coordinate}
              title={hospital.name}
              description={hospital.address}
              pinColor={colors.mapHospital}
            />
          ))}
        </MapView>

        {/* Legend */}
        <View style={[styles.legend, { backgroundColor: colors.card }]}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: NEAREST_PIN_COLOR }]} />
            <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Nearest</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.mapDonor }]} />
            <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Exact</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: COMPATIBLE_PIN_COLOR }]} />
            <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Compatible</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.mapHospital }]} />
            <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Hospital</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.myLocationBtn, { backgroundColor: colors.card, borderColor: colors.border, opacity: userLocation ? 1 : 0.5 }]}
          onPress={handleCenterOnMe}
          activeOpacity={0.8}
        >
          <Feather name="crosshair" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* List */}
      <ScrollView
        style={styles.listContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : 20 }}
      >
        {/* Summary */}
        <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.summaryItem}>
            <Feather name="check-circle" size={16} color={colors.success} />
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>{exactCount}</Text>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>exact</Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Feather name="shuffle" size={16} color={COMPATIBLE_PIN_COLOR} />
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>{compatibleCount}</Text>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>compatible</Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Feather name="navigation" size={16} color={NEAREST_PIN_COLOR} />
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {nearestDonor ? nearestDonor.distance : "—"}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>nearest</Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Feather name="activity" size={16} color={colors.primary} />
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>{filteredHospitals.length}</Text>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>hospitals</Text>
          </View>
        </View>

        {/* Donors */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Available Donors</Text>
        {filteredDonors.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="users" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No compatible donors found for {selectedBloodGroup}
            </Text>
          </View>
        ) : (
          <View style={{ gap: 10, marginBottom: 24 }}>
            {filteredDonors.map(renderDonorCard)}
          </View>
        )}

        {/* Hospitals */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Hospitals with Stock</Text>
        {filteredHospitals.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="activity" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No hospitals have {selectedBloodGroup} in stock
            </Text>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {filteredHospitals.map(renderHospitalCard)}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loadingBody: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, paddingHorizontal: 32 },
  loadingTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  loadingSubtitle: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 12 },
  backBtn: { padding: 4 },
  headerInfo: { flex: 1, gap: 2 },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  headerSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  mapContainer: { height: 240 },
  legend: {
    position: "absolute",
    bottom: 10,
    right: 52,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: "row",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot: { width: 9, height: 9, borderRadius: 5 },
  legendText: { fontSize: 10, fontFamily: "Inter_400Regular" },
  myLocationBtn: {
    position: "absolute",
    bottom: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 4,
  },
  listContainer: { flex: 1, paddingHorizontal: 16, paddingTop: 14 },
  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    marginBottom: 20,
  },
  summaryItem: { flex: 1, alignItems: "center", gap: 4 },
  summaryValue: { fontSize: 16, fontFamily: "Inter_700Bold" },
  summaryLabel: { fontSize: 10, fontFamily: "Inter_400Regular" },
  summaryDivider: { width: 1, height: 34 },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 10 },
  emptyState: { alignItems: "center", justifyContent: "center", paddingVertical: 28, gap: 8, borderRadius: 12, borderWidth: 1, marginBottom: 24 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  card: { borderRadius: 12, padding: 14, overflow: "hidden" },
  badgeRow: { flexDirection: "row", gap: 6, marginBottom: 8, flexWrap: "wrap" },
  badge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20 },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { color: "#fff", fontSize: 11, fontFamily: "Inter_600SemiBold" },
  matchText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  donorRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  bloodBadge: { width: 50, height: 50, borderRadius: 25, alignItems: "center", justifyContent: "center" },
  bloodBadgeText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  donorInfo: { flex: 1, gap: 4 },
  donorName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  actionBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  hospitalRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  hospitalIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  hospitalInfo: { flex: 1, gap: 4 },
  hospitalName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  stockRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12, paddingTop: 12, borderTopWidth: 1 },
  stockPill: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  stockDot: { width: 7, height: 7, borderRadius: 4 },
  stockPillText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  stockUnits: { flex: 1, fontSize: 13 },
});
