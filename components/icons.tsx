import type { ComponentType, CSSProperties } from "react";

// Flaticon UIcons (https://www.flaticon.com/uicons), "thin rounded" set (the lightest weight).
// Needs:  npm i @flaticon/flaticon-uicons
// and, once, in app/layout.tsx:  import "@flaticon/flaticon-uicons/css/thin/rounded.css";
//
// Each export below keeps the name of the lucide icon it replaces, so a file only needs its import line changed.
// To change an icon, change the uicons name in its line. Browse names at https://www.flaticon.com/uicons
// Not every icon exists in every weight, so a few names differ from the regular set (e.g. Check uses "check-double").
// For a heavier look: set PREFIX to "fi-rr" (regular) and import ".../css/regular/rounded.css", then use the regular names.
const PREFIX = "fi-tr";

export type IconProps = {
  size?: number;
  strokeWidth?: number; // accepted so old call sites still compile; font icons ignore it
  className?: string;
  style?: CSSProperties;
  role?: string;
  "aria-hidden"?: boolean | "true" | "false";
  "aria-label"?: string;
};
export type IconType = ComponentType<IconProps>;

function make(name: string, label: string): IconType {
  const Icon = ({ size = 24, className = "", style, role, ...aria }: IconProps) => (
    <i
      className={`fi ${PREFIX}-${name} ${className}`}
      role={role}
      aria-hidden={aria["aria-hidden"]}
      aria-label={aria["aria-label"]}
      style={{ fontSize: size, width: size, height: size, display: "inline-flex", alignItems: "center", justifyContent: "center", lineHeight: 1, flexShrink: 0, ...style }}
    />
  );
  Icon.displayName = label;
  return Icon;
}

export const Ambulance = make("ambulance", "Ambulance");
export const Ban = make("ban", "Ban");
export const CalendarPlus = make("calendar-plus", "CalendarPlus");
export const CalendarX = make("calendar-xmark", "CalendarX");
export const PhoneCall = make("phone-call", "PhoneCall");
export const CheckCircle2 = make("check-circle", "CheckCircle2");
export const HeartHandshake = make("hand-holding-heart", "HeartHandshake");
export const Sparkles = make("sparkles", "Sparkles");
export const ArrowRight = make("arrow-right", "ArrowRight");
export const BedDouble = make("bed-alt", "BedDouble");
export const Building2 = make("building", "Building2");
export const Calculator = make("calculator", "Calculator");
export const CalendarDays = make("calendar-days", "CalendarDays");
export const Check = make("check-double", "Check");
export const ChevronDown = make("angle-small-down", "ChevronDown");
export const ChevronLeft = make("angle-small-left", "ChevronLeft");
export const ChevronRight = make("angle-small-right", "ChevronRight");
export const CircleCheck = make("check-circle", "CircleCheck");
export const CircleHelp = make("question", "CircleHelp");
export const ClipboardCheck = make("clipboard-check", "ClipboardCheck");
export const ClipboardList = make("clipboard-list", "ClipboardList");
export const FileText = make("document", "FileText");
export const FlaskConical = make("flask", "FlaskConical");
export const Globe = make("globe-alt", "Globe");
export const HeartPulse = make("heart-rate", "HeartPulse");
export const House = make("house-chimney", "House");
export const Info = make("information", "Info");
export const LayoutGrid = make("grid-dividers", "LayoutGrid");
export const Mail = make("envelope-open", "Mail");
export const MapPin = make("location-alt", "MapPin");
export const Menu = make("bars-staggered", "Menu");
export const Phone = make("phone-call", "Phone");
export const Pill = make("pills", "Pill");
export const Plane = make("plane-alt", "Plane");
export const Search = make("search-alt", "Search");
export const Send = make("paper-plane-top", "Send");
export const ShieldCheck = make("shield-trust", "ShieldCheck");
export const ShoppingBag = make("basket-shopping-simple", "ShoppingBag");
export const Siren = make("siren-on", "Siren");
export const Smartphone = make("smartphone", "Smartphone");
export const Stethoscope = make("stethoscope", "Stethoscope");
export const Target = make("bullseye", "Target");
export const User = make("circle-user", "User");
export const X = make("x", "X");
export const Syringe = make("syringe", "Syringe");
export const UserNurse = make("user-nurse", "UserNurse");
export const HandHeart = make("hand-holding-heart", "HandHeart");
export const HandMedical = make("hand-holding-medical", "HandMedical");
export const HomeHeart = make("house-chimney-heart", "HomeHeart");
export const Newspaper = make("newspaper", "Newspaper");
export const Clock = make("clock-three", "Clock");
export const ArrowUpRight = make("arrow-up-right", "ArrowUpRight");
export const Megaphone = make("megaphone", "Megaphone");
export const Quote = make("comment-quote", "Quote");
export const PlayCircle = make("play-circle", "PlayCircle");
export const Users = make("users", "Users");
export const ArrowLeft = make("arrow-left", "ArrowLeft");
export const Lock = make("lock-alt", "Lock");
export const Package = make("package", "Package");
