import React, { createContext, useContext, useState } from "react";
import { BloodGroup, Donor, MOCK_DONORS } from "@/data/mockData";

interface AppContextType {
  selectedBloodGroup: BloodGroup | null;
  setSelectedBloodGroup: (bg: BloodGroup | null) => void;
  donors: Donor[];
  addDonor: (donor: Donor) => void;
  updateDonorAvailability: (id: string, available: boolean) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<BloodGroup | null>(null);
  const [donors, setDonors] = useState<Donor[]>(MOCK_DONORS);

  function addDonor(donor: Donor) {
    setDonors((prev) => [...prev, donor]);
  }

  function updateDonorAvailability(id: string, available: boolean) {
    setDonors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, available } : d))
    );
  }

  return (
    <AppContext.Provider
      value={{
        selectedBloodGroup,
        setSelectedBloodGroup,
        donors,
        addDonor,
        updateDonorAvailability,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
