import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Create Account" };

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-sm">A</div>
            <span className="text-lg font-bold text-ink-900">Afconomy</span>
          </Link>
          <p className="text-xs text-ink-500 mt-2">Join Africa&apos;s Financial Intelligence Platform</p>
        </div>

        <div className="card p-6">
          <h1 className="text-sm font-bold text-ink-900 mb-5">Create your account</h1>

          <form className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">First name</label>
                <input type="text" placeholder="Adeola" className="w-full px-3 py-2.5 text-xs rounded-lg bg-surface-50 border border-surface-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500" />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">Last name</label>
                <input type="text" placeholder="Mensah" className="w-full px-3 py-2.5 text-xs rounded-lg bg-surface-50 border border-surface-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">Email</label>
              <input type="email" placeholder="you@example.com" className="w-full px-3 py-2.5 text-xs rounded-lg bg-surface-50 border border-surface-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500" />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">Country</label>
              <select className="w-full px-3 py-2.5 text-xs rounded-lg bg-surface-50 border border-surface-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-ink-700">
                <option value="">Select your country</option>
                <option>🇳🇬 Nigeria</option>
                <option>🇿🇦 South Africa</option>
                <option>🇪🇬 Egypt</option>
                <option>🇰🇪 Kenya</option>
                <option>🇬🇭 Ghana</option>
                <option>🇹🇿 Tanzania</option>
                <option>🇪🇹 Ethiopia</option>
                <option>🇲🇦 Morocco</option>
                <option>🇷🇼 Rwanda</option>
                <option>🇨🇮 Côte d&apos;Ivoire</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-ink-600 uppercase tracking-wider mb-1.5">Password</label>
              <input type="password" placeholder="Min. 8 characters" className="w-full px-3 py-2.5 text-xs rounded-lg bg-surface-50 border border-surface-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500" />
            </div>
            <div>
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" className="rounded border-surface-300 text-brand-600 focus:ring-brand-500 w-3.5 h-3.5 mt-0.5" />
                <span className="text-[10px] text-ink-500 leading-relaxed">
                  I agree to the <Link href="/terms" className="text-brand-600 hover:underline">Terms of Service</Link> and <Link href="/privacy" className="text-brand-600 hover:underline">Privacy Policy</Link>
                </span>
              </label>
            </div>
            <button type="submit" className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-lg transition-colors">
              Create Account
            </button>
          </form>
        </div>

        <p className="text-center text-[10px] text-ink-500 mt-5">
          Already have an account? <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
