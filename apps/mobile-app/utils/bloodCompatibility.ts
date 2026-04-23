import { BloodGroup } from "@/data/mockData";

/**
 * For a given patient blood group, lists all donor blood groups
 * that can safely donate to them.
 */
const COMPATIBLE_DONORS: Record<BloodGroup, BloodGroup[]> = {
  "A+":  ["A+", "A-", "O+", "O-"],
  "A-":  ["A-", "O-"],
  "B+":  ["B+", "B-", "O+", "O-"],
  "B-":  ["B-", "O-"],
  "AB+": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
  "AB-": ["AB-", "A-", "B-", "O-"],
  "O+":  ["O+", "O-"],
  "O-":  ["O-"],
};

export function getCompatibleGroups(patientGroup: BloodGroup): BloodGroup[] {
  return COMPATIBLE_DONORS[patientGroup] ?? [];
}

export function isExactMatch(donorGroup: BloodGroup, patientGroup: BloodGroup): boolean {
  return donorGroup === patientGroup;
}

export function isCompatible(donorGroup: BloodGroup, patientGroup: BloodGroup): boolean {
  return COMPATIBLE_DONORS[patientGroup]?.includes(donorGroup) ?? false;
}
