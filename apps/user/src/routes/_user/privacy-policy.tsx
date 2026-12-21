import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  CreditCard,
  Headset,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

export const Route = createFileRoute("/_user/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | OdyNow" },
      {
        name: "description",
        content:
          "This policy explains how OdyNow, the operator of the OdyNow website and app (\"OdyNow\", \"we\", \"us\" or \"our\"), collects, uses, shares and protects your personal data when you book home services, work with us as a service partner, or use our field service management tools.",
      },
      { property: "og:title", content: "Privacy Policy | OdyNow" },
      {
        property: "og:description",
        content:
          "This policy explains how OdyNow, the operator of the OdyNow website and app (\"OdyNow\", \"we\", \"us\" or \"our\"), collects, uses, shares and protects your personal data when you book home services, work with us as a service partner, or use our field service management tools.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://services.odynow.com/privacy-policy" },
    ],
    links: [{ rel: "canonical", href: "https://services.odynow.com/privacy-policy" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(jsonLd),
      },
    ],
  }),
  component: PrivacyPolicyPage,
});

type PolicyBlock =
  | { type: "p"; text: string }
  | { type: "h4"; text: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "list"; items: string[] }
  | { type: "cta"; lead?: string; label: string; href: string };

type PolicySection = {
  id: string;
  number: string;
  title: string;
  icon: typeof XCircle;
  group?: string;
  blocks: PolicyBlock[];
};

const sections: PolicySection[] = [
  {
    id: "at-a-glance",
    number: "01",
    title: "Your privacy at a glance",
    icon: ShieldCheck,
    blocks: [
      { type: "p", text: "This short version can be read on its own. The full policy below has the details." },
      { type: "list", items: [
        "We collect the information needed to operate your account and booking, such as your name, phone number, email address, service address, payment status and job details.",
        "Your address, phone number and relevant job information are shared with the professional assigned to your booking, only for that job.",
        "OdyNow does not sell your personal data.",
        "Payments are handled by the payment service provider made available at checkout. OdyNow does not store your complete card number or card security code.",
        "You can request access to, correction of or deletion of your personal data, and withdraw consent where processing is based on consent, by emailing odynow01@gmail.com.",
      ] },
      { type: "cta", lead: "Want to see or change your data?", label: "Contact OdyNow about your privacy →", href: "/contact-us" },
    ],
  },
  {
    id: "contents",
    number: "02",
    title: "Contents",
    icon: CalendarClock,
    blocks: [
      { type: "list", items: [
        "1. What data we collect and why",
        "2. Where your data comes from",
        "3. Who we share it with",
        "4. Cookies and similar tools",
        "5. How we protect your data",
        "6. Data about service partners",
        "7. Data in our field service software",
        "8. Your rights and account deletion",
        "9. Grievance Officer and contact",
        "10. Children's data",
        "11. Changes to this policy",
      ] },
    ],
  },
  {
    id: "data-we-collect",
    number: "03",
    title: "1. What data we collect and why",
    icon: ShieldCheck,
    group: "What we collect, why, who sees it and how long we keep it",
    blocks: [
      { type: "p", text: "We collect personal data that is reasonably necessary to provide our services, manage bookings, communicate with users, process payments, support service partners and meet our legal obligations." },
      { type: "p", text: "The following table explains the main categories of data we may collect." },
      { type: "table", headers: ["Data", "Why we use it", "Who sees it", "How long we keep it"], rows: [
        ["Name, phone number and email", "To create your account, confirm bookings and contact you about services", "OdyNow support; the assigned professional may see your name and phone number", "While your account is active and generally up to 3 years after account closure, unless longer retention is required by law"],
        ["Service address and location pin", "To assign the right professional and identify available services in your area", "The professional assigned to that booking, for that job only", "Precise location data is generally retained for up to 90 days after the booking, unless required for a complaint or legal matter"],
        ["Booking details and job photos", "To arrange the service, manage complaints, provide re-service and maintain transaction records", "OdyNow support and the professional assigned to the job", "Generally up to 8 years, where required for business, tax, accounting or legal records"],
        ["Payment information", "To process payments, confirm transactions and issue refunds", "The payment service provider; OdyNow may see transaction status and limited payment reference information", "Generally up to 8 years for relevant transaction and accounting records, or longer where legally required"],
        ["Ratings, reviews and support messages", "To review service quality, respond to complaints and improve our services", "OdyNow support; reviews may be publicly displayed with your first name or chosen display name", "Generally up to 3 years after the relevant interaction, unless needed for a dispute or legal obligation"],
        ["Device and usage data, such as app version, IP address and pages visited", "To maintain the app, troubleshoot errors, prevent fraud and understand platform usage", "OdyNow and relevant analytics or technical service providers", "Generally up to 12 months, unless longer retention is required for security or legal reasons"],
        ["Marketing preferences", "To send offers and promotional communications where you have agreed to receive them", "OdyNow and relevant messaging providers", "Until you withdraw consent or opt out, subject to records needed to maintain your opt-out preference"],
      ] },
      { type: "p", text: "These periods are general retention guidelines. The actual retention period may vary depending on the purpose for which information was collected, legal requirements, disputes, fraud prevention and other legitimate business needs." },
      { type: "p", text: "We request your consent where required by applicable law, including for marketing communications and access to precise device location where the relevant feature requires it." },
      { type: "p", text: "You can withdraw consent at any time where processing is based on consent. Withdrawal does not affect processing that took place lawfully before you withdrew it." },
    ],
  },
  {
    id: "data-sources",
    number: "04",
    title: "2. Where your data comes from",
    icon: CheckCircle2,
    blocks: [
      { type: "p", text: "Most personal data comes directly from you when you:" },
      { type: "list", items: [
        "Create a OdyNow account.",
        "Book or reschedule a service.",
        "Submit your service address and contact details.",
        "Make a payment or request a refund.",
        "Contact our support team.",
        "Submit a review or provide feedback.",
        "Register as a OdyNow service partner.",
        "Use OdyNow's field service management software.",
      ] },
      { type: "p", text: "Some information is generated automatically when you use OdyNow, including booking history, device information, app usage and technical logs." },
      { type: "p", text: "We may also get information from:" },
      { type: "list", items: [
        "The professional assigned to your job including service notes, job status and photographs pertaining to the work.",
        "Payment service providers confirming payment, refund or transaction state.",
        "Third party social login providers such as Google, if you decide to login with that account.",
        "Business users who input customer or technician information into OdyNow’s field service management software.",
      ] },
      { type: "p", text: "We use the information we receive from these sources in accordance with this Policy and applicable law." },
    ],
  },
  {
    id: "sharing",
    number: "05",
    title: "3. Who we share it with",
    icon: Headset,
    group: "Sharing, cookies, security, partner and business data",
    blocks: [
      { type: "p", text: "We share personal data only when necessary to provide our services, operate the platform, meet legal obligations or protect users." },
      { type: "h4", text: "service technicians" },
      { type: "p", text: "The information needed to perform the job is sent to the professional assigned to your booking. This may include your name, phone number, service address and details of your work." },
      { type: "p", text: "We will only use your information to make the booking you are asking for and to communicate with you about the service." },
      { type: "h4", text: "Third party service providers ." },
      { type: "p", text: "We may use third party providers to assist us in operating OdyNow, including:" },
      { type: "list", items: [
        "Payment service providers that process refunds and payments.",
        "Cloud hosting & infrastructure providers that host and operate platform data.",
        "Booking confirmation and alerts via SMS, email and WhatsApp messaging providers.",
        "Analytics and technical service providers that help us to analyze Platform performance and troubleshoot problems.",
        "Verification service providers help with onboarding and verifying partners.",
      ] },
      { type: "p", text: "These providers will only have access to personal data as necessary to provide their services on behalf of OdyNow and shall be bound by applicable contractual and legal obligations." },
      { type: "h4", text: "Governmental Authorities and legal obligations" },
      { type: "p", text: "We may disclose information to government authorities, regulators, law enforcement agencies or other authorized parties as required by law, legal process or valid government request." },
      { type: "p", text: "We may also disclose where we believe in good faith that it is reasonably necessary to protect our users, prevent fraud, investigate security incidents or protect our legal rights." },
      { type: "h4", text: "Business transfers" },
      { type: "p", text: "If OdyNow is involved in a merger, acquisition, restructuring, sale or transfer of business assets, personal data may be transferred to the relevant successor or acquiring entity, subject to applicable law and appropriate safeguards." },
      { type: "h4", text: "International data processing" },
      { type: "p", text: "OdyNow may use third-party service providers whose infrastructure or operations are located in India or other countries. Where personal data is stored or processed outside India, we will do so in accordance with applicable Indian data protection requirements and any restrictions imposed by the relevant authorities." },
    ],
  },
  {
    id: "cookies",
    number: "06",
    title: "4. Cookies and similar technologies",
    icon: RefreshCw,
    blocks: [
      { type: "p", text: "We may use cookies and similar technology on our website to:" },
      { type: "list", items: [
        "Log me in.",
        "Remember your preferences and chosen location.",
        "Basic functions of the website.",
        "Observe how users engage with the website.",
        "Website Speed & User Experience Optimization",
        "“Measure the effectiveness of your promotional activities where possible.",
      ] },
      { type: "p", text: "We use essential cookies to make our site work. Other cookies like analytics and marketing cookies will only be used if you have given your consent." },
      { type: "p", text: "You may manage your cookie preferences, where available, by visiting the Cookie Settings option on our website or by adjusting your browser settings to block or delete cookies." },
      { type: "p", text: "Blocking certain types of essential cookies may impact your experience on the site and the services we are able to offer. For example, you may not be able to use certain features of the website including logging into an account or booking functionality." },
      
    ],
  },
  {
    id: "security",
    number: "07",
    title: "5. How we safeguard your data",
    icon: ShieldCheck,
    blocks: [
      { type: "p", text: "We have reasonable technical and organizational measures in place to protect personal data from unauthorized access, use, alteration, loss or misuse." },
      { type: "p", text: "Such measures might include:" },
      { type: "list", items: [
        "Encryption of information in transit and, where our systems support it, at rest.",
        "Access management aims to limit personal data to authorized personnel who need it for their work.",
        "Safe authentication and account access procedures",
        "Security reviews and monitoring to identify potential risks.",
        "Appropriate controls on third-party service providers that process personal data.",
        "Restricting access of professionals to customer information to assigned jobs.",
      ] },
      { type: "p", text: "No method of electronic transmission or storage over the Internet is fully secure. Therefore, we cannot guaranty absolute security." },
      { type: "p", text: "In the event of a breach of personal data we will take appropriate steps to investigate, contain and remedy the incident and notify affected individuals and the relevant authorities as required by applicable law." },
    ],
  },
  {
    id: "partner-data",
    number: "08",
    title: "6. Information on service partners",
    icon: Clock3,
    blocks: [
      { type: "p", text: "When professionals and service businesses register with OdyNow, we may collect information necessary to verify your identity, assess your eligibility, manage your bookings and process partner payments." },
      { type: "p", text: "This information can be:" },
      { type: "list", items: [
        "Name, email address and phone number.",
        "Business name and any registration information.",
        "Government-issued ID and proof of identity.",
        "PAN or other tax information etc as and when required.",
        "Bank account or payment details to pay affiliates.",
        "Profile picture and location",
        "Trade licenses, qualifications and professional certificates as appropriate.",
        "Service logs, including results of verification.",
      ] },
      { type: "p", text: "We use this data for partner verification, account management, payment processing, platform security and to respond to customer concerns." },
      { type: "p", text: "Partner verification documents are accessible by authorized OdyNow personnel involved in verification, account management or legal compliance and to relevant verification providers where necessary." },
      { type: "p", text: "Where required for legal, accounting, fraud prevention or dispute-related purposes, we will retain partner verification and payment records for a period of up to 8 years after the partner relationship ends. Where the information is no longer needed it will be deleted or anonymized, subject to any applicable retention requirements." },
      { type: "h4", text: "Partner location information" },
      { type: "p", text: "If a location-sharing feature is enabled for an active booking, a partner's location may be collected to support job assignment, arrival updates and service tracking." },
      { type: "p", text: "Such location information may be visible to authorised OdyNow personnel and, where the feature supports it, the customer associated with the booking." },
      { type: "p", text: "Location collection should be limited to the relevant service activity and should stop when the active job-tracking purpose ends, subject to necessary technical and legal retention requirements." },
    ],
  },
  {
    id: "software-data",
    number: "09",
    title: "7. Data in our field service software",
    icon: Headset,
    blocks: [
      { type: "p", text: "Businesses using OdyNow's field service management tools may enter information about their own customers, technicians and employees. This may include names, contact details, addresses, job notes, schedules, invoices and payment-related records." },
      { type: "p", text: "For this business data, the business generally determines why and how the information is used. The business acts as the Data Fiduciary, while OdyNow processes the information on its behalf to provide the software and related services." },
      { type: "p", text: "OdyNow uses this information to:" },
      { type: "list", items: [
        "Provide scheduling and job control utilities.",
        "Follow customers and technicians.",
        "Support the billing and payment process.",
        "Technical Support.",
        "Keep platforms secure and functioning.",
      ] },
      { type: "p", text: "We do not use customer information from one business for independent purposes of another business." },
      { type: "p", text: "If a company closes its OdyNow account it can request that its business data be returned or deleted. Where we are legally and technically able to do so, we will try to fulfill the export, return or deletion you have requested within 30 days of confirming your request." },
      { type: "p", text: "Some data is kept in secure backups for a limited period of time or as required by law." },
      { type: "p", text: "The business is responsible for having the appropriate legal basis, permissions and notices in place prior to sharing its customers’ or employees’ personal data with OdyNow." },
      { type: "cta", lead: "Questions about business data?", label: "Talk to Our Team →", href: "/contact-us" },
    ],
  },
  {
    id: "your-rights",
    number: "10",
    title: "8. Your rights and account deletion",
    icon: CheckCircle2,
    group: "Your rights, account deletion, Grievance Officer and changes",
    blocks: [
      { type: "p", text: "Under the Digital Personal Data Protection Act, 2023 of India and the applicable rules, you may have the following rights regarding your Personal Data:" },
      { type: "h4", text: "Get your info" },
      { type: "p", text: "You may request information about the personal data that OdyNow processes about you and the relevant details of its use and sharing, as provided for under applicable law." },
      { type: "h4", text: "Update or correct your information" },
      { type: "p", text: "You have the right to request correction of inaccurate or incomplete personal data. You can also update some account details directly through your profile where available." },
      { type: "h4", text: "Delete request" },
      { type: "p", text: "You may ask that personal data no longer needed for the purpose for which it was collected be deleted, in accordance with applicable law." },
      { type: "h4", text: "Withdraw consent" },
      { type: "p", text: "Where we process your personal data based on consent, you can withdraw that consent. Withdrawal will not affect processing carried out lawfully before the withdrawal." },
      { type: "h4", text: "Nominate another person" },
      { type: "p", text: "You may nominate another person to exercise applicable rights on your behalf in the event of your death or incapacity, in accordance with applicable law." },
      { type: "h4", text: "Raise a grievance" },
      { type: "p", text: "You can raise a complaint with OdyNow's Grievance Officer. If you are not satisfied with the response, you may use the complaint mechanisms available under applicable law, including approaching the Data Protection Board of India where applicable." },
      { type: "h4", text: "How to exercise your rights" },
      { type: "p", text: "Please send an email request to odynow01@gmail.com. Please provide enough information to identify your account and help us understand what you’re asking. We might need reasonable verification before we act on it." },
      { type: "p", text: "We will try to respond to privacy inquiries within thirty days, depending upon the nature of the inquiry and any legal obligations." },
      { type: "h4", text: "Deleting your account" },
      { type: "p", text: "To request account deletion, email our support team at odynow01@gmail.com." },
      { type: "p", text: "After verifying your request, we aim to delete or anonymise personal data that is no longer required within 30 days, except information that must be retained for legal, tax, accounting, security, fraud prevention or dispute-related purposes." },
      { type: "p", text: "Relevant invoices, payment records and transaction documents may be retained for up to 8 years, or longer where required by applicable law." },
      { type: "p", text: "If you delete your account, your future bookings, access to your booking history and other account services may be affected. If you have a live booking, please contact support before requesting your account to be closed." },
      { type: "cta", label: "Request Your Data or Delete Your Account →", href: "/contact-us" },
    ],
  },
  {
    id: "grievance-officer",
    number: "11",
    title: "9. Grievance Officer and contact person details",
    icon: Headset,
    blocks: [
      { type: "p", text: "If you have any question, concern or complaint concerning how OdyNow collects, uses or protects your personal data, you can contact our Grievance Officer." },
      { type: "list", items: [
        "Grievance Officer Name: OdyNow",
        "Email: odynow01@gmail.com",
        "Customer support: odynow01@gmail.com",
        "Contact page: services.odynow.com/contact-us",
        "Correspondence address: Registered office address of OdyNow as per official business registration records.",
      ] },
      { type: "p", text: "We will acknowledge receipt within 48 hours and seek to resolve within a month, depending on the nature of the complaint and legal requirements." },
      { type: "p", text: "If you are not satisfied with our response, you may approach the relevant authority or use the grievance mechanism available under the applicable laws of India." },
    ],
  },
  {
    id: "children",
    number: "12",
    title: "10. Children's data",
    icon: XCircle,
    blocks: [
      { type: "p", text: "OdyNow accounts and bookings are intended for individuals aged 18 years and above." },
      { type: "p", text: "We do not knowingly collect personal data directly from children under 18 for account registration or independent booking purposes." },
      { type: "p", text: "If you believe a child has provided personal data to OdyNow, please contact us at odynow01@gmail.com. We will review the matter and take appropriate steps in accordance with applicable law." },
    ],
  },
  {
    id: "changes",
    number: "13",
    title: "11. Changes to this policy",
    icon: CreditCard,
    blocks: [
      { type: "p", text: "We may update this Privacy Policy when our services, data practices or applicable laws change." },
      { type: "p", text: "The “Last updated” date at the top of this page identifies the latest version." },
      { type: "p", text: "If a change significantly affects how we collect or use personal data, we will make reasonable efforts to notify you through the OdyNow website, app or email before the change takes effect." },
      { type: "p", text: "Where applicable law requires fresh consent, we will obtain it before carrying out the relevant processing." },
    ],
  },
];

const faqs = [
  { question: "What personal data does OdyNow collect?", answer: "OdyNow collects information such as your name, phone number, email address, service address, booking details and payment status. We may also collect relevant job photographs, reviews, support messages and basic device and usage information. Service partners may also provide verification documents and payment details." },
  { question: "Does the professional see my phone number and address?", answer: "Yes. The professional assigned to your booking may receive your name, phone number, service address and relevant job information. This information is shared to help them contact you and complete the assigned service." },
  { question: "Does OdyNow sell my personal data?", answer: "No. OdyNow does not sell personal data. We share relevant information with assigned professionals, service providers who help operate the platform and authorities where required by law." },
  { question: "Does OdyNow store my card details?", answer: "No. Card payments are handled by the payment service provider available at checkout. OdyNow does not store your complete card number or card security code. We may receive transaction status and limited payment reference information." },
  { question: "How do I delete my OdyNow account and data?", answer: "You can request account deletion by emailing odynow01@gmail.com. We aim to delete or anonymise personal data that is no longer required within 30 days, except information that must be retained for legal, tax, accounting or other permitted purposes." },
  { question: "For how long does OdyNow keep my data?", answer: "OdyNow will retain personal data for no longer than is necessary for the purposes for which we collected it, including for the purposes of satisfying any legal, accounting, or reporting requirements. Account information is normally retained for a maximum of 3 years after closure and relevant booking and payment records may be retained for up to 8 years. The retention periods for other data categories are described in this policy." },
  { question: "What are my rights under the DPDP Act?", answer: "Depending on applicable law, you can request access to your personal data, ask for corrections or deletion, withdraw consent, nominate another person to exercise your rights and raise a grievance with OdyNow or the relevant authority." },
  { question: "Does OdyNow use cookies?", answer: "Yes. OdyNow may use essential cookies to keep the website working and remember your preferences. Analytics and marketing cookies are used only where the required consent has been obtained. You can manage your preferences through Cookie Settings, where available." },
  { question: "Who owns the customer data a business stores in OdyNow's software?", answer: "The business generally retains its rights to the customer records, job history and other business information it enters. OdyNow processes that information on the business's behalf to provide the software and related services." },
  { question: "How do I contact OdyNow about privacy?", answer: "You can contact the OdyNow Grievance Officer or our support team at odynow01@gmail.com. You can also visit our Contact Us page." },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://services.odynow.com/#organization",
      name: "OdyNow",
      url: "https://services.odynow.com/",
      logo: {
        "@type": "ImageObject",
        url: "https://services.odynow.com/logo.png",
      },
      description:
        "OdyNow connects customers with home service professionals for AC repair, plumbing, electrical work, deep cleaning, painting and pest control. It also helps service businesses manage bookings, technicians and payments.",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "odynow01@gmail.com",
        url: "https://services.odynow.com/contact-us",
        areaServed: "IN",
        availableLanguage: ["English"],
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://services.odynow.com/#website",
      url: "https://services.odynow.com/",
      name: "OdyNow",
      publisher: {
        "@id": "https://services.odynow.com/#organization",
      },
      inLanguage: "en-IN",
    },
    {
      "@type": "WebPage",
      "@id": "https://services.odynow.com/privacy-policy#webpage",
      url: "https://services.odynow.com/privacy-policy",
      name: "Privacy Policy | OdyNow",
      description:
        "This policy explains how OdyNow, the operator of the OdyNow website and app (\"OdyNow\", \"we\", \"us\" or \"our\"), collects, uses, shares and protects your personal data when you book home services, work with us as a service partner, or use our field service management tools.",
      isPartOf: {
        "@id": "https://services.odynow.com/#website",
      },
      about: {
        "@id": "https://services.odynow.com/#organization",
      },
      mainEntity: {
        "@id": "https://services.odynow.com/privacy-policy#faq",
      },
      breadcrumb: {
        "@id": "https://services.odynow.com/privacy-policy#breadcrumb",
      },
      dateModified: "2026-12-12",
      inLanguage: "en-IN",
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://services.odynow.com/privacy-policy#breadcrumb",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://services.odynow.com/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Privacy Policy",
          item: "https://services.odynow.com/privacy-policy",
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": "https://services.odynow.com/privacy-policy#faq",
      isPartOf: {
        "@id": "https://services.odynow.com/privacy-policy#webpage",
      },
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer.replace(/\n/g, " "),
        },
      })),
    },
  ],
};


function PolicyBlockView({ block }: { block: PolicyBlock }) {
  switch (block.type) {
    case "h4":
      return (
        <h4 className="pt-3 text-base font-extrabold tracking-tight text-slate-950 sm:text-lg">
          {block.text}
        </h4>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-2xl border border-orange-100">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#fff7ed] text-slate-950">
              <tr>
                {block.headers.map((h) => (
                  <th key={h} className="px-4 py-3 font-extrabold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100">
              {block.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) => (
                    <td
                      key={i}
                      className={`px-4 py-3 align-top leading-7 ${i === 0 ? "font-semibold text-slate-900" : "text-slate-600"}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "list":
      return (
        <ul className="space-y-2">
          {block.items.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm leading-7 text-slate-600">
              <CheckCircle2 className="mt-1.5 h-4 w-4 shrink-0 text-emerald-600" />
              {item}
            </li>
          ))}
        </ul>
      );
    case "cta":
      return (
        <p className="text-sm leading-7 text-slate-600">
          {block.lead && <>{block.lead} </>}
          <a href={block.href} className="font-extrabold text-orange-700 hover:text-orange-900">
            {block.label}
          </a>
        </p>
      );
    default:
      return <p className="text-sm leading-7 text-slate-600">{block.text}</p>;
  }
}

function PrivacyPolicyPage() {
  return (
    <main className="overflow-hidden text-slate-800">
      {/* Hero */}
      <section className="relative isolate border-b border-orange-100">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_12%,rgba(255,190,120,0.25),transparent_38%),linear-gradient(180deg,#fffaf4_0%,#fff7ed_100%)]" />
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-700"
          >
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <div className="mt-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[.14em] text-orange-700 shadow-sm">
              <ShieldCheck className="h-4 w-4" /> Your privacy at a glance
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Privacy{" "}
              <span className="text-[#e87916]">Policy</span>
            </h1>
            <p className="mt-6 text-base leading-8 text-slate-600 sm:text-lg">
              This policy explains how OdyNow, the operator of the OdyNow website and app ("OdyNow", "we", "us" or "our"), collects, uses, shares and protects your personal data when you book home services, work with us as a service partner, or use our field service management tools.
            </p>
            <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
              Under India's Digital Personal Data Protection Act, 2023, you are the "Data Principal" and OdyNow acts as a "Data Fiduciary" for the personal data it decides how to process. Where a business uses OdyNow's field service management software, that business may act as the Data Fiduciary for the personal data it enters, while OdyNow processes that data on its behalf.
            </p>
            <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
              If you have a question about how we handle your personal data, you can contact us at odynow01@gmail.com or refer to the Grievance Officer details in Section 9.
            </p>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[.12em] text-slate-400">
              Last updated: 12 December 2026
            </p>
          </div>
        </div>
      </section>

      {/* Policy content */}
      <section className="border-y border-orange-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">

          <div className="min-w-0 ">
            <div className="space-y-10">
              {sections.map(({ id, title, group, blocks }) => (
                <article
                  key={id}
                  id={id}
                  className="scroll-mt-8 border-b border-slate-100 pb-10 last:border-0"
                >
                  <div className="flex items-start gap-4">
                    
                    <div className="min-w-0">
                      {group && (
                        <p className="text-xs font-bold uppercase tracking-[.14em] text-orange-700">
                          {group}
                        </p>
                      )}
                      <h3 className="mt-1 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                        {title}
                      </h3>
                      <div className="mt-4 space-y-4">
                        {blocks.map((block, i) => (
                          <PolicyBlockView key={i} block={block} />
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <article id="faq" className="scroll-mt-8 mt-10 border-t border-slate-100 pt-10">
              <div className="flex items-start gap-4">
                
                <div className="min-w-0">
                  <h3 className="mt-1 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                    Privacy questions about OdyNow
                  </h3>
                  <div className="mt-4 space-y-6">
                    {faqs.map((faq) => (
                      <div key={faq.question}>
                        <h4 className="text-base font-extrabold text-slate-950">{faq.question}</h4>
                        {faq.answer.split("\n").map((line) => (
                          <p key={line} className="mt-2 text-sm leading-7 text-slate-600">
                            {line}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

    </main>
  );
}