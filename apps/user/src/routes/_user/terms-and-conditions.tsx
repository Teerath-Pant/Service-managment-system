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

export const Route = createFileRoute("/_user/terms-and-conditions")({
  head: () => ({
    meta: [
      { title: "Terms and Conditions | Premium Serve" },
      {
        name: "description",
        content:
          "These Terms and Conditions govern your use of the Premium Serve website, mobile application and related services.",
      },
      { property: "og:title", content: "Terms and Conditions | Premium Serve" },
      {
        property: "og:description",
        content:
          "These Terms and Conditions govern your use of the Premium Serve website, mobile application and related services.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://hovisu.com/terms-and-conditions" },
    ],
    links: [{ rel: "canonical", href: "https://hovisu.com/terms-and-conditions" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(jsonLd),
      },
    ],
  }),
  component: TermsAndConditionsPage,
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
    id: "key-points",
    number: "01",
    title: "Key points in plain language",
    icon: ShieldCheck,
    blocks: [
      { type: "p", text: "This summary helps you find what matters most. The full terms below are what apply." },
      { type: "list", items: [
        "Premium Serve is a platform that connects customers with independent service professionals and service businesses. The professionals do the work, and Premium Serve provides the booking platform and customer support.",
        "You see the applicable service price before confirming a booking. Any additional work or materials requiring an extra charge must be approved by you before the work begins.",
        "Make payments using the payment methods available through Premium Serve. Payments made directly to a professional outside the platform are not covered by Premium Serve's booking support, refunds or re-service arrangements.",
        "Cancellations, rescheduling and refunds are governed by our Cancellation and Refund Policy.",
        "If something goes wrong, contact our support team first. If your complaint remains unresolved, you can escalate it to our Grievance Officer.",
      ] },
      { type: "cta", lead: "Got questions about these terms?", label: "Contact Our Support Team →", href: "/contact-us" },
    ],
  },
  {
    id: "contents",
    number: "02",
    title: "Contents",
    icon: CalendarClock,
    blocks: [
      { type: "list", items: [
        "About Premium Serve and these terms",
        "Your account and eligibility",
        "Bookings",
        "Pricing, payments and taxes",
        "Refunds and cancellations",
        "Customer conduct",
        "Reviews and ratings",
        "Terms for service partners",
        "Terms for field service software users",
        "Our intellectual property",
        "Disclaimers and limitation of liability",
        "Indemnity",
        "Suspension and termination",
        "Governing law and dispute resolution",
        "Grievance redressal",
        "General terms",
      ] },
    ],
  },
  {
    id: "about",
    number: "03",
    title: "1. About Premium Serve and these terms",
    icon: ShieldCheck,
    group: "Terms for customers",
    blocks: [
      { type: "p", text: "Premium Serve operates an online platform where customers can discover and book home services, including AC repair, plumbing, electrical work, deep cleaning, painting and pest control." },
      { type: "p", text: "Services are carried out by independent service professionals and service businesses that partner with Premium Serve. Premium Serve provides the platform through which customers can discover services, make bookings and receive booking-related support." },
      { type: "p", text: "Premium Serve may conduct identity, business or service-related verification checks before allowing professionals to accept bookings. These checks do not guarantee the quality, outcome or suitability of every service. The professional or service business remains responsible for carrying out the agreed work." },
      { type: "p", text: "We may update these terms when our services, business practices or applicable laws change. The “Last updated” date at the top of this page identifies the latest version." },
      { type: "p", text: "If we make a significant change, we will make reasonable efforts to notify you through the website, app, email or another appropriate communication channel before the change takes effect." },
      { type: "p", text: "Your continued use of Premium Serve after the updated terms take effect means you accept the revised terms." },
    ],
  },
  {
    id: "account",
    number: "04",
    title: "2. Your account and your eligibility",
    icon: CheckCircle2,
    blocks: [
      { type: "p", text: "To register and use Premium Serve you must:" },
      { type: "list", items: [
        "Must be 18 years or older.",
        "Legal capacity to enter into a binding agreement under the laws of India.",
        "Please provide full and correct information including your name, telephone number and service address.",
        "Maintain accurate account information.",
      ] },
      { type: "p", text: "You are liable for any activity that occurs through your account. Keep your passwords, login credentials and one time passwords private. Keep them to yourself." },
      { type: "p", text: "IIf you suspect your account has been accessed or used without your authorization, please contact Premium Serve support immediately." },
      { type: "p", text: "Premium Serve may ask for additional information to verify your identity, protect your account, or meet applicable requirements." },
    ],
  },
  {
    id: "bookings",
    number: "05",
    title: "3. bookings",
    icon: CalendarClock,
    blocks: [
      { type: "p", text: "Upon booking you will be required to select the service, preferred date and time, and provide the correct service address and other required information." },
      { type: "p", text: "You have received a booking confirmation through the Premium Serve app, website or other official communication channel." },
      { type: "p", text: "Premium Serve may assign your booking to a suitable service professional. If the professional assigned to you is unavailable, Premium Serve has the option to assign a different professional or contact you about rescheduling." },
      { type: "p", text: "You must have a person over 18 years of age on the property while the service is taking place unless you have made other arrangements beforehand." },
      { type: "p", text: "A professional may refuse, suspend or terminate a job when:" },
      { type: "list", items: [
        "The work requested is substantially different from the service booked.",
        "The workplace or premises is unsafe.",
        "The client is threatening or abusive to the professional",
        "The requested work is illegal or cannot be done safely.",
        "Access, facilities or information is provided as necessary.",
      ] },
      { type: "p", text: "If a booking cannot be completed, the relevant cancelation and refund terms will apply." },
    ],
  },
  {
    id: "pricing",
    number: "06",
    title: "4. Prices, payments and taxes",
    icon: CreditCard,
    blocks: [
      { type: "p", text: "We will display the relevant service price before you confirm a booking. If taxes or other fees apply, they will be displayed during the booking or payment process." },
      { type: "p", text: "If a professional finds additional work or materials outside the original booking they must explain why and cost before proceeding. We cannot start any further work until you have approved the additional charges." },
      { type: "p", text: "At the checkout you can pay with the payment methods offered by Premium Serve. “Options may include digital payment methods and, where supported for the particular booking, cash." },
      { type: "p", text: "Payments made online may be processed by third-party payment service providers. Your payment information is handled according to the applicable payment provider's terms and privacy practices." },
      { type: "h4", text: "Off-platform payments" },
      { type: "p", text: "Customers should make payments through Premium Serve using the payment options provided for their booking." },
      { type: "p", text: "If you pay a professional directly outside Premium Serve or arrange a separate booking outside the platform, that transaction is not covered by Premium Serve's platform-based payment support, cancellation process, refunds or re-service arrangements." },
    ],
  },
  {
    id: "refunds",
    number: "07",
    title: "5. Refunds and cancellations",
    icon: RefreshCw,
    blocks: [
      { type: "p", text: "You may cancel or reschedule a booking in accordance with our Cancellation and Refund Policy, which forms part of these terms." },
      { type: "p", text: "That policy explains:" },
      { type: "list", items: [
        "When you can cancel a booking without a fee.",
        "When cancellation or visit fees may apply.",
        "How to reschedule a booking.",
        "What happens if Premium Serve or a professional cancels.",
        "How to report a late arrival or an unsatisfactory service.",
        "How refunds are reviewed and processed.",
      ] },
      { type: "p", text: "Please read the Cancelation and Refund Policy before you confirm your booking." },
    ],
  },
  {
    id: "conduct",
    number: "08",
    title: "6. Customer behavior",
    icon: Headset,
    blocks: [
      { type: "p", text: "Customers are expected to show respect for service professionals and Premium Serve staff." },
      { type: "p", text: "When booking a service you accept:" },
      { type: "list", items: [
        "Make the work environment safe and accessible.",
        "Supply water, electricity and other basic facilities where they are reasonably necessary for the service.",
        "Give accurate details of the property and work needed.",
        "Be on agreed date & time.",
        "Treat professionals and support staff with respect.",
        "Do not be abusive, harass, threaten or discriminate.",
        "Don’t ask professionals to do anything illegal, dangerous or unauthorized.",
        "Use promotional offers, referral codes and discounts in accordance with the terms and conditions set forth on them.",
      ] },
      { type: "p", text: "Premium Serve reserves the right to investigate complaints and take appropriate action including but not limited to suspension or restriction of accounts for violation of these rules." },
    ],
  },
  {
    id: "reviews",
    number: "09",
    title: "7. Reviews and ratings",
    icon: ShieldCheck,
    blocks: [
      { type: "p", text: "Once a job is done you may be able to review the pro and leave some feedback." },
      { type: "p", text: "Reviews should be relevant and from your own experience. You will not:" },
      { type: "list", items: [
        "Write false or deceptive reviews.",
        "Post content that is abusive, threatening or discriminatory.",
        "Share other people’s personal or private info.",
        "Post content that is not related to the service.",
        "Or incentives for dishonest ratings, or something.",
      ] },
      { type: "p", text: "By submitting your review, you allow Premium Serve to display it on their website, app and related promotional channels." },
      { type: "p", text: "Premium Serve may remove or restrict reviews that do not comply with these terms or with applicable laws." },
    ],
  },
  {
    id: "partner-terms",
    number: "10",
    title: "8. Partner terms of service",
    icon: Clock3,
    group: "Terms of service for software users and service partners",
    blocks: [
      { type: "p", text: "To become a partner of Premium Serve services you must go through the proper registration and verification procedure. This may include checking your identity or your business information and verifying your area of service or professional skills." },
      { type: "p", text: "As a partner of Premium Serve you commit to:" },
      { type: "list", items: [
        "Make sure you have all the required licences, registrations, qualifications and certifications for your trade.",
        "Provide services safely, professionally and with care.",
        "Follow the service details and price you agreed with the customer.",
        "No billable work without customer sign off by Premium Serve.",
        "All customer information is confidential and can only be used for legitimate purposes in servicing the customer.",
        "Follow applicable laws, safety requirements and partner guidelines of Premium Serve.",
        "For bookings made via Premium Serve, do not ask for or receive any payment outside of the Premium Serve platform.",
      ] },
      { type: "p", text: "Partners may not use customer information obtained through Premium Serve to divert an existing Premium Serve reservation or to bypass the reservation and payment process of the platform." },
      { type: "h4", text: "Partner relationship" },
      { type: "p", text: "Unless a separate written agreement states otherwise, service partners operate as independent professionals or service businesses and are not employees of Premium Serve." },
      { type: "p", text: "Partners are responsible for their own business operations, employees, technicians, taxes, licences, insurance and legal obligations." },
      { type: "h4", text: "Partner fees and payouts" },
      { type: "p", text: "Any commission, platform fee, subscription charge or other commercial arrangement applicable to a partner will be communicated through the partner agreement or the relevant partner plan." },
      { type: "p", text: "Partner earnings and payouts will be handled according to the applicable partner agreement and payout schedule." },
      { type: "p", text: "Premium Serve may restrict, suspend or terminate a partner account for safety concerns, fraud, repeated complaints, failure to complete bookings or violations of these terms or the partner agreement." },
      { type: "cta", lead: "Want to work with Premium Serve?", label: "Become a Partner →", href: "/become-partner" },
    ],
  },
  {
    id: "software-terms",
    number: "11",
    title: "9. Terms for field service software users",
    icon: Headset,
    blocks: [
      { type: "p", text: "Premium Serve may provide businesses with field service management tools for scheduling, dispatching, job tracking, customer management, invoicing and payment-related activities." },
      { type: "p", text: "If your business uses these tools, the following additional terms apply." },
      { type: "h4", text: "Subscriptions and fees" },
      { type: "p", text: "Any subscription, service fee or other charge applicable to your business will be displayed in the relevant plan or communicated through your business agreement." },
      { type: "p", text: "Billing frequency, renewal arrangements and cancellation conditions will follow the terms presented when you subscribe or enter into an agreement with Premium Serve." },
      { type: "h4", text: "Your business data" },
      { type: "p", text: "Your business retains its rights to the customer records, job history, invoices and other business information that it submits to Premium Serve." },
      { type: "p", text: "Premium Serve uses this information to provide and maintain the software, support business operations and perform other activities described in our Privacy Policy." },
      { type: "p", text: "You may contact Premium Serve support to request information about accessing or exporting your business data, subject to applicable technical and legal requirements." },
      { type: "h4", text: "Your users" },
      { type: "p", text: "You are responsible for managing access to your business account, including access provided to technicians, employees, contractors and office staff." },
      { type: "p", text: "You must ensure that authorised users follow these terms and use the software appropriately." },
      { type: "h4", text: "Acceptable use" },
      { type: "p", text: "You must not:" },
      { type: "list", items: [
        "Use the software for illegal activities.",
        "Send spam or unauthorised communications.",
        "Upload malware or harmful content.",
        "Access information or an account of another business.",
        "Interfere with the security, operation or availability of the platform.",
        "Copy, modify or reverse-engineer the software without permission.",
      ] },
      { type: "h4", text: "Availability" },
      { type: "p", text: "Premium Serve uses reasonable efforts to keep its software and services running. However, there may be temporary interruptions for reasons of maintenance, technical problems, third party services, network problems or other reasons." },
      { type: "p", text: "Premium Serve does not guarantee uninterrupted or error-free availability unless a separate written agreement expressly provides otherwise." },
      { type: "cta", lead: "Questions about the software?", label: "Contact Our Team →", href: "/contact-us" },
    ],
  },
  {
    id: "intellectual-property",
    number: "12",
    title: "10. Our intellectual property",
    icon: ShieldCheck,
    group: "Legal terms",
    blocks: [
      { type: "p", text: "The Premium Serve name, logo, website, mobile application, software, design, text, graphics and other platform content are owned by Premium Serve or its respective licensors." },
      { type: "p", text: "You may use these materials only as permitted under these terms and for legitimate use of the Premium Serve platform." },
      { type: "p", text: "You must not copy, reproduce, distribute, sell, modify, scrape, reverse-engineer or commercially exploit any part of the platform without prior written permission, except where applicable law expressly permits it." },
      { type: "p", text: "Nothing in these terms transfers ownership of Premium Serve's intellectual property to you." },
    ],
  },
  {
    id: "liability",
    number: "13",
    title: "11. Disclaimers and limitation of liability",
    icon: XCircle,
    blocks: [
      { type: "p", text: "Premium Serve makes reasonable efforts to maintain a reliable platform, provide booking support and verify service partners. However, we do not guarantee that the platform will always be available, uninterrupted, secure or free from errors." },
      { type: "p", text: "Services are carried out by independent professionals and service businesses. Premium Serve connects customers with partners, but does not provide every service booked via the platform itself." },
      { type: "p", text: "The professional or service business remains responsible for the work it performs including quality, safety and completion of the service." },
      { type: "p", text: "Premium Serve will not be liable for any indirect, incidental, special or consequential losses including loss of profits, business opportunities or expected savings, to the maximum extent permitted by applicable law." },
      { type: "p", text: "In accordance with applicable law, Premium Serve’s aggregate liability for any claim arising directly in connection with any particular booking will be limited to the amount paid by you to Premium Serve for that booking." },
      { type: "p", text: "Nothing in these terms shall exclude or limit the rights available to consumers under the Consumer Protection Act, 2019 or any liability that cannot be excluded or limited under the Indian law." },
    ],
  },
  {
    id: "indemnity",
    number: "14",
    title: "12. Indemnification",
    icon: ShieldCheck,
    blocks: [
      { type: "p", text: "You agree to indemnify and hold harmless Premium Serve, its operators, employees and representatives against any reasonable losses, claims, damages, liabilities and expenses arising out of:" },
      { type: "list", items: [
        "Your breach of these terms.",
        "Your illegal or fraudulent use of the platform.",
        "Your violation of someone else’s rights.",
        "Your use of the services or software in contravention of",
        "Your violation of applicable laws or regulations.",
      ] },
      { type: "p", text: "This provision shall be enforced to the fullest extent permitted under applicable law and does not affect any rights or protections that may not be waived under applicable law." },
    ],
  },
  {
    id: "termination",
    number: "15",
    title: "13. Suspension and termination",
    icon: XCircle,
    blocks: [
      { type: "p", text: "You may request closure of your Premium Serve account at any time by contacting our support team at support@Premium Serve.com." },
      { type: "p", text: "Premium Serve may restrict, suspend or terminate an account if:" },
      { type: "list", items: [
        "You violate these terms or applicable policies.",
        "Your account is involved in fraud, misuse or suspicious activity.",
        "You engage in abusive, threatening or unlawful behaviour.",
        "You misuse promotional offers or platform services.",
        "We are required to do so by law or a competent authority.",
      ] },
      { type: "p", text: "Where reasonably possible, Premium Serve will notify you of the reason for suspension or termination. We may withhold information where disclosure is prohibited by law or necessary to protect security or prevent fraud." },
      { type: "p", text: "Please be aware that closing your account will not cancel any payment obligations you have, or relieve you of any liabilities for completed bookings, outstanding disputes or any past violations." },
    ],
  },
  {
    id: "governing-law",
    number: "16",
    title: "14. Governing law and dispute resolution",
    icon: ShieldCheck,
    blocks: [
      { type: "p", text: "The governing law for these terms shall be the laws of India." },
      { type: "p", text: "If you have any dispute about Premium Serve please in the first instance contact our support team so we can try to resolve the matter together." },
      { type: "p", text: "If the dispute is not resolved through our support process within 30 days of your receipt of your complaint, you may pursue such remedies as are available to you under applicable Indian law." },
      { type: "p", text: "Disputes arising under these terms shall be subject to the jurisdiction of the competent courts in India, subject to the provisions of applicable consumer protection laws and other mandatory legal provisions." },
      { type: "p", text: "Nothing in this section precludes a consumer from seeking assistance from a consumer commission or other authority having jurisdiction under applicable law." },
    ],
  },
  {
    id: "grievance",
    number: "17",
    title: "15. Grievance redressal",
    icon: Headset,
    blocks: [
      { type: "p", text: "If you have a complaint about Premium Serve, a booking, a service partner or our platform, please contact our support team first." },
      { type: "p", text: "Support email: support@Premium Serve.com" },
      { type: "p", text: "If your concern is not resolved through the regular support process, you may escalate it to our Grievance Officer." },
      { type: "p", text: "Grievance Officer: Premium Serve Grievance Officer Email: support@Premium Serve.com Send to the official registered or business correspondence address of Premium Serve as set forth in its applicable business records. Working Days/Hours: Monday to Friday, 10:00 AM to 6:00 PM IST (closed on public holidays)." },
      { type: "p", text: "We will acknowledge complaints within 48 hours of receipt and aim to resolve them within one month depending on the nature of the complaint and any legal requirements." },
      { type: "cta", label: "File a complaint →", href: "/contact-us" },
    ],
  },
  {
    id: "general",
    number: "18",
    title: "16. General Conditions",
    icon: CheckCircle2,
    blocks: [
      { type: "p", text: "These terms along with the Privacy Policy, Cancelation and Refund Policy and any other policies or agreements referenced herein, constitute the agreement between you and Premium Serve in relation to your use of the platform." },
      { type: "p", text: "If any of these terms are held to be invalid or unenforceable, the remaining terms will remain in effect." },
      { type: "p", text: "Premium Serve does not waive its right to later enforce a provision by not enforcing the provision immediately." },
      { type: "p", text: "Premium Serve shall have no liability for delay or failure caused by circumstances beyond its reasonable control, including but not limited to natural disasters, strikes, government restrictions, power failures, network outages, or disruptions to third-party services." },
      { type: "p", text: "Without the prior written consent of Premium Serve, you may not assign your rights or obligations under these terms to any other person." },
      { type: "p", text: "These terms are made available electronically and may be accepted electronically, including by registering for an account, confirming a booking or continuing to use the platform, in accordance with applicable Indian law." },
    ],
  },
];

const faqs = [
  { question: "Who provides the services booked on Premium Serve?", answer: "Services are carried out by independent service professionals and service businesses that partner with Premium Serve. Premium Serve provides the platform for discovering services, making bookings and receiving booking-related support." },
  { question: "Who is allowed to use Premium Serve?", answer: "You must be at least 18 years old to create a Premium Serve account and to book services, and must be able to enter into a binding contract by law of India." },
  { question: "Can the price change once I have booked?", answer: "The confirmed price for your booking is the agreed price for the listed work.If the professional needs to do additional work or provide more materials, he or she should explain the additional cost and get your approval before proceeding." },
  { question: "Can I pay the professional directly?", answer: "You should make payments through Premium Serve using the payment methods available for your booking. Payments made directly to a professional outside the platform are not covered by Premium Serve's platform-based booking support, refunds or re-service arrangements." },
  { question: "What is the policy on cancelations and refunds?", answer: "These terms include the Premium Serve Cancelation and Refund policy. It describes free cancelation periods, cancelation fees, refund procedures and conditions for rescheduling. It is available for reading on our Cancelation and Refund Policy page." },
  { question: "How can I report a problem to Premium Serve?", answer: "If you have a problem, you can report it via Help in the Premium Serve app or by emailing support@Premium Serve.com. If your complaint remains unresolved, you may escalate it by writing to the same address." },
  { question: "Can Premium Serve suspend my account?", answer: "Yes. Premium Serve may restrict, suspend or close an account if it is used for fraud, abuse, misuse of the platform or violations of these terms, or where required by law.\nYou can also request account closure by contacting Premium Serve support." },
  { question: "Who owns the data my business adds to Premium Serve's software?", answer: "Your business retains its rights to the customer records, job history, invoices and other business information it submits. Premium Serve uses that information to provide and maintain its services in accordance with the Privacy Policy." },
  { question: "Which law applies to Premium Serve's terms?", answer: "These terms are governed by the laws of India. Disputes are subject to the competent courts in India, while consumer rights and remedies under applicable law remain unaffected." },
  { question: "How will I know if the terms change?", answer: "The “Last updated” date at the top of this page identifies the latest version. For significant changes, Premium Serve will make reasonable efforts to notify users through email, the app or the website before the changes take effect." },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://hovisu.com/#organization",
      name: "Hovisu",
      url: "https://hovisu.com/",
      logo: {
        "@type": "ImageObject",
        url: "https://hovisu.com/logo.png",
      },
      description:
        "Hovisu connects customers with home service professionals for AC repair, plumbing, electrical work, deep cleaning, painting and pest control. It also helps service businesses manage bookings, technicians and payments.",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "support@hovisu.com",
        url: "https://hovisu.com/contact-us",
        areaServed: "IN",
        availableLanguage: ["English"],
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://hovisu.com/#website",
      url: "https://hovisu.com/",
      name: "Hovisu",
      publisher: {
        "@id": "https://hovisu.com/#organization",
      },
      inLanguage: "en-IN",
    },
    {
      "@type": "WebPage",
      "@id": "https://hovisu.com/terms-and-conditions#webpage",
      url: "https://hovisu.com/terms-and-conditions",
      name: "Terms and Conditions | Hovisu",
      description:
        "These Terms and Conditions govern your use of the Hovisu website, mobile application and related services.",
      isPartOf: {
        "@id": "https://hovisu.com/#website",
      },
      about: {
        "@id": "https://hovisu.com/#organization",
      },
      mainEntity: {
        "@id": "https://hovisu.com/terms-and-conditions#faq",
      },
      breadcrumb: {
        "@id": "https://hovisu.com/terms-and-conditions#breadcrumb",
      },
      dateModified: "2026-12-12",
      inLanguage: "en-IN",
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://hovisu.com/terms-and-conditions#breadcrumb",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://hovisu.com/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Terms and Conditions",
          item: "https://hovisu.com/terms-and-conditions",
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": "https://hovisu.com/terms-and-conditions#faq",
      isPartOf: {
        "@id": "https://hovisu.com/terms-and-conditions#webpage",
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

function TermsAndConditionsPage() {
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
              <ShieldCheck className="h-4 w-4" /> Legal terms
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Terms and{" "}
              <span className="text-[#e87916]">Conditions</span>
            </h1>
            <p className="mt-6 text-base leading-8 text-slate-600 sm:text-lg">
              These Terms and Conditions govern your use of the Hovisu website, mobile application and related services. They explain your rights and responsibilities when booking home services, joining Hovisu as a service partner, or using Hovisu's field service management tools.
            </p>
            <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
              Hovisu is a home-services and field-service-management platform operating in India. In these terms, “Hovisu”, “we”, “us” and “our” refer to the Hovisu platform and its operator.
            </p>
            <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
              These terms apply when you book home services through the Hovisu website or app, register as a service partner, or use Hovisu's field service management tools. By creating an account or making a booking, you agree to these terms, our Privacy Policy and our Cancellation and Refund Policy.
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
                    Common questions about Hovisu's terms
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