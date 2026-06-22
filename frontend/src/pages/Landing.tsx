import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="absolute inset-0 bg-gradient-to-b from-zen-green/5 via-transparent to-transparent pointer-events-none" />
      <header className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-zen-green flex items-center justify-center">
                <span className="text-zen-dark font-bold text-sm">$</span>
              </div>
              <span className="font-semibold text-lg tracking-tight">ZenLuck</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login" className="btn-ghost text-sm">Log in</Link>
              <Link to="/register" className="btn-primary text-sm !py-2">Get Started</Link>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 relative z-10">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-tight mb-6">
                Open cases.{' '}
                <span className="text-zen-green">Win premium</span>{' '}
                rewards.
              </h1>
              <p className="text-lg sm:text-xl text-zen-foreground-muted leading-relaxed max-w-xl mb-10">
                Deposit crypto, open beautifully designed cases, and collect rare digital items. 
                Fair, transparent, and elegantly simple.
              </p>
              <div className="flex items-center gap-4">
                <Link to="/register" className="btn-primary text-lg !py-4 !px-8">
                  Start Opening
                </Link>
                <Link to="/cases" className="btn-secondary text-lg !py-4 !px-8">
                  Browse Cases
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { title: 'Fair & Transparent', desc: 'Server-side weighted probability. Every roll is calculated before the animation begins.' },
                { title: 'Crypto Payments', desc: 'Deposit using Bitcoin, Ethereum, and 100+ cryptocurrencies via NOWPayments.' },
                { title: 'Premium Design', desc: 'Minimal, elegant interface. No flashy effects. Just smooth, modern experiences.' },
              ].map((feature) => (
                <div key={feature.title} className="card-hover p-8">
                  <h3 className="text-lg font-semibold mb-3">{feature.title}</h3>
                  <p className="text-zen-foreground-muted leading-relaxed text-sm">{feature.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-zen-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-zen-foreground-muted">
            &copy; {new Date().getFullYear()} ZenLuck. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
