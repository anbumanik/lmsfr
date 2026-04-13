import React, { useState, createContext, useContext, memo, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle } from "lucide-react";

// 1. Context for Compound Component Pattern
const FAQContext = createContext();

const useFAQ = () => {
  const context = useContext(FAQContext);
  if (!context) throw new Error("FAQ components must be wrapped in <FAQ />");
  return context;
};

// 2. Head Component (Optimized with memo)
const FAQHeader = memo(({ title, subtitle, badgeText }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6 }}
  >
    {badgeText && (
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-wider mb-4">
        <HelpCircle className="w-4 h-4" /> {badgeText}
      </div>
    )}
    <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 dark:text-white leading-tight mb-6">
      {title}
    </h2>
    <p className="text-gray-600 dark:text-gray-400 text-lg">
      {subtitle}
    </p>
    <div className="mt-8">
      <a 
        href="tel:8825518883"
        className="inline-block px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-brand-500/10"
      >
        Contact Us
      </a>
    </div>
  </motion.div>
));

// 3. Item Component (Optimized with memo)
const FAQItem = memo(({ question, answer, index }) => {
  const { openIndex, setOpenIndex } = useFAQ();
  const isOpen = openIndex === index;

  const toggle = useCallback(() => {
    setOpenIndex(isOpen ? -1 : index);
  }, [isOpen, index, setOpenIndex]);

  return (
    <div className="border-b border-gray-200 dark:border-gray-800 last:border-0 overflow-hidden">
      <button
        onClick={toggle}
        className="w-full py-6 flex items-center justify-between text-left focus:outline-none group transition-all"
      >
        <span className={`text-lg font-semibold pr-8 transition-colors ${isOpen ? "text-brand-600 dark:text-brand-400" : "text-gray-900 dark:text-gray-200 group-hover:text-brand-500"}`}>
          {question}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isOpen ? "bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400" : "bg-gray-100 dark:bg-gray-800 text-gray-500 group-hover:bg-gray-200 dark:group-hover:bg-gray-700"}`}
        >
          <ChevronDown className="w-5 h-5" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
          >
            <div className="pb-8 text-gray-600 dark:text-gray-400 leading-relaxed max-w-3xl">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

// 4. Root Component
export default function FAQ({ children }) {
  const [openIndex, setOpenIndex] = useState(0);

  const value = useMemo(() => ({ openIndex, setOpenIndex }), [openIndex]);

  return (
    <FAQContext.Provider value={value}>
      <section className="py-24 bg-white dark:bg-[#0a0a0a] transition-colors duration-300">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-16">
            {children}
          </div>
        </div>
      </section>
    </FAQContext.Provider>
  );
}

// 5. Grid/List Wrapper
const FAQList = ({ children }) => (
  <div className="md:w-2/3">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="bg-gray-50/50 dark:bg-gray-900/20 rounded-[2.5rem] p-8 md:p-12 border border-gray-100 dark:border-gray-800/50 backdrop-blur-sm shadow-sm"
    >
      {children}
    </motion.div>
  </div>
);

// Assign sub-components
FAQ.Header = FAQHeader;
FAQ.List = FAQList;
FAQ.Item = FAQItem;

// Pre-defined FAQ data (can be passed as props too)
export const FAQSection = memo(() => {
  const faqs = [
    { question: "What is this platform about?", answer: "This is a full-stack MERN (MongoDB, Express, React, Node.js) Learning Management System designed to help students master new skills with a modern, responsive interface." },
    { question: "Are the courses free or paid?", answer: "We offer both free and premium courses. Premium courses provide in-depth knowledge and certificates upon completion." },
    { question: "Can I access courses on mobile?", answer: "Yes! Our platform is fully responsive and optimized for mobile, tablet, and desktop viewing." },
    { question: "How do I get my certificate?", answer: "Once you complete 100% of a course, a 'Get Certificate' button will appear on the course dashboard." },
    { question: "Do you offer technical support?", answer: "Absolutely! You can reach out to our support team or use the integrated AI chatbot for quick assistance." },
  ];

  return (
    <FAQ>
      <div className="md:w-1/3">
        <FAQ.Header 
          badgeText="Support"
          title={<>Frequently Asked <span className="text-brand-500">Questions</span></>}
          subtitle="Can't find what you're looking for? Reach out to our 24/7 support team."
        />
      </div>
      <FAQ.List>
        {faqs.map((faq, idx) => (
          <FAQ.Item key={idx} index={idx} question={faq.question} answer={faq.answer} />
        ))}
      </FAQ.List>
    </FAQ>
  );
});
