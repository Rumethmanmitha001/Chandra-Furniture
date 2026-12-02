import React, { useState } from 'react';
import { Mail, CheckCircle, ArrowRight } from 'lucide-react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="relative rounded-3xl bg-wood-900 text-white overflow-hidden p-8 sm:p-14 border border-wood-800 shadow-2xl">
        {/* Background glow and subtle wood texture */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-80 h-80 rounded-full bg-terracotta-500/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-80 h-80 rounded-full bg-wood-600/30 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl mx-auto text-center space-y-4">
          <span className="text-xs uppercase tracking-[0.28em] text-brass-400 font-semibold">
            Private Showroom Invitations
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Receive First Access to Seasonal Editions & Private Sales
          </h2>
          <p className="text-sm text-cream-200/80 font-light leading-relaxed max-w-xl mx-auto">
            Subscribers receive advance invitations to private showroom viewings, bespoke wood arrival notices, and seasonal discount privileges.
          </p>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600/90 text-white font-medium text-sm shadow-md mt-6 animate-pulse">
              <CheckCircle className="w-5 h-5" />
              <span>Thank you! Your private invitation has been reserved.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <div className="relative flex-1">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-cream-400" />
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-cream-300/50 text-sm focus:outline-none focus:ring-2 focus:ring-wood-400 backdrop-blur-md"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3.5 rounded-xl bg-wood-500 hover:bg-wood-400 text-charcoal-950 font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-md flex items-center justify-center gap-2"
              >
                <span>Join Guild</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <p className="text-[11px] text-cream-300/50 mt-4">
            We value your sanctuary. No spam, ever. Unsubscribe at any time with one click.
          </p>
        </div>
      </div>
    </section>
  );
}
