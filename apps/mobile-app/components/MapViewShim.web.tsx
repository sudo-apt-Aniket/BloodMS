import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface Props {
  children?: React.ReactNode;
  style?: object;
  [key: string]: unknown;
}

export default function MapViewShim({ children: _children, style }: Props) {
  return (
    <View style={[styles.container, style]}>
      <Feather name="map" size={40} color="#9E9E9E" />
      <Text style={styles.text}>Map available in Expo Go</Text>
    </View>
  );
}

export function Marker(_props: object) {
  return null;
}

export const PROVIDER_DEFAULT = null;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#EEEEEE",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  text: {
    fontSize: 14,
    color: "#9E9E9E",
  },
});
