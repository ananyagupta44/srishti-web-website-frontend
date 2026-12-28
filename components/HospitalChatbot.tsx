
"use client";

import { useEffect, useRef, useState } from "react";
import { X, Send, ChevronDown, Sparkles } from "lucide-react";
import { SITE } from "@/lib/site";
import HospitalEmail from "./HospitalEmail";
import {
  getDepartments,
  getDoctors,
  getServices,
  type Dept,
  type Doctor,
  type ServiceItem,
} from "@/lib/data";

interface Message {
  id: number;
  sender: "bot" | "user";
  text: string;
}

interface FAQItem {
  id: string;
  label: string;
  keywords: string[];
  answer: string;
}

const WELCOME_MESSAGE =
  "Hello! Welcome to Srishti Hospital, Jaipur. How can I assist you with our clinical departments, doctors, OPD timings, or contact details today?";

const FALLBACK_MESSAGE =
  `I'm sorry, I couldn't find specific details on that query.\n\nFor appointment bookings, doctor consultations, or emergency care, please contact Srishti Hospital directly:\n\n24/7 Helpline: 0141-4390000\nMobile / Appointments: +91-9376266610\nAddress: F1 & 10, Central Spine, Mahal Road, Jagatpura, Jaipur\nEmail: ${SITE.email}`;

const SUGGESTIONS = [
  "Our departments",
  "Find a doctor",
  "Our services",
  "OPD timings",
  "Book an appointment",
];

/*
 * Existing static FAQ knowledge base.
 * FAQs are intentionally kept inside this file.
 * Only departments, doctors, tests, treatments and packages
 * are fetched from the backend.
 */
const FAQ_ITEMS: FAQItem[] = [
  {
    id: "opd",
    label: "OPD timings",
    keywords: [
      "opd",
      "timing",
      "timings",
      "hours",
      "schedule",
      "open",
      "time",
      "closing",
      "days",
      "consultation",
      "working hours",
    ],
    answer:
      "OPD & Hospital Timings\n\nOPD Consultations: 8:00 AM to 8:00 PM (Monday – Saturday)\n\nIPD & Emergency Care: 24 Hours (Open 24x7)\n\nPharmacy: 8:00 AM to 8:00 PM\n\nLab Collections: 8:00 AM to 8:00 PM\n\nDiagnostics & Radiology: 9:00 AM to 5:00 PM\n\nEmergency services and critical care remain active 24/7. Call 0141-4390000 for emergencies.",
  },
  {
    id: "departments",
    label: "Doctors and departments",
    keywords: [
      "department",
      "departments",
      "doctor",
      "doctors",
      "specialist",
      "specialists",
      "speciality",
      "specialties",
      "physician",
      "surgeon",
    ],
    answer:
      "Specialized Departments\n\nOur medical departments and expert care include:\n\nWomen & Mother Care: Gynecology, Fertility, Fetal Medicine, Breastfeeding Support, Cosmetic Gynaecology, and Stem Cell Banking.\n\nPediatrics & Child Care: Pediatrics, Advanced NICU, and Child Development.\n\nSurgeries & Specialties: General Physician, General Surgery, Laparoscopy, Orthopedics, and Urology.\n\nAesthetics & Wellness: Dermatology, Cosmetics & Aesthetic, Plastic Surgery, and Dental Care.\n\nTherapy & Diagnostics: Radiology, Physiotherapy, and Nutrition.\n\nYou can ask specifically about any department or doctor for more details!",
  },
  {
    id: "address",
    label: "Hospital address",
    keywords: [
      "address",
      "location",
      "where",
      "directions",
      "map",
      "landmark",
      "situated",
      "reach",
      "city",
      "place",
      "route",
      "jagatpura",
      "jaipur",
    ],
    answer:
      "Hospital Address & Location\n\nCampus Address:\nF1 & 10, Central Spine, Mahal Road, Jagatpura, Jaipur (Rajasthan) – 302005\n\nLandmark: Located at the Central Spine commercial hub on Mahal Road in Jagatpura, easily accessible by car, cab, or bus.\n\nDirections: Find us on Google Maps by searching \"Srishti Hospital Jagatpura Jaipur\".",
  },
  {
    id: "contact",
    label: "Contact information",
    keywords: [
      "contact",
      "phone",
      "number",
      "email",
      "call",
      "helpdesk",
      "helpline",
      "reception",
      "telephone",
      "inquiry",
      "reach",
      "mobile",
    ],
    answer:
      `Contact Information\n\nMobile / Appointment Desk: +91-9376266610\n\nLandline / 24x7 Emergency: 0141-4390000\n\nOfficial Email: ${SITE.email}\n\nAddress: F1 & 10, Central Spine, Mahal Road, Jagatpura, Jaipur (Rajasthan).`,
  },
  {
    id: "gynecology",
    label: "Gynecology & Maternity",
    keywords: [
      "gynecology",
      "gynaecology",
      "gynecologist",
      "gynaecologist",
      "maternity",
      "pregnancy",
      "delivery",
      "normal delivery",
      "cesarean",
      "c-section",
      "women care",
      "priyanka",
      "bansal",
    ],
    answer:
      "Gynecology & Maternity Care\n\nSrishti Hospital provides comprehensive women's healthcare, including:\n\n• Obstetrics and normal & high-risk pregnancy care.\n• Delivery and painless labor options.\n• Minimally invasive gynecological surgeries.\n• Routine women's health screenings.\n• Specialist care under senior consultants, including Dr. Priyanka Bansal.\n\nTo book an appointment with our gynecology team, call +91-9376266610.",
  },
  {
    id: "pediatrics_nicu",
    label: "Pediatrics & NICU",
    keywords: [
      "pediatric",
      "pediatrics",
      "pediatrician",
      "child",
      "children",
      "baby",
      "infant",
      "nicu",
      "neonatal",
      "vaccine",
      "vaccination",
      "child development",
      "premature",
      "newborn",
    ],
    answer:
      "Pediatrics, NICU & Child Development\n\nOur specialized child healthcare wing provides:\n\n• Pediatrics: General child illnesses, routine immunizations, and developmental tracking.\n• Advanced NICU: Level-III Neonatal Intensive Care Unit with warmers, phototherapy, and round-the-clock neonatologists.\n• Child Development: Assessment and therapy for developmental milestones and pediatric care.",
  },
  {
    id: "orthopedics",
    label: "Orthopedics & Joint Care",
    keywords: [
      "orthopedic",
      "orthopedics",
      "orthopaedic",
      "bone",
      "joint",
      "fracture",
      "knee",
      "spine",
      "bhimwal",
    ],
    answer:
      "Orthopedics & Joint Care\n\nLed by senior orthopedic consultants, including Dr. Om Prakash Bhimwal, our services include:\n\n• Joint replacement (Knee & Hip), arthritis management, and spine care.\n• 24x7 trauma care for bone fractures and sports injuries.\n• Advanced arthroscopy and minimally invasive fracture fixation.",
  },
  {
    id: "urology",
    label: "Urology & Kidney",
    keywords: [
      "urology",
      "urologist",
      "kidney",
      "stone",
      "prostate",
      "urine",
      "urinary",
      "girraj",
    ],
    answer:
      "Urology & Kidney Care\n\nExpert urinary and kidney stone care under experienced urologists, including Dr. Girraj Prasad Sharma:\n\n• Endourology and laser treatments for kidney and bladder stones.\n• Prostate treatment (TURP) and male health consultations.\n• Comprehensive urinary tract infection and renal care.",
  },
  {
    id: "dermatology_cosmetics",
    label: "Dermatology & Aesthetics",
    keywords: [
      "dermatology",
      "dermatologist",
      "skin",
      "cosmetic",
      "cosmetics",
      "aesthetic",
      "aesthetics",
      "hair",
      "acne",
      "laser",
      "plastic surgery",
      "choudhary",
    ],
    answer:
      "Dermatology, Cosmetics & Aesthetic Center\n\nAdvanced skin, hair, and aesthetic treatments:\n\n• Dermatology: Clinical dermatology, eczema, acne, psoriasis, and hair fall therapies.\n• Cosmetics & Aesthetics: Anti-aging, skin rejuvenation, and laser treatments.\n• Plastic Surgery: Reconstructive and aesthetic surgical procedures.\n• Cosmetic Gynaecology: Advanced feminine aesthetic wellness.",
  },
  {
    id: "dental",
    label: "Dental Care",
    keywords: [
      "dental",
      "dentist",
      "teeth",
      "tooth",
      "root canal",
      "rct",
      "braces",
      "oral",
      "maxillofacial",
      "joel",
    ],
    answer:
      "Dental & Oral Care\n\nComprehensive dental care led by Dr. Alfred Joel and team:\n\n• Root canal treatments (RCT), crown and bridge work, and painless tooth extractions.\n• Dental implants, teeth whitening, and orthodontic alignment.\n• Oral and maxillofacial consultations.",
  },
  {
    id: "physiotherapy",
    label: "Physiotherapy & Rehab",
    keywords: [
      "physiotherapy",
      "physiotherapist",
      "physio",
      "rehab",
      "rehabilitation",
      "exercise",
      "back pain",
      "neck pain",
      "natani",
    ],
    answer:
      "Physiotherapy & Rehabilitation\n\nSpecialized physical therapy led by Dr. Amit Natani and team:\n\n• Post-surgical rehabilitation, stroke rehab, and neurological recovery.\n• Pain management for cervical spondylosis, sciatica, knee pain, and sports injuries.\n• Postural training and customized rehabilitation regimens.",
  },
  {
    id: "fertility",
    label: "Fertility & Fetal Medicine",
    keywords: [
      "fertility",
      "ivf",
      "iui",
      "infertility",
      "conceive",
      "fetal medicine",
      "fetal",
      "stem",
      "stem cell",
      "breastfeeding",
    ],
    answer:
      "Fertility, Fetal Medicine & Stem Cell Banking\n\nDedicated reproductive and maternal health programs:\n\n• Fertility Center: Advanced evaluation, IUI/IVF support, and hormonal balancing.\n• Fetal Medicine: Early anomaly scans, NT/NB screening, and high-risk fetal diagnostics.\n• Stem Cell Banking: Cord blood and tissue banking services for newborn genetic security.\n• Breastfeeding Support: Certified lactation counseling for new mothers.",
  },
  {
    id: "appointments",
    label: "Book appointment",
    keywords: [
      "appointment",
      "appointments",
      "book appointment",
      "booking appointment",
      "book consultation",
      "schedule appointment",
      "doctor appointment",
      "consult",
      "see doctor",
      "token",
    ],
    answer:
      "Appointment Booking\n\nBooking a consultation with our specialists is quick and easy:\n\n• By Phone / WhatsApp: Call or message +91-9376266610 or 0141-4390000 (8:00 AM – 8:00 PM).\n• Walk-in: Visit the reception at F1 & 10, Central Spine, Mahal Road, Jagatpura, Jaipur.\n\nPlease carry any previous medical prescriptions and photo ID for registration.",
  },
  {
    id: "emergency",
    label: "Emergency & Casualty",
    keywords: [
      "emergency",
      "casualty",
      "ambulance",
      "urgent",
      "critical",
      "trauma",
      "accident",
    ],
    answer:
      "24x7 Emergency & Ambulance Service\n\n• Emergency Helpline: Call 0141-4390000 or +91-9376266610 immediately.\n• Round-the-clock emergency casualty, triage, and trauma response team.\n• Advanced critical care units including adult ICU and specialized NICU.\n• Ambulance support with onboard emergency life-support equipment.",
  },
  {
    id: "insurance",
    label: "Cashless & Insurance (TPA)",
    keywords: [
      "insurance",
      "cashless",
      "tpa",
      "mediclaim",
      "claim",
      "billing",
      "payment",
      "cost",
      "empanelled",
    ],
    answer:
      "Cashless Health Insurance & TPA\n\nSrishti Hospital provides cashless hospitalization support:\n\n• Tie-ups with leading health insurance providers, including Zurich Kotak General Insurance and other major TPAs.\n• Dedicated TPA helpdesk on the Ground Floor to assist with pre-authorization and claims.\n• Please bring your TPA / Health Insurance card and photo ID at admission.",
  },
];

const PRIMARY_FAQ_IDS = [
  "opd",
  "departments",
  "address",
  "contact",
];

function normalize(value: unknown): string {
  return String(value ?? "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function getServiceField(
  service: ServiceItem,
  keys: string[],
): string {
  const item = service as ServiceItem & Record<string, unknown>;

  for (const key of keys) {
    const value = item[key];

    if (
      typeof value === "string" ||
      typeof value === "number"
    ) {
      if (String(value).trim()) return String(value).trim();
    }
  }

  return "";
}

function getServiceCategory(service: ServiceItem): string {
  return normalize(service.type).toUpperCase();
}

function getServiceName(service: ServiceItem): string {
  return (
    getServiceField(service, [
      "name",
      "title",
      "serviceName",
      "packageName",
      "testName",
      "treatmentName",
    ]) || "Unnamed service"
  );
}

export default function HospitalChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");

  const [departments, setDepartments] = useState<Dept[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageId = useRef(0);

  useEffect(() => {
    let active = true;

    async function loadHospitalData() {
      setDataLoading(true);

      try {
        const [
          departmentData,
          doctorData,
          serviceData,
        ] = await Promise.all([
          getDepartments(),
          getDoctors(),
          getServices(),
        ]);

        if (!active) return;

        setDepartments(departmentData ?? []);
        setDoctors(doctorData ?? []);
        setServices(serviceData ?? []);
      } catch (error) {
        console.error(
          "Unable to load chatbot hospital data:",
          error,
        );
      } finally {
        if (active) setDataLoading(false);
      }
    }

    loadHospitalData();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  function addMessage(
    sender: Message["sender"],
    text: string,
  ) {
    messageId.current += 1;

    setMessages((previous) => [
      ...previous,
      {
        id: messageId.current,
        sender,
        text,
      },
    ]);
  }

  // ---------------------------------------------------------------------------
  // Dynamic department responses
  // ---------------------------------------------------------------------------

  function findDepartmentAnswer(
    query: string,
  ): string | null {
    const normalizedQuery = normalize(query);

    const matches = departments.filter((department) => {
      const name = normalize(department.name);

      if (!name) return false;

      return (
        normalizedQuery.includes(name) ||
        name
          .split(/[\s&-]+/)
          .some(
            (word) =>
              word.length > 2 &&
              normalizedQuery.includes(word),
          )
      );
    });

    if (matches.length > 0) {
      return `You can explore these departments at Srishti Hospital:\n\n${matches
        .map((department) => `• ${department.name}`)
        .join("\n")}\n\nWould you like to know about another department?`;
    }

    if (
      /\b(department|departments|speciality|specialities|specialties)\b/i.test(
        query,
      )
    ) {
      if (!departments.length) {
        return dataLoading
          ? "I'm currently loading our department information. Please try again in a moment."
          : "I couldn't load the department list right now. Please contact our hospital team for assistance.";
      }

      return `Our available departments include:\n\n${departments
        .map((department) => `• ${department.name}`)
        .join("\n")}`;
    }

    return null;
  }

  // ---------------------------------------------------------------------------
  // Dynamic doctor responses
  // ---------------------------------------------------------------------------

  function findDoctorAnswer(query: string): string | null {
    const normalizedQuery = normalize(query);

    const matchingDoctors = doctors.filter((doctor) => {
      const searchableText = [
        doctor.name,
        doctor.designation,
        doctor.departmentName,
        doctor.qualification,
        ...(doctor.specializations ?? []),
      ]
        .filter(Boolean)
        .map(normalize)
        .join(" ");

      const queryWords = normalizedQuery
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length > 2);

      return queryWords.some((word) =>
        searchableText.includes(word),
      );
    });

    if (matchingDoctors.length > 0) {
      return `Here are the matching doctors:\n\n${matchingDoctors
        .slice(0, 8)
        .map((doctor) => {
          const details = [
            doctor.designation,
            doctor.departmentName,
            doctor.qualification,
          ].filter(Boolean);

          return `• ${doctor.name}${details.length ? ` — ${details.join(", ")}` : ""}`;
        })
        .join("\n")}\n\nFor appointment availability, please contact our appointment desk at +91-9376266610.`;
    }

    if (
      /\b(doctor|doctors|specialist|specialists|consultant|consultants)\b/i.test(
        query,
      )
    ) {
      if (!doctors.length) {
        return dataLoading
          ? "I'm currently loading our doctor information. Please try again in a moment."
          : "I couldn't load the doctor list right now. Please contact our appointment desk.";
      }

      return `Our doctors include:\n\n${doctors
        .slice(0, 10)
        .map(
          (doctor) =>
            `• ${doctor.name}${doctor.departmentName ? ` — ${doctor.departmentName}` : ""}`,
        )
        .join("\n")}\n\nYou can ask about a specific doctor or department.`;
    }

    return null;
  }

  // ---------------------------------------------------------------------------
  // Dynamic services, tests, treatments and packages
  // ---------------------------------------------------------------------------

  function findServiceAnswer(query: string): string | null {
    const normalizedQuery = normalize(query);

    const asksAboutServices =
      /\b(service|services|test|tests|diagnostic|diagnostics|investigation|investigations|treatment|treatments|package|packages|health package|medical package|checkup|check-up|screening)\b/i.test(
        normalizedQuery,
      );

    if (!asksAboutServices) return null;

    if (!services.length) {
      return dataLoading
        ? "I'm currently loading our tests, treatments, and packages. Please try again in a moment."
        : "I couldn't load our tests, treatments, and packages right now. Please contact our hospital team for the latest information.";
    }

    const category = getRequestedServiceCategory(normalizedQuery);

    const matchingServices = services.filter((service) => {
      const serviceName = normalize(getServiceName(service));

      if (
        serviceName &&
        normalizedQuery
          .split(/[^a-z0-9]+/)
          .filter((word) => word.length > 2)
          .some((word) => serviceName.includes(word))
      ) {
        return true;
      }

      return false;
    });

    if (matchingServices.length > 0) {
      return formatServices(
        "Here are the matching services available at Srishti Hospital:",
        matchingServices,
      );
    }

    const selectedServices = category
      ? services.filter(
          (service) =>
            getServiceCategory(service) === category,
        )
      : services;

    if (!selectedServices.length) {
      const categoryName =
        category === "TEST"
          ? "tests"
          : category === "TREATMENT"
            ? "treatments"
            : category === "PACKAGE"
              ? "packages"
              : "services";

      return `I couldn't find any ${categoryName} in the currently available listings. Please contact our hospital team for more information.`;
    }

    const heading = category
      ? category === "TEST"
        ? "Available Tests"
        : category === "TREATMENT"
          ? "Available Treatments"
          : "Available Packages"
      : "Tests, Treatments & Packages";

    return formatServices(
      `${heading} at Srishti Hospital:`,
      selectedServices,
    );
  }

  function getRequestedServiceCategory(
    query: string,
  ): string | null {
    if (
      /\b(package|packages|health package|medical package|checkup|check-up)\b/i.test(
        query,
      )
    ) {
      return "PACKAGE";
    }

    if (
      /\b(treatment|treatments)\b/i.test(query)
    ) {
      return "TREATMENT";
    }

    if (
      /\b(test|tests|diagnostic|diagnostics|investigation|investigations|screening)\b/i.test(
        query,
      )
    ) {
      return "TEST";
    }

    return null;
  }

  function formatServices(
    heading: string,
    items: ServiceItem[],
  ): string {
    const list = items
      .map((service) => {
        const name = getServiceName(service);

        const description = getServiceField(service, [
          "description",
          "shortDescription",
          "details",
        ]);

        const price = getServiceField(service, [
          "price",
          "amount",
          "cost",
          "sellingPrice",
        ]);

        const details = [
          description,
          price ? `Price: ₹${price}` : "",
        ].filter(Boolean);

        return `• ${name}${details.length ? `\n  ${details.join("\n  ")}` : ""}`;
      })
      .join("\n\n");

    return `${heading}\n\n${list}\n\nFor more details or to book a service, please contact our appointment desk at +91-9376266610.`;
  }

  // ---------------------------------------------------------------------------
  // Static FAQ matching
  // ---------------------------------------------------------------------------

  function findFaqAnswer(query: string): string | null {
    const cleanQuery = normalize(query);

    let bestMatch: FAQItem | null = null;
    let highestScore = 0;

    for (const faq of FAQ_ITEMS) {
      let score = 0;
      const label = normalize(faq.label);

      if (cleanQuery === label) {
        score += 150;
      } else if (cleanQuery.includes(label)) {
        score += 80;
      }

      for (const keyword of faq.keywords) {
        const normalizedKeyword = normalize(keyword);

        if (!normalizedKeyword) continue;

        const escapedKeyword = normalizedKeyword.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&",
        );

        const regex = new RegExp(
          `\\b${escapedKeyword}\\b`,
          "i",
        );

        if (regex.test(cleanQuery)) {
          const isGeneric = [
            "department",
            "departments",
            "doctor",
            "doctors",
            "specialist",
            "specialists",
            "hospital",
          ].includes(normalizedKeyword);

          score += isGeneric ? 3 : normalizedKeyword.length * 4;
        }
      }

      if (score > highestScore) {
        highestScore = score;
        bestMatch = faq;
      }
    }

    return bestMatch && highestScore > 0
      ? bestMatch.answer
      : null;
  }

  // ---------------------------------------------------------------------------
  // Main response resolver
  // ---------------------------------------------------------------------------

  function getResponse(query: string): string {
    const normalizedQuery = normalize(query);

    if (
      /^(hi|hello|hey|good morning|good afternoon|good evening|namaste|greetings)\b/i.test(
        normalizedQuery,
      )
    ) {
      return "Hello! Welcome to Srishti Hospital, Jaipur. How can I assist you with our clinical departments, specialist doctors, OPD hours, or contact details today?";
    }

    if (
      /\b(thank you|thanks|thanku|thx|appreciate it|great thanks)\b/i.test(
        normalizedQuery,
      )
    ) {
      return "You're very welcome! Feel free to ask if you need any more information. Wishing you good health from all of us at Srishti Hospital!";
    }

    if (
      /\b(who are you|your name|hospital name|what hospital|about hospital)\b/i.test(
        normalizedQuery,
      )
    ) {
      return "I am the Virtual Assistant for Srishti Hospital, an NABH-accredited multispeciality center located at Central Spine, Mahal Road, Jagatpura, Jaipur. We provide 24x7 emergency and healthcare services under the motto \"Care like a companion.\"";
    }

    // Backend-driven answers
    const serviceAnswer = findServiceAnswer(query);
    if (serviceAnswer) return serviceAnswer;

    const doctorAnswer = findDoctorAnswer(query);
    if (doctorAnswer) return doctorAnswer;

    const departmentAnswer = findDepartmentAnswer(query);
    if (departmentAnswer) return departmentAnswer;

    // Existing static FAQ answers
    const faqAnswer = findFaqAnswer(query);
    if (faqAnswer) return faqAnswer;

    if (
      /\b(appointment|book|booking|consultation)\b/i.test(
        normalizedQuery,
      )
    ) {
      return "To book an appointment with our doctors, please call or message our appointment desk:\n\n+91-9376266610\n0141-4390000\n\nOur team will help you with the available doctors and appointment slots.";
    }

    if (
      /\b(address|location|where|directions|map)\b/i.test(
        normalizedQuery,
      )
    ) {
      return "Srishti Hospital is located at:\n\nF1 & 10, Central Spine, Mahal Road, Jagatpura, Jaipur, Rajasthan – 302005.\n\nYou can search for Srishti Hospital, Jagatpura, Jaipur on Google Maps.";
    }

    return FALLBACK_MESSAGE;
  }

  // ---------------------------------------------------------------------------
  // Message handling
  // ---------------------------------------------------------------------------

  function sendMessage(message = input) {
    const question = message.trim();

    if (!question || loading) return;

    addMessage("user", question);
    setInput("");
    setLoading(true);

    window.setTimeout(() => {
      addMessage("bot", getResponse(question));
      setLoading(false);
    }, 450);
  }

  function openChat() {
    setIsOpen(true);

    if (messages.length === 0) {
      addMessage("bot", WELCOME_MESSAGE);
    }

    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 200);
  }

  // ---------------------------------------------------------------------------
  // FAQ suggestion buttons
  // ---------------------------------------------------------------------------

  const primarySuggestions = PRIMARY_FAQ_IDS
    .map((id) => FAQ_ITEMS.find((faq) => faq.id === id))
    .filter((faq): faq is FAQItem => Boolean(faq));

  return (
    <>
      {isOpen && (
        <section
          className="hospital-chat-window"
          role="dialog"
          aria-label="Srishti Hospital Assistant"
          aria-modal="false"
        >
          <header className="hospital-chat-header">
            <div className="hospital-chat-brand">
              <div className="hospital-chat-avatar">
                <img
                  src="/chatbot/images/srishti-avatar.png"
                  alt="Srishti Hospital"
                />
              </div>

              <div>
                <h2>Srishti Hospital</h2>
                <span>
                  <span className="hospital-chat-status" />
                  {dataLoading
                    ? "Connecting..."
                    : "Online | Jaipur"}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="hospital-chat-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              <X size={21} />
            </button>
          </header>

          <div className="hospital-chat-intro">
            <Sparkles size={15} />
            <span>Your hospital assistant</span>
          </div>

          <div
            className="hospital-chat-messages"
            aria-live="polite"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`hospital-chat-message ${message.sender}`}
              >
                {message.sender === "bot" && (
                  <div className="hospital-chat-mini-avatar">
                    <img
                      src="/chatbot/images/srishti-avatar.png"
                      alt=""
                    />
                  </div>
                )}

                <div className="hospital-chat-bubble">
                  {message.sender === "bot" && message.text.includes(SITE.email)
                    ? message.text.split(SITE.email).map((part, index) => (
                        <span key={index}>
                          {index > 0 && <HospitalEmail icon={false} className="underline" />}
                          {part}
                        </span>
                      ))
                    : message.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="hospital-chat-message bot">
                <div className="hospital-chat-mini-avatar">
                  <img
                    src="/chatbot/images/srishti-avatar.png"
                    alt=""
                  />
                </div>

                <div className="hospital-chat-bubble hospital-chat-typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="hospital-chat-suggestions">
            <span className="hospital-chat-suggestions-title">
              Suggested questions
            </span>

            <div className="hospital-chat-chips">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={loading}
                  onClick={() => sendMessage(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          <form
            className="hospital-chat-input-area"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(event) =>
                setInput(event.target.value)
              }
              placeholder="Ask us anything..."
              aria-label="Type your message"
              autoComplete="off"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>

          <footer className="hospital-chat-footer">
            For emergencies, call{" "}
            <strong>0141-4390000</strong>
          </footer>
        </section>
      )}

      <button
        type="button"
        className={`hospital-chat-launcher ${isOpen ? "active" : ""}`}
        onClick={() =>
          isOpen ? setIsOpen(false) : openChat()
        }
        aria-label={
          isOpen
            ? "Close chat"
            : "Open Srishti Hospital Assistant"
        }
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <ChevronDown size={27} />
        ) : (
          <img
            src="/chatbot/images/srishti-avatar.png"
            alt=""
          />
        )}

        {!isOpen && (
          <span className="hospital-chat-launcher-status" />
        )}
      </button>
    </>
  );
}
