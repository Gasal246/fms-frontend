import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../../services/axiosInstance';
import { Building2, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';

function CompanyLogin() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.email || !form.password) {
            setError('Email and password are required.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            // Company login uses the same /auth/login endpoint with company role_slug
            const res = await axiosInstance.post('/auth/login', {
                email: form.email,
                password: form.password,
                role_slug: 'company',
            });
            const data = res.data?.data ?? res.data;
            // Store token and company user info in localStorage for company portal
            if (data?.token || data?.accessToken) {
                localStorage.setItem('company_token', data.token || data.accessToken);
                localStorage.setItem('company_user', JSON.stringify(data.user || data.company || {}));
            }
            navigate('/company/dashboard');
        } catch (err) {
            setError(err?.response?.data?.message || 'Invalid credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 flex items-center justify-center p-4">
            {/* Glowing background orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl" />
            </div>

            <div className="relative w-full max-w-md">
                {/* Card */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                    {/* Logo */}
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30 mb-4">
                            <Building2 size={28} className="text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-white">Company Portal</h1>
                        <p className="text-sm text-white/50 mt-1">Sign in to your company account</p>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="flex items-start gap-2 p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
                            <AlertCircle size={15} className="shrink-0 mt-0.5" />
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-white/40 uppercase tracking-wide mb-1.5">
                                Email Address
                            </label>
                            <input
                                id="company-login-email"
                                type="email"
                                value={form.email}
                                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                placeholder="you@company.com"
                                autoFocus
                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-400/50 transition"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-white/40 uppercase tracking-wide mb-1.5">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="company-login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={form.password}
                                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 pr-11 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-400/50 transition"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(v => !v)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition"
                                >
                                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                        </div>

                        <button
                            id="company-login-submit"
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-400 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-violet-500/30 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                        >
                            {loading ? <><Loader2 size={15} className="animate-spin" /> Signing in…</> : 'Sign In'}
                        </button>
                    </form>

                    {/* Footer link back */}
                    <p className="mt-6 text-center text-xs text-white/30">
                        Are you an admin?{' '}
                        <a href="/login" className="text-violet-400 hover:text-violet-300 underline underline-offset-2">
                            Go to Admin Portal
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default CompanyLogin;
