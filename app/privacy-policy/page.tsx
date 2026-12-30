import type { Metadata } from "next";
import { LegalDocumentShell, LegalList, LegalSection, LegalSubheading } from "@/components/legal/LegalDocument";
import { LEGAL_CONTACT, LEGAL_EFFECTIVE_DATE } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy | Srishti Hospital",
  description:
    "How Srishti Hospital collects, uses, and protects your personal and health-related information on our website and mobile app.",
};

const mail = (addr: string) => (
  <a href={`mailto:${addr}`} className="font-semibold text-navy-700 hover:text-lilac-600">
    {addr}
  </a>
);
const tel = (display: string, href: string) => (
  <a href={`tel:${href}`} className="font-semibold text-navy-700 hover:text-lilac-600">
    {display}
  </a>
);

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentShell
      title="Privacy Policy"
      intro={`This policy explains how ${LEGAL_CONTACT.hospitalName} (“we”, “us”, “the Hospital”) handles personal information when you use our website, patient accounts, and mobile application.`}
      effectiveDate={LEGAL_EFFECTIVE_DATE}
      sibling={{ href: "/terms-and-conditions", label: "Terms and Conditions" }}
    >
      <LegalSection id="scope" title="1. Scope">
        <p>This policy applies to personal information processed through:</p>
        <LegalList
          items={[
            <>Our public website at <strong>srishtihospital.in</strong> (appointment booking, patient dashboard, enquiries, and related pages).</>,
            "The Srishti Hospital mobile app for patients and authorised hospital staff.",
            "Digital services linked to your care when they use the same account or contact details you provide to us.",
          ]}
        />
        <p>
          It does not replace notices you may receive at the hospital, from your clinician, or for specific insurance or research programmes where additional notices apply.
        </p>
      </LegalSection>

      <LegalSection id="controller" title="2. Who is responsible">
        <p>
          <strong>{LEGAL_CONTACT.hospitalName}</strong>
          <br />
          {LEGAL_CONTACT.address}
          <br />
          Email: {mail(LEGAL_CONTACT.email)}
          <br />
          Phone: {tel(LEGAL_CONTACT.phone, LEGAL_CONTACT.phoneTel)}
        </p>
        <p>
          For privacy questions or complaints, contact us using the details above. Where required under Indian law, including the Digital Personal Data Protection Act, 2023, we will respond within reasonable timelines.
        </p>
      </LegalSection>

      <LegalSection id="collect" title="3. Information we collect">
        <LegalSubheading>Account and identity</LegalSubheading>
        <p>When you create or use a patient account (website or app), we may collect:</p>
        <LegalList
          items={[
            "Mobile phone number (sign-in and OTP verification).",
            "Full name and email address.",
            "Date of birth and gender when you complete your profile.",
            "Dependent family profiles under a guardian account (name, relationship, date of birth, and gender).",
          ]}
        />
        <LegalSubheading>Care, bookings, and services</LegalSubheading>
        <p>When you use our digital care features, we process information such as:</p>
        <LegalList
          items={[
            "Appointment requests and status (doctor, service, date and time, and reason).",
            "Home nursing requests (service, visit address, preferred date and time).",
            "Package, international, and general enquiries you submit.",
            "Medical documents you view or upload (prescriptions, reports, and related file metadata).",
            "Visit notes and records made available to you by authorised staff.",
            "Medicine orders (items, quantities, status, and prescription requirements).",
            "Feedback you choose to submit.",
          ]}
        />
        <LegalSubheading>Verification and notifications</LegalSubheading>
        <p>
          We send one-time passwords for login and registration via <strong>SMS and/or WhatsApp</strong> through messaging providers configured by the Hospital (such as Meta WhatsApp Cloud API and SMS providers where enabled). OTPs are used only for verification, not marketing.
        </p>
        <p>
          If you enable push notifications in the mobile app, we store a device push token linked to your account for appointment updates and hospital announcements. You can disable notifications in your device or app settings.
        </p>
        <LegalSubheading>Website and technical data</LegalSubheading>
        <LegalList
          items={[
            "When you sign in on the website, an access token is stored in browser local storage for session management (typically about one hour).",
            "Server and security logs (for example IP address and browser type) to protect our systems.",
            "On-site chat assistant messages are matched to hospital FAQs on the page and are not sent to third-party generative AI services.",
          ]}
        />
      </LegalSection>

      <LegalSection id="use" title="4. How we use information">
        <p>We use personal information to:</p>
        <LegalList
          items={[
            "Create and secure your account and provide patient features.",
            "Schedule, confirm, reschedule, or cancel appointments and related services.",
            "Coordinate home nursing, pharmacy orders, documents, and enquiries.",
            "Send service messages (OTP, appointment updates, optional push notifications).",
            "Show your profile, history, and records in the patient portal.",
            "Operate and secure our website and app and meet legal obligations.",
            "Publish patient stories or testimonials only where recorded patient consent exists.",
          ]}
        />
        <p>We do not sell your personal information or use your health data for third-party advertising.</p>
      </LegalSection>

      <LegalSection id="sharing" title="5. Sharing">
        <p>We may share personal information only as needed:</p>
        <LegalList
          items={[
            "With hospital staff involved in your care or your request.",
            "With service providers who host or support our systems (hosting, OTP delivery, push infrastructure) under confidentiality obligations.",
            "When required by law or to protect safety.",
            "With your direction (for example insurer or corporate partner coordination).",
          ]}
        />
      </LegalSection>

      <LegalSection id="retention" title="6. Retention and security">
        <p>
          We retain information while your account is active and as required for care, disputes, and medical record laws. We use access controls, HTTPS, authenticated APIs, and role-based staff permissions. No system is completely secure; protect your phone and OTP messages.
        </p>
      </LegalSection>

      <LegalSection id="rights" title="7. Your rights">
        <p>
          Subject to applicable law, you may access or update your profile in the app or dashboard, request correction, disable push notifications, and contact us about processing or grievances. Email {mail(LEGAL_CONTACT.email)} or call {tel(`+91 ${LEGAL_CONTACT.phone}`, LEGAL_CONTACT.phoneTel)}. We may verify your identity before changing account access.
        </p>
      </LegalSection>

      <LegalSection id="delete-account" title="7a. Deleting your account">
        <p>
          Patients can delete their account in the mobile app under Profile → Delete account, or on the website under Dashboard → Profile → Delete account. After deletion you cannot sign in with the same mobile number or email; use a different number and email to create a new account. Hospital treatment records may still be retained as required by law even though your digital access ends.
        </p>
      </LegalSection>

      <LegalSection id="other" title="8. Other matters">
        <p>
          Guardian accounts are responsible for dependent profile accuracy. International enquiries are processed to coordinate care at our Jaipur hospital; data may be stored in India. Our site may embed maps or videos governed by those providers’ policies. We may update this policy; the effective date above will change when we do.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="9. Contact">
        <p>
          <strong>{LEGAL_CONTACT.hospitalName}</strong>
          <br />
          {LEGAL_CONTACT.address}
          <br />
          {mail(LEGAL_CONTACT.email)} · {tel(`+91 ${LEGAL_CONTACT.phone}`, LEGAL_CONTACT.phoneTel)}
        </p>
      </LegalSection>
    </LegalDocumentShell>
  );
}