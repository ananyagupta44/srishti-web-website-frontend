import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocumentShell, LegalList, LegalSection } from "@/components/legal/LegalDocument";
import { LEGAL_CONTACT, LEGAL_EFFECTIVE_DATE } from "@/lib/legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms and Conditions | Srishti Hospital",
  description:
    "Terms of use for the Srishti Hospital website, patient accounts, and mobile application.",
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

export default function TermsAndConditionsPage() {
  return (
    <LegalDocumentShell
      title="Terms and Conditions"
      intro={`These terms govern your use of ${LEGAL_CONTACT.hospitalName}’s website, patient accounts, and mobile app. By using our digital services, you agree to these terms and to our Privacy Policy.`}
      effectiveDate={LEGAL_EFFECTIVE_DATE}
      sibling={{ href: "/privacy-policy", label: "Privacy Policy" }}
    >
      <LegalSection id="acceptance" title="1. Acceptance">
        <p>
          These Terms and Conditions (“Terms”) are between you and <strong>{LEGAL_CONTACT.hospitalName}</strong>,
          located at {LEGAL_CONTACT.address} (“Hospital”, “we”, “us”). Please read them together with our{" "}
          <Link href="/privacy-policy" className="font-semibold text-navy-700 hover:text-lilac-600">
            Privacy Policy
          </Link>
          .
        </p>
        <p>
          By creating an account, booking online, using the mobile app, or submitting an enquiry, you confirm that
          you are at least 18 years old (or using the service with a guardian’s authority) and accept these Terms. If
          you do not agree, do not use our digital services.
        </p>
      </LegalSection>

      <LegalSection id="services" title="2. Our digital services">
        <p>Our website and app help you:</p>
        <LegalList
          items={[
            "Browse hospital information, doctors, departments, and services.",
            "Request and manage appointments, home nursing, and enquiries.",
            "Use patient features such as your profile, documents, appointments, and notifications where enabled.",
            "Contact the hospital through published helplines and forms.",
          ]}
        />
        <p>
          Content is for general information and hospital coordination. It does not replace an in-person consultation.
          <strong> For emergencies, call </strong>
          <a href={`tel:${SITE.emergencyTel}`} className="font-semibold text-navy-700 hover:text-lilac-600">
            +91 93762 66605
          </a>
          <strong> or attend the nearest emergency department</strong> — do not rely on the app for urgent care.
        </p>
      </LegalSection>

      <LegalSection id="accounts" title="3. Accounts and security">
        <p>
          Patients sign in with a verified mobile number and one-time password (OTP). You must provide accurate details
          and keep them updated. You are responsible for activity on your account and for safeguarding OTP messages and
          your device.
        </p>
        <p>
          Guardian accounts may include dependent family profiles only where you are authorised to book care on their
          behalf. Authorised hospital staff use separate workforce accounts with permissions set by the Hospital.
        </p>
      </LegalSection>

      <LegalSection id="bookings" title="4. Appointments and requests">
        <p>
          Online booking submits a request for care. Confirmation depends on availability, clinical suitability, and
          hospital verification. We may propose alternative times or decline a booking where appropriate. Home-nursing
          and collection addresses must be accurate.
        </p>
      </LegalSection>

      <LegalSection id="records" title="5. Records, pharmacy, and payments">
        <p>
          Visit notes, prescriptions, reports, and uploads visible in your account are part of your care record at the
          Hospital. Medicine orders follow hospital pharmacy rules and valid prescriptions where required. Prices and
          payment for medicines and services are confirmed by the hospital team as stated in the app; online flows may
          not collect card payment in the app itself.
        </p>
      </LegalSection>

      <LegalSection id="conduct" title="6. Acceptable use">
        <p>You agree not to misuse our platforms, attempt unauthorised access to other people’s records, disrupt our
          systems, or impersonate the Hospital or its staff. We may suspend access that violates these Terms or
          threatens safety.
        </p>
      </LegalSection>

      <LegalSection id="ip" title="7. Intellectual property">
        <p>
          Hospital branding, website and app design, and editorial content are owned by or licensed to{" "}
          {LEGAL_CONTACT.hospitalName}. You may view public pages for personal, non-commercial use. You may not copy or
          exploit our content without written permission.
        </p>
      </LegalSection>

      <LegalSection id="delete-account" title="8. Deleting your account">
        <p>
          Patients may delete their account in the mobile app (Profile → Delete account) or on this website (Dashboard
          → Profile → Delete account). Deletion ends your digital access; we may retain treatment records as required
          by law. After deletion, the same mobile number and email cannot be used to register again unless the Hospital
          reactivates your account. See our{" "}
          <Link href="/privacy-policy#delete-account" className="font-semibold text-navy-700 hover:text-lilac-600">
            Privacy Policy
          </Link>{" "}
          for more detail.
        </p>
      </LegalSection>

      <LegalSection id="liability" title="9. Disclaimers and liability">
        <p>
          Except where a clinician at the Hospital has examined you and given specific advice, digital content does not
          constitute medical diagnosis or treatment. To the extent permitted by law, our liability for digital services
          is limited as allowed under applicable Indian law, without limiting liability that cannot be excluded by law.
        </p>
      </LegalSection>

      <LegalSection id="law" title="10. Governing law">
        <p>
          These Terms are governed by the laws of India. Courts at <strong>Jaipur, Rajasthan</strong> shall have
          jurisdiction, subject to applicable consumer protection forums. Contact us first at {mail(LEGAL_CONTACT.email)}{" "}
          to resolve concerns.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="11. Changes">
        <p>
          We may update these Terms. The effective date above will change when we post a new version. Continued use after
          changes constitutes acceptance where permitted by law.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="12. Contact">
        <p>
          <strong>{LEGAL_CONTACT.hospitalName}</strong>
          <br />
          {LEGAL_CONTACT.address}
          <br />
          {mail(LEGAL_CONTACT.email)} · {tel(`+91 ${LEGAL_CONTACT.phone}`, LEGAL_CONTACT.phoneTel)} · Helpline:{" "}
          {tel(SITE.helplineDisplay, SITE.helplineTel)}
        </p>
        <p>
          <Link href="/privacy-policy" className="font-semibold text-navy-700 hover:text-lilac-600">
            Privacy Policy
          </Link>
          {" · "}
          <Link href="/contact" className="font-semibold text-navy-700 hover:text-lilac-600">
            Contact us
          </Link>
        </p>
      </LegalSection>
    </LegalDocumentShell>
  );
}