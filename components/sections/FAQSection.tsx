"use client";

import { Accordion, AccordionItem } from "@heroui/accordion";
import { BRAND_COLORS } from "@/constants/brand";
import { ScrollAnimation } from "@/components/ui/ScrollAnimation";

const faqItems = [
  {
    id: "what-is-dinklife",
    question: "What is DINKLife?",
    answer:
      "DINKLife is an AI-guided community for DINK couples to plan travel, build wellness rhythms, and make FIRE-aligned choices together.",
  },
  {
    id: "how-does-ai-help",
    question: "How does the AI help?",
    answer:
      "It personalizes recommendations, surfaces trips and rituals that fit your pace, and matches you with couples who share your goals.",
  },
  {
    id: "what-do-i-get",
    question: "What do I get by joining the waitlist?",
    answer:
      "Early access as a founding member, behind-the-scenes updates, and founder-only pricing when we launch.",
  },
  {
    id: "is-it-free",
    question: "Is joining the waitlist free?",
    answer:
      "Yes. It is free to join, and there is no obligation to buy anything.",
  },
  {
    id: "who-is-this-for",
    question: "Who is DINKLife for?",
    answer:
      "DINK couples who want a modern, intentional lifestyle with better travel, wellness, and long-term financial clarity.",
  },
  {
    id: "when-will-launch",
    question: "When will DINKLife launch?",
    answer:
      "We are building with our founding community now. Join the waitlist to be first in line and get launch updates.",
  },
];

export default function FAQSection() {
  return (
    <section className="w-full bg-white py-16 md:py-20 px-6 md:px-12 lg:px-20">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <ScrollAnimation delay={0} direction="fadeUp" duration={0.8}>
          <div className="text-center mb-10 md:mb-12">
            <p className="text-xs md:text-sm uppercase tracking-[0.35em] text-[#002860]/60">
              FAQ
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4" style={{ color: BRAND_COLORS.primary.dark }}>
              Frequently Asked Questions
            </h2>
            <p
              className="text-lg md:text-xl max-w-2xl mx-auto"
              style={{ color: BRAND_COLORS.primary.dark }}
            >
              Quick answers on DINKLife, AI planning, and the waitlist.
            </p>
          </div>
        </ScrollAnimation>

        {/* FAQ Accordion */}
        <ScrollAnimation delay={200} direction="fadeUp" duration={0.8}>
          <div className="space-y-3">
            <Accordion
              className="gap-3"
            >
              {faqItems.map((item) => (
                <AccordionItem
                  key={item.id}
                  aria-label={item.question}
                  title={item.question}
                  classNames={{
                    base: "border border-[#E1ECFF] rounded-xl bg-white",
                    trigger:
                      "px-5 py-4 rounded-xl hover:bg-[#F7FAFF] data-[open=true]:bg-[#F7FAFF] transition-colors duration-300",
                    title: "text-[#002860] font-semibold text-sm md:text-base",
                    indicator:
                      "text-[#015EC2] data-[open=true]:text-[#002860] data-[open=true]:rotate-180 transition-transform duration-300",
                    content:
                      "px-5 pb-4 pt-1 border-t border-[#E1ECFF] text-[#002860]",
                  }}
                >
                  <div className="text-sm md:text-base leading-relaxed text-[#002860]/80">
                    {item.answer}
                  </div>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </ScrollAnimation>
      </div>
    </section>
  );
}
