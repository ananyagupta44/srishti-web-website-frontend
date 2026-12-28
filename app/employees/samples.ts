import type { Profile } from "./Directory";

export const sampleEmployees: Profile[] = [
  {
    id: "sample-1", name: "Aditi Joshi", designation: "Nursing Supervisor", department: "Nursing",
    qualifications: "B.Sc. Nursing", description: "Aditi coordinates ward rounds and helps families prepare for discharge.",
    additionalText: "She also mentors new nurses as they join the ward team.", languages: "Hindi, English", photoUrl: "",
  },
  {
    id: "sample-2", name: "Rohan Malik", designation: "Patient Coordinator", department: "Patient Services",
    qualifications: "MBA, Healthcare Management", description: "Rohan helps patients organise appointments across departments.",
    additionalText: "He works with the reception team to arrange follow-up visits.", languages: "English, Hindi", photoUrl: "",
  },
  {
    id: "sample-3", name: "Tara Sethi", designation: "Laboratory Technologist", department: "Diagnostics",
    qualifications: "B.Sc. Medical Laboratory Technology", description: "Tara manages samples and coordinates reports with the laboratory team.",
    additionalText: "", languages: "Hindi, English", photoUrl: "",
  },
  {
    id: "sample-4", name: "Kiran Das", designation: "Staff Nurse", department: "Nursing",
    qualifications: "GNM", description: "Kiran welcomes patients to the ward and supports their daily care.",
    additionalText: "", languages: "Hindi, Bengali", photoUrl: "",
  },
  {
    id: "sample-5", name: "Neha Kapoor", designation: "Guest Relations Executive", department: "Patient Services",
    qualifications: "BBA", description: "Neha guides visitors from the reception desk to their appointments.",
    additionalText: "", languages: "Hindi, English, Punjabi", photoUrl: "",
  },
  {
    id: "sample-6", name: "Arjun Roy", designation: "Radiographer", department: "Diagnostics",
    qualifications: "B.Sc. Radiography", description: "Arjun introduces patients to the imaging suite and explains what to expect during their visit.",
    additionalText: "", languages: "English, Hindi", photoUrl: "",
  },
];
