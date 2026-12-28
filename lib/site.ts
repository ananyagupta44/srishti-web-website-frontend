// One place for hospital contact details. Update here and every page that imports it follows.
export const SITE = {
  name: "Srishti Hospital",
  email: "info@srishtihospital.in",
  contactNumber: "9376266610",
  contactTel: "+919376266610",
  address: "F1 & F10, Central Spine, Mahal Road, Jagatpura, Jaipur, Rajasthan",
  helplineDisplay: "0141-4390000", // patient helpline, from the hospital's poster
  helplineTel: "+911414390000",
  emergencyTel: "+919376266605",
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Srishti Hospital F1 & F10, Central Spine, Mahal Road, Jagatpura, Jaipur")}`,
} as const;
