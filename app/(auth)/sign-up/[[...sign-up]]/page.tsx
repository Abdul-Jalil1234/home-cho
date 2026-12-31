"use client";


import { SignUp } from "@clerk/nextjs";
import { motion } from "motion/react";
import Link from "next/link";
import Logo from "@/components/common/Logo";
import { ArrowLeft, Gift, ShoppingBag, Truck, CreditCard } from "lucide-react";
import { contactConfig } from "@/config/contact";
import Container from "@/components/Container";
import { useSearchParams } from "next/navigation";

const SignUpPage = () => {
  const searchParams = useSearchParams();
  const requested = searchParams.get("redirectTo");
  // Only same-site paths, so the link cannot send people elsewhere.
  const redirectTo = requested && /^\/(?![/\\])/.test(requested) ? requested : null;

  const benefits = [
    { icon: ShoppingBag, title: "Order online", description: "Pick your dishes and collect them on campus" },
    { icon: Truck, title: "Live updates", description: "We tell you when your food is preparing and ready" },
    { icon: CreditCard, title: "Easy payment", description: "Pay in person or by bank transfer" },
    { icon: Gift, title: "Reward points", description: "Earn points every time you order" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-shop_orange/5 via-shop_light_bg to-shop_light_pink/60 relative overflow-hidden">
      <Container>
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(251,108,8,0.1)_0%,transparent_50%),radial-gradient(circle_at_80%_20%,rgba(59,156,60,0.08)_0%,transparent_50%),radial-gradient(circle_at_60%_80%,rgba(252,240,228,0.4)_0%,transparent_50%)]"></div>

        {/* Header */}
        <header className="relative z-10 px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="flex items-center gap-2 text-shop_dark_green hover:text-shop_light_green transition-colors duration-200 font-medium"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Home</span>
            </Link>
            <Logo />
          </div>
        </header>

        <div className="flex flex-col lg:flex-row min-h-[calc(100vh-120px)]">
          {/* Left Side - Benefits & Welcome */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-8 lg:py-12"
          >
            <div className="max-w-md mx-auto lg:max-w-lg lg:mx-0">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <h1 className="text-3xl sm:text-4xl font-bold text-shop_dark_green mb-4">
                  Join {contactConfig.company.name}
                </h1>
                <p className="text-lg text-dark-text mb-8 leading-relaxed">
                  Create an account to order ahead and follow your food.
                </p>
              </motion.div>

              {/* Benefits */}
              <div className="space-y-6">
                {benefits.map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                    className="flex items-start gap-4"
                  >
                    <div className="p-2 bg-shop_orange/10 rounded-lg flex-shrink-0">
                      <benefit.icon className="w-5 h-5 text-shop_orange" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-shop_dark_green mb-1">
                        {benefit.title}
                      </h3>
                      <p className="text-sm text-dark-text">
                        {benefit.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Support Contact */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 1.0 }}
                className="mt-6 text-center"
              >
                <p className="text-sm text-dark-text">
                  Questions? Contact us at{" "}
                  <a
                    href={`mailto:${contactConfig.company.email}`}
                    className="text-shop_light_green hover:text-shop_dark_green font-medium transition-colors duration-200"
                  >
                    {contactConfig.company.email}
                  </a>
                </p>
              </motion.div>
            </div>
          </motion.div>

          {/* Right Side - Sign Up Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 lg:py-12"
          >
            <div className="w-full max-w-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-gray-100/50 p-8"
              >
                {/* Clerk Sign Up Component */}
                <div className="clerk-sign-up">
                  <SignUp
                    signInUrl={`/sign-in${
                      redirectTo
                        ? `?redirectTo=${encodeURIComponent(redirectTo)}`
                        : ""
                    }`}
                    forceRedirectUrl={redirectTo || "/account"}
                    fallbackRedirectUrl={redirectTo || "/account"}
                  />
                </div>

                {/* Additional Links */}
                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-600">
                    Already have an account?{" "}
                    <Link
                      href={`/sign-in${
                        redirectTo
                          ? `?redirectTo=${encodeURIComponent(redirectTo)}`
                          : ""
                      }`}
                      className="text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200"
                    >
                      Sign in here
                    </Link>
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </Container>
    </div>
  );
};

export default SignUpPage;
