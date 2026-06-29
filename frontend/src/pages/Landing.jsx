import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, FileCheck, BarChart3, ArrowRight } from 'lucide-react';

const features = [
  { Icon: Zap, title: 'Instant AI Review', desc: 'Upload your blueprint and receive an AI-generated compliance review in minutes.' },
  { Icon: ShieldCheck, title: 'UAE Fire Code', desc: 'All 10 top-priority UAE Fire & Life Safety Code rules are checked automatically.' },
  { Icon: FileCheck, title: 'Official Certificates', desc: 'Approved plans receive a downloadable certificate. Rejections include a detailed correction list.' },
  { Icon: BarChart3, title: 'Real-Time Tracking', desc: 'Track your submission status live and get notified when a DCD officer verifies your result.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <ShieldCheck size={28} className="text-green-700" />
          <span className="font-bold text-xl text-gray-900">CivGuard AI</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm text-gray-600 hover:text-gray-900">Log in</Link>
          <Link to="/register" className="px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-xs font-medium mb-6 border border-green-200">
          <ShieldCheck size={14} />
          Dubai Civil Defence — Official AI Review Platform
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight mb-6">
          AI-Powered Building Plan<br className="hidden sm:block" /> Compliance Review
        </h1>
        <p className="text-lg text-gray-500 mb-10 max-w-2xl mx-auto">
          Submit your building blueprints online and receive an instant AI-driven compliance check
          against the UAE Fire and Life Safety Code of Practice.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/register"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-700 text-white rounded-xl font-medium hover:bg-green-800">
            Submit a Plan <ArrowRight size={16} />
          </Link>
          <Link to="/login"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50">
            DCD Officer Login
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">How it works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Register & Submit', desc: 'Create an account, fill in your building details, and upload your blueprint PDF.' },
              { step: '02', title: 'AI Reviews Your Plan', desc: 'Our AI reads the blueprint and checks it against 10 UAE Fire Code requirements instantly.' },
              { step: '03', title: 'Get Your Result', desc: 'Download an approval certificate or a detailed correction report. A DCD officer verifies the result.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-12 h-12 rounded-full bg-green-700 text-white font-bold text-lg flex items-center justify-center mx-auto mb-4">{step}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Why CivGuard AI</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map(({ Icon, title, desc }) => (
              <div key={title} className="flex gap-4 p-6 border border-gray-100 rounded-xl hover:shadow-sm transition">
                <Icon size={24} className="text-green-700 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                  <p className="text-sm text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <ShieldCheck size={18} className="text-green-700" />
          <span className="font-semibold text-gray-900">CivGuard AI</span>
        </div>
        <p className="text-xs text-gray-400">© 2026 GP Technologies · Built for Dubai Civil Defence</p>
      </footer>
    </div>
  );
}
