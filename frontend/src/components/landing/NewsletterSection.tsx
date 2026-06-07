import React from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';

export const NewsletterSection: React.FC = () => {
  const { ref, isIntersecting } = useIntersectionObserver();

  return (
    <section className="py-24 relative" ref={ref}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isIntersecting ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="relative glass-card rounded-3xl p-10 md:p-16 text-center overflow-hidden"
        >
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 pointer-events-none" />
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/20 rounded-full blur-[100px]" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-accent/15 rounded-full blur-[100px]" />

          <div className="relative z-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Stay Ahead of the <span className="gradient-text">Market</span>
            </h2>
            <p className="text-muted mb-8 max-w-lg mx-auto">
              Get weekly market insights, new feature updates, and exclusive trading tips delivered to your inbox.
            </p>

            <form
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
              onSubmit={(e) => e.preventDefault()}
            >
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-5 py-3 rounded-xl bg-surface border border-border text-sm placeholder:text-muted focus:outline-none focus:border-primary/50 transition-colors"
                aria-label="Email address"
                required
              />
              <Button type="submit" icon={<Send className="w-4 h-4" />}>
                Subscribe
              </Button>
            </form>

            <p className="text-xs text-muted mt-4">
              No spam, ever. Unsubscribe anytime.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
