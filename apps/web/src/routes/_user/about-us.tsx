import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, Clock, ShieldCheck, Users, Wrench } from "lucide-react";

export const Route = createFileRoute("/_user/about-us")({
  component: AboutUsPage,
});

const aboutFaqs = [
  {
    question: "What is PremiumServe?",
    answer: "PremiumServe is a leading platform connecting homeowners with trusted, verified professionals for various home maintenance and repair services."
  },
  {
    question: "How do I book a service?",
    answer: "You can easily book a service through our website. Just select the service you need, choose a convenient time slot, and confirm your booking."
  },
  {
    question: "Are the service professionals verified?",
    answer: "Absolutely. All our professionals undergo a rigorous multi-step background check and skill verification process to ensure top-notch quality and safety."
  },
  {
    question: "What if I am not satisfied with the service?",
    answer: "Your satisfaction is our priority. If you're not completely satisfied with the work, please reach out to our support team, and we will make it right."
  },
  {
    question: "Do you offer emergency services?",
    answer: "Yes, we provide emergency booking slots for urgent needs like electrical breakdowns or plumbing leaks, subject to professional availability."
  },
  {
    question: "How are the prices determined?",
    answer: "Our pricing is transparent and standardized. You will see the estimated cost before confirming the booking, ensuring no hidden charges."
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit/debit cards, UPI, net banking, and digital wallets. You can also choose to pay after the service completion."
  }
];

function AboutUsPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans antialiased">
      {/* Hero Section */}
      <section className="relative bg-[#1f2937] text-white py-20 lg:py-28 overflow-hidden">
        {/* Background gradient overlay for depth */}
        <div className="absolute inset-0 bg-linear-to-r from-gray-900 to-gray-800 opacity-90"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
            Simplifying <span className="text-[#ff8c00]">Home Services</span> For You
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-8">
            PremiumServe is your trusted partner for all home maintenance and repair needs. We connect you with top-rated, verified professionals to ensure hassle-free and high-quality service.
          </p>
        </div>
      </section>

      {/* Our Mission & Stats */}
      <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          
          {/* Text Content */}
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1f2937] tracking-tight">
              Our Mission
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              We believe that finding reliable help for your home shouldn't be a chore. Our mission is to empower homeowners by providing a seamless, transparent, and secure platform to book home services. 
            </p>
            <p className="text-lg text-slate-600 leading-relaxed">
              From plumbing and electrical repairs to deep cleaning and appliance maintenance, we are committed to delivering excellence right to your doorstep.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-orange-50 p-6 rounded-2xl text-center space-y-3">
              <div className="w-12 h-12 bg-[#ff8c00] text-white rounded-full flex items-center justify-center mx-auto shadow-md">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl text-[#1f2937]">10k+</h3>
              <p className="text-sm font-medium text-slate-500">Happy Customers</p>
            </div>
            
            {/* Offset grid item for staggered look */}
            <div className="bg-slate-50 p-6 rounded-2xl text-center space-y-3 mt-8">
              <div className="w-12 h-12 bg-slate-800 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl text-[#1f2937]">500+</h3>
              <p className="text-sm font-medium text-slate-500">Verified Pros</p>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl text-center space-y-3">
              <div className="w-12 h-12 bg-slate-800 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl text-[#1f2937]">4.8/5</h3>
              <p className="text-sm font-medium text-slate-500">Average Rating</p>
            </div>

            {/* Offset grid item for staggered look */}
            <div className="bg-orange-50 p-6 rounded-2xl text-center space-y-3 mt-8">
              <div className="w-12 h-12 bg-[#ff8c00] text-white rounded-full flex items-center justify-center mx-auto shadow-md">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl text-[#1f2937]">50+</h3>
              <p className="text-sm font-medium text-slate-500">Services Offered</p>
            </div>
          </div>

        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 lg:py-24 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1f2937] tracking-tight mb-4">
              Why Choose PremiumServe?
            </h2>
            <p className="text-lg text-slate-600">
              We stand by our commitment to quality, transparency, and your ultimate satisfaction.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <ShieldCheck className="w-10 h-10 text-[#ff8c00] mb-5" />
              <h3 className="text-xl font-bold text-slate-900 mb-3">Verified Professionals</h3>
              <p className="text-slate-600 leading-relaxed">
                Every service provider undergoes a strict background check and skills verification process to ensure your safety and peace of mind.
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <Clock className="w-10 h-10 text-[#ff8c00] mb-5" />
              <h3 className="text-xl font-bold text-slate-900 mb-3">On-Time Service</h3>
              <p className="text-slate-600 leading-relaxed">
                We value your time. Our professionals arrive promptly and complete the work efficiently without compromising on quality.
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <Award className="w-10 h-10 text-[#ff8c00] mb-5" />
              <h3 className="text-xl font-bold text-slate-900 mb-3">Satisfaction Guaranteed</h3>
              <p className="text-slate-600 leading-relaxed">
                Our job isn't done until you are completely satisfied. We offer warranty schemes on our repairs and services.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-16 lg:py-24 bg-white border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1f2937] tracking-tight mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-slate-600">
              Find answers to the most common questions about our services.
            </p>
          </div>
          
          <div className="space-y-4">
            {aboutFaqs.map((faq, index) => (
              <details
                key={index}
                className="group bg-slate-50 p-6 rounded-2xl border border-slate-100 hover:border-slate-200 transition-colors [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-1.5 text-slate-900">
                  <h3 className="text-lg font-semibold">{faq.question}</h3>
                  <span className="relative h-5 w-5 shrink-0 text-[#ff8c00]">
                    <svg xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 h-5 w-5 opacity-100 group-open:opacity-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <svg xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 h-5 w-5 opacity-0 group-open:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                </summary>
                <p className="mt-4 leading-relaxed text-slate-600">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 text-center px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-[#1f2937] tracking-tight mb-6">
          Ready to experience the difference?
        </h2>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
          Book your first service today and let our experts handle the rest.
        </p>
        <Link 
          to="/" 
          className="inline-flex items-center justify-center px-8 py-4 bg-[#ff8c00] text-white font-bold rounded-xl shadow-md hover:bg-orange-600 transition-all hover:-translate-y-0.5 active:translate-y-0"
        >
          Explore Services
        </Link>
      </section>

    </div>
  );
}
