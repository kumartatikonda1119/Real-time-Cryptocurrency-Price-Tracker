import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';

const faqs = [
  {
    q: 'What data sources does CryptoVerse use?',
    a: 'We use real-time WebSocket feeds from Binance for live price streaming and CoinGecko API for historical data, market statistics, and coin metadata. This ensures accurate and up-to-date information.',
  },
  {
    q: 'Is CryptoVerse free to use?',
    a: 'Yes! Our free tier gives you access to real-time prices, basic charts, a watchlist of up to 5 coins, and the market overview. Upgrade to Pro for advanced features like unlimited alerts and portfolio tracking.',
  },
  {
    q: 'How fast are the real-time updates?',
    a: 'Our WebSocket integration delivers price updates with sub-second latency. Prices are streamed directly from Binance and broadcast to your browser in under 250ms.',
  },
  {
    q: 'Can I track my portfolio?',
    a: 'Absolutely! With a Pro account, you can add your holdings, set average buy prices, and track your P&L in real-time as prices change. We also show allocation breakdowns.',
  },
  {
    q: 'What chart timeframes are available?',
    a: 'We support 1 hour, 24 hours, 7 days, 30 days, 90 days, and 1 year timeframes. Charts feature gradient area fills, crosshair cursors, and smooth animations.',
  },
  {
    q: 'How do price alerts work?',
    a: 'Set a target price and direction (above or below) for any cryptocurrency. When the price crosses your target, you\'ll receive an in-app notification instantly.',
  },
  {
    q: 'Is my data secure?',
    a: 'Yes. We use JWT authentication with bcrypt password hashing, HTTPS encryption, rate limiting, and follow OWASP security best practices. We never store your exchange API keys.',
  },
  {
    q: 'Can I use CryptoVerse on mobile?',
    a: 'CryptoVerse is fully responsive and works beautifully on all screen sizes — from phones to ultrawide monitors. No app download needed.',
  },
];

export const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { ref, isIntersecting } = useIntersectionObserver();

  return (
    <section className="py-24 relative" id="faq" ref={ref}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isIntersecting ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">FAQ</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-3 mb-4">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={isIntersecting ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="glass-card rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-white/[0.02] transition-colors"
                aria-expanded={openIndex === i}
              >
                <span className="font-semibold text-sm pr-4">{faq.q}</span>
                <motion.div
                  animate={{ rotate: openIndex === i ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="w-5 h-5 text-muted flex-shrink-0" />
                </motion.div>
              </button>
              <AnimatePresence>
                {openIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-sm text-muted leading-relaxed">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
