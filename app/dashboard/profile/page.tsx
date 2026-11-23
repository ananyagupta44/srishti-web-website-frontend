import type { Metadata } from "next";
import ProfileForm from "./ProfileForm";

export const metadata: Metadata = { title: "My profile | Srishti Hospital" };

export default function ProfilePage() {
  return <ProfileForm />;
}