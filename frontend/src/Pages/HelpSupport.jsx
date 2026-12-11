
import React, { useState } from "react";
import { ChevronDown, Headphones } from "lucide-react";

const HelpSupport = () => {
  const [activeFaq, setActiveFaq] = useState(null);

  const faqs = [
    {
      question: "How can I book a service?",
      answer:
        "Select your preferred service, choose a date and time, enter your address and verify your booking through OTP. Once verified, your booking will be confirmed."
    },
    {
      question: "How can I cancel my booking?",
      answer:
        "Visit the My Bookings section, select the booking you want to cancel and follow the available cancellation instructions."
    },
    {
      question: "How can I check my booking status?",
      answer:
        "You can check your current booking status by visiting the My Bookings section in your UrbanCare account."
    },
    {
      question: "Can I change my booking date or time?",
      answer:
        "You can visit your booking details and use the available options to update your scheduled date or time."
    },
    {
      question: "How can I update my profile?",
      answer:
        "Open your Profile page, select Edit Profile and update your personal information."
    },
    {
      question: "How can I contact customer support?",
      answer:
        "You can contact UrbanCare customer support through the available support channels for assistance with your queries."
    }
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F3] pb-20 pt-24">

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-5">
        <div className="relative overflow-hidden rounded-[30px] bg-[#1F302A] px-6 py-16 text-center text-white sm:py-24">

          <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />

          <div className="absolute -right-10 -top-20 h-60 w-60 rounded-full border border-white/10" />

          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#8FAF9B]/10 blur-3xl" />

          <div className="relative z-10">

            <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs tracking-[2px] text-[#C4D5CA]">
              <Headphones size={15} />
              URBANCARE SUPPORT
            </div>

            <h1 className="mt-8 text-4xl font-semibold tracking-tight sm:text-6xl">
              We're here to{" "}
              <span className="font-serif italic text-[#B8D0BF]">
                help.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
              Everything you need to know about your UrbanCare experience,
              all in one place.
            </p>

            <div className="mx-auto mt-9 h-px w-20 bg-[#A8C4B0]" />

            <p className="mt-5 text-xs tracking-[2px] text-[#C4D5CA]">
              SIMPLE ANSWERS · BETTER EXPERIENCE
            </p>

          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mx-auto max-w-4xl px-5 pt-20">

        <div className="mb-10 text-center">

          <p className="text-xs font-semibold tracking-[3px] text-[#718B78]">
            FREQUENTLY ASKED QUESTIONS
          </p>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#24342D] sm:text-4xl">
            How can we assist you?
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            Find quick answers to your most common questions.
          </p>

        </div>

        {/* FAQ Accordion */}
        <div className="space-y-3">

          {faqs.map((faq, index) => (

            <div
              key={index}
              className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                activeFaq === index
                  ? "border-[#9EB5A3] bg-white shadow-md"
                  : "border-[#E9E9E3] bg-white hover:border-[#C3D0C5]"
              }`}
            >

              <button
                type="button"
                onClick={() =>
                  setActiveFaq(activeFaq === index ? null : index)
                }
                className="flex w-full items-center justify-between gap-5 px-6 py-6 text-left sm:px-8"
              >

                <div className="flex items-center gap-5">

                  <span className="font-serif text-sm text-[#9BA99C]">
                    0{index + 1}
                  </span>

                  <span className="text-sm font-semibold text-[#26362F] sm:text-base">
                    {faq.question}
                  </span>

                </div>

                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                    activeFaq === index
                      ? "rotate-180 bg-[#263B31] text-white"
                      : "bg-[#F2F4EF] text-[#455B4D]"
                  }`}
                >
                  <ChevronDown size={18} />
                </div>

              </button>

              {activeFaq === index && (

                <div className="px-6 pb-6 sm:px-8">

                  <div className="ml-9 border-l-2 border-[#B7CABB] pl-5">

                    <p className="text-sm leading-7 text-gray-500">
                      {faq.answer}
                    </p>

                  </div>

                </div>

              )}

            </div>

          ))}

        </div>
      </section>

    </div>
  );
};

export default HelpSupport;
