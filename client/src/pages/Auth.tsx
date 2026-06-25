import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useLogin, useRegister } from "@/hooks/useAuth";

export default function Auth() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ username: "", password: "", email: "", phone: "" });
  const [error, setError] = useState("");
  const [, navigate] = useLocation();
  const login = useLogin();
  const register = useRegister();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (tab === "login") {
        await login.mutateAsync({ username: form.username, password: form.password });
      } else {
        await register.mutateAsync({
          username: form.username,
          password: form.password,
          email: form.email || undefined,
          phone: form.phone || undefined,
        });
      }
      navigate("/");
    } catch (err: any) {
      setError(err.message);
    }
  };

  const isLoading = login.isPending || register.isPending;

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 overflow-hidden">
      {/* BG blobs */}
      {[
        { size: 280, x: "-10%", y: "-5%", c: "bg-blue-500/20", d: 0 },
        { size: 220, x: "70%", y: "50%", c: "bg-indigo-500/20", d: 1.5 },
        { size: 180, x: "20%", y: "75%", c: "bg-cyan-500/15", d: 0.8 },
        { size: 150, x: "80%", y: "10%", c: "bg-purple-500/15", d: 2 },
      ].map((b, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full blur-3xl ${b.c}`}
          style={{ width: b.size, height: b.size, left: b.x, top: b.y }}
          animate={{ scale: [1, 1.3, 1], x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 6, repeat: Infinity, delay: b.d }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm relative z-10"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8 gap-3">
          <div className="w-24 h-24">
            <img src="/arya-shop-list.jpg" alt="ARYA SHOP LIST" className="w-full h-full object-contain rounded-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-white">آریا شاپ لیست</h1>
          <p className="text-blue-300/70 text-sm">مدیریت خرید مشارکتی</p>
        </div>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
          {/* Tabs */}
          <div className="flex bg-white/5 rounded-2xl p-1 mb-6">
            {(["login", "register"] as const).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(""); }}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  tab === t
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                    : "text-white/60 hover:text-white/80"
                }`}
              >
                {t === "login" ? "ورود" : "ثبت‌نام"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-white/60 block mb-1.5">نام کاربری</label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400/60 focus:bg-white/15 transition-all"
                placeholder="نام کاربری خود را وارد کنید"
                required
              />
            </div>

            <div>
              <label className="text-sm text-white/60 block mb-1.5">رمز عبور</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400/60 focus:bg-white/15 transition-all"
                placeholder="رمز عبور خود را وارد کنید"
                required
              />
            </div>

            {tab === "register" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-4"
              >
                <div>
                  <label className="text-sm text-white/60 block mb-1.5">ایمیل <span className="text-white/30">(اختیاری)</span></label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400/60 focus:bg-white/15 transition-all"
                    placeholder="example@email.com"
                  />
                </div>
                <div>
                  <label className="text-sm text-white/60 block mb-1.5">شماره موبایل <span className="text-white/30">(اختیاری)</span></label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400/60 focus:bg-white/15 transition-all"
                    placeholder="09xxxxxxxxx"
                    dir="ltr"
                  />
                </div>
              </motion.div>
            )}

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-400 text-sm text-center bg-red-500/10 rounded-xl py-2 px-3"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl py-3.5 font-medium mt-2 hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-600/30 disabled:opacity-50"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  در حال پردازش...
                </span>
              ) : tab === "login" ? "ورود به حساب" : "ساخت حساب"}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
