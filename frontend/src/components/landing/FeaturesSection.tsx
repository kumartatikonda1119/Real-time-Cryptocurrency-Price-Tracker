import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Bell, Wallet, Zap, LineChart, Smartphone } from 'lucide-react';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';

const features = [
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'Real-Time Data',
    description: 'WebSocket-powered live price streaming with sub-second latency from major exchanges.',
    gradient: 'from-primary to-secondary',
  },
  {
    icon: <LineChart className="w-6 h-6" />,
    title: 'Advanced Charts',
    description: 'Interactive Chart.js charts with multiple timeframes, zoom, and gradient overlays.',
    gradient: 'from-secondary to-accent',
  },
  {
    icon: <Wallet className="w-6 h-6" />,
    title: 'Portfolio Tracker',
    description: 'Track your holdings, monitor P&L, and visualize your asset allocation in real-time.',
    gradient: 'from-accent to-success',
  },
  {
    icon: <Bell className="w-6 h-6" />,
    title: 'Price Alerts',
    description: 'Set custom price alerts and get instantly notified when your target is hit.',
    gradient: 'from-warning to-danger',
  },
  {
    icon: <BarChart3 className="w-6 h-6" />,
    title: 'Market Analytics',
    description: 'Deep market insights with heatmaps, sentiment analysis, and top movers tracking.',
    gradient: 'from-primary to-accent',
  },
  {
    icon: <Smartphone className="w-6 h-6" />,
    title: 'Mobile Ready',
    description: 'Fully responsive design optimized for every screen size, from mobile to ultrawide.',
    gradient: 'from-danger to-primary',
  },
];

export const FeaturesSection: React.FC = () => {
  const { ref, isIntersecting } = useIntersectionObserver({ threshold: 0.1 });

  return (
    <section className="py-24 relative" id="features" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isIntersecting ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">Features</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-3 mb-4">
            Everything You Need to{' '}
            <span className="gradient-text">Trade Smarter</span>
          </h2>
          <p className="text-muted max-w-2xl mx-auto text-lg">
            Professional-grade tools built for both beginners and seasoned traders.
          </p>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              animate={isIntersecting ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="glass-card rounded-2xl p-7 group cursor-pointer"
            >
              {/* Icon */}
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 text-white transform group-hover:scale-110 transition-transform`}>
                {feature.icon}
              </div>

              <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors">
                {feature.title}
              </h3>
              <p className="text-muted text-sm leading-relaxed">
                {feature.description}
              </p>

              {/* Hover glow */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
