import { Link } from "@tanstack/react-router";
import { FooterServices } from "@/components/user/footer-services";

export default function Footer() {

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:py-16 lg:px-8">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          <div className="space-y-8 xl:col-span-1">
            <Link to="/" className="text-2xl font-extrabold text-white tracking-tight">
              Premium<span className="text-[#ff8c00]">Serve</span>
            </Link>
            <p className="text-gray-400 text-base">
              Your one-stop solution for premium home services.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-8 xl:mt-0 xl:col-span-2">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              {/* <div>
                <h3 className="text-sm font-semibold text-gray-300 tracking-wider uppercase">
                  Services
                </h3>
                <ul className="mt-4 space-y-4">
                  <li>
                    <Link
                      to="/service"
                      search={{city: 'ac-repair'}}
                      className="text-base text-gray-400 hover:text-white"
                    >
                      AC Repair
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/service"
                      search={{city: 'default'}}
                      className="text-base text-gray-400 hover:text-white"
                    >
                      Water Purifier
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/service"
                      search={{city: 'default'}}
                      className="text-base text-gray-400 hover:text-white"
                    >
                      Bathroom Accessories
                    </Link>
                  </li>
                </ul>
              </div> */}
              <FooterServices />
              <div className="mt-12 md:mt-0">
                <h3 className="text-sm font-semibold text-gray-300 tracking-wider uppercase">
                  Support
                </h3>
                <ul className="mt-4 space-y-4">
                  <li>
                    <Link
                      to="/about-us"
                      hash="faq"
                      className="text-base text-gray-400 hover:text-white"
                    >
                      FAQ
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/contact-us"
                      className="text-base text-gray-400 hover:text-white"
                    >
                      Contact Us
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold text-gray-300 tracking-wider uppercase">
                  Company
                </h3>
                <ul className="mt-4 space-y-4">
                  <li>
                    <Link
                      to="/about-us"
                      className="text-base text-gray-400 hover:text-white"
                    >
                      About Us
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="mt-12 md:mt-0">
                <h3 className="text-sm font-semibold text-gray-300 tracking-wider uppercase">
                  Legal
                </h3>
                <ul className="mt-4 space-y-4">
                  <li>
                    <Link
                      to="/"
                      className="text-base text-gray-400 hover:text-white"
                    >
                      Privacy
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/"
                      className="text-base text-gray-400 hover:text-white"
                    >
                      Terms
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-700 pt-8">
          <p className="text-base text-gray-400 xl:text-center">
            &copy; {new Date().getFullYear()} PremiumServe. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
