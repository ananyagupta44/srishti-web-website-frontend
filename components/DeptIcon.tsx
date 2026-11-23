import {
  Ambulance, Baby, Bone, Brain, Droplets, Ear, HeartPulse, Microscope, Ribbon, Scan, Scissors,
  Sparkles, Stethoscope, Utensils, Venus, Wind, type LucideIcon,
} from "lucide-react";

// First match wins, so specific patterns come first. Add a line to give a new department its own icon.
const ICONS: [RegExp, LucideIcon][] = [
  [/emergency|trauma/i, Ambulance],
  [/ortho|bone|joint/i, Bone],            // before paed: "Orthopaedics" contains "paed"
  [/gyn|obst|women/i, Venus],
  [/fetal|foetal/i, HeartPulse],
  [/paed|pedi|child/i, Baby],
  [/derma|cosmet|skin/i, Sparkles],
  [/urolog|nephro|kidney|renal/i, Droplets],
  [/plastic/i, Scissors],
  [/respir|pulmo|chest/i, Wind],
  [/gastro|digest|liver/i, Utensils],
  [/laparo|minimal access/i, Scan],
  [/general med|physician/i, Stethoscope],
  [/cardi|heart/i, HeartPulse],
  [/neuro|brain/i, Brain],
  [/onco|cancer/i, Ribbon],
  [/\bent\b|ear|nose|throat/i, Ear],
  [/patho|lab|radio/i, Microscope],
];

export function getDeptIcon(name: string): LucideIcon {
  return ICONS.find(([re]) => re.test(name))?.[1] ?? Stethoscope;
}

export default function DeptIcon({ name, size = 32 }: { name: string; size?: number }) {
  const Icon = getDeptIcon(name);
  return <Icon size={size} strokeWidth={1.5} aria-hidden="true" />;
}