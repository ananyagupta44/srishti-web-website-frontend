import { Pill, HeartPulse, HandHeart, HandMedical, Syringe, UserNurse, type IconType } from "@/components/icons";

// Placeholder list: edit to match the home nursing services Srishti actually offers.
export const SERVICES: { title: string; text: string; icon: IconType }[] = [
  { title: "Nurse visits", text: "A trained nurse at your home for routine care.", icon: UserNurse },
  { title: "Injections and IV drips", text: "Given at home, as prescribed by your doctor.", icon: Syringe },
  { title: "Wound care", text: "Dressings and care after surgery or injury.", icon: HandMedical },
  { title: "Vital checks", text: "Regular checks of BP, sugar, temperature and oxygen.", icon: HeartPulse },
  { title: "Elderly care", text: "Help with daily care for older family members.", icon: HandHeart },
  { title: "Medicine support", text: "Help to take the right medicines on time.", icon: Pill },
];
