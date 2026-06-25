import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Star, Users, Image, ShieldCheck, Zap, Palette, ArrowRight } from "lucide-react";

function InfinityIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 12c-2-2.5-4-4-6-4a4 4 0 0 0 0 8c2 0 4-1.5 6-4z"/>
      <path d="M12 12c2 2.5 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.5-6 4z"/>
    </svg>
  );
}

const features = [
  { icon: InfinityIcon, text: "لیست‌های خرید نامحدود", desc: "هر تعداد لیست که نیاز دارید" },
  { icon: Users, text: "اعضای خانواده نامحدود", desc: "همه اعضای خانواده را اضافه کنید" },
  { icon: Star, text: "دسترسی به همه آواتارها", desc: "۱۸+ آواتار اختصاصی" },
  { icon: Image, text: "آپلود تصویر از گالری", desc: "تصویر شخصی خود را انتخاب کنید" },
  { icon: ShieldCheck, text: "بدون تبلیغات", desc: "تجربه بدون وقفه" },
  { icon: Zap, text: "پشتیبانی اولویت‌دار", desc: "پاسخ سریع‌تر به مشکلات" },
  { icon: Palette, text: "تم‌های اختصاصی", desc: "شخصی‌سازی ظاهر برنامه" },
];

export default function Premium() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen p-4 pb-10 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center gap-3 pt-10 pb-2">
        <button onClick={() => window.history.back()} className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-8"
      >
        <motion.div
          animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          className="text-6xl mb-4"
        >
          ⭐
        </motion.div>
        <h1 className="text-white text-3xl font-bold mb-2">اشتراک ویژه</h1>
        <p className="text-white/50">همه امکانات بدون محدودیت</p>

        {/* Price */}
        <div className="mt-6 inline-block bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-400/30 rounded-3xl px-8 py-4">
          <div className="flex items-baseline gap-1 justify-center">
            <span className="text-amber-300 text-4xl font-bold">۴۹٬۰۰۰</span>
            <span className="text-amber-300/60 text-lg">تومان</span>
          </div>
          <p className="text-amber-300/50 text-sm mt-1">یک‌بار پرداخت — دسترسی دائمی</p>
        </div>
      </motion.div>

      {/* Features */}
      <div className="space-y-3 mb-8">
        {features.map((f, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
              <f.icon className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-white font-medium">{f.text}</p>
              <p className="text-white/40 text-sm">{f.desc}</p>
            </div>
            <div className="mr-auto w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
              <div className="w-2 h-2 rounded-full bg-green-400" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* CTA */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-900 rounded-2xl py-5 font-bold text-xl shadow-xl shadow-amber-500/30 flex items-center justify-center gap-2"
      >
        <Star className="w-6 h-6" />
        دریافت اشتراک ویژه
      </motion.button>
      <p className="text-center text-white/30 text-xs mt-4">پس از خرید، امکانات فعال می‌شوند</p>
    </div>
  );
}
