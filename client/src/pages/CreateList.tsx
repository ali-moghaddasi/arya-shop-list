import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowRight, Lock, ShoppingCart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";

export default function CreateList() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const { data: lists = [] } = useQuery<any[]>({
    queryKey: ["/api/lists"],
    queryFn: () => api.get("/api/lists"),
  });

  const create = useMutation({
    mutationFn: (name: string) => api.post("/api/lists", { name }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/lists"] });
      navigate("/");
    },
    onError: (err: any) => setError(err.message),
  });

  if (!user) return null;
  const atLimit = !user.isPremium && lists.length >= 2;

  if (atLimit) {
    return (
      <div className="min-h-screen p-4 flex flex-col items-center justify-center text-center gap-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 rounded-3xl bg-amber-500/20 flex items-center justify-center"
        >
          <Lock className="w-12 h-12 text-amber-400" />
        </motion.div>
        <div>
          <h2 className="text-white text-2xl font-bold mb-2">به سقف رسیدید</h2>
          <p className="text-white/50">نسخه رایگان فقط ۲ لیست دارد</p>
        </div>
        <button
          onClick={() => navigate("/premium")}
          className="w-full max-w-xs bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-900 rounded-2xl py-4 font-bold text-lg shadow-xl shadow-amber-500/30"
        >
          ⭐ دریافت اشتراک ویژه
        </button>
        <button onClick={() => navigate("/")} className="text-white/40 text-sm">بازگشت</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <div className="flex items-center gap-3 pt-10 pb-6">
        <button onClick={() => navigate("/")} className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
          <ArrowRight className="w-5 h-5" />
        </button>
        <h1 className="text-white font-bold text-xl">لیست جدید</h1>
      </div>

      {!user.isPremium && (
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/60 text-sm">لیست‌های خرید</span>
            <span className="text-blue-300 text-sm font-bold">{lists.length} از ۲</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(lists.length / 2) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center">
            <ShoppingCart className="w-6 h-6 text-blue-300" />
          </div>
          <div>
            <h2 className="text-white font-bold">ساخت لیست خرید</h2>
            <p className="text-white/40 text-sm">یک نام برای لیست خود انتخاب کنید</p>
          </div>
        </div>

        <div className="mb-5">
          <label className="text-sm text-white/60 block mb-2">نام لیست</label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && name) create.mutate(name); }}
            className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400/60 focus:bg-white/15"
            placeholder="مثلاً: خرید هفتگی، خرید عید"
          />
        </div>

        {error && <p className="text-red-400 text-sm mb-4 bg-red-500/10 rounded-xl px-3 py-2">{error}</p>}

        <div className="flex gap-3">
          <button onClick={() => navigate("/")} className="flex-1 bg-white/10 text-white rounded-xl py-3">انصراف</button>
          <button
            onClick={() => { if (name) create.mutate(name); }}
            disabled={!name || create.isPending}
            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl py-3 font-medium disabled:opacity-50"
          >
            {create.isPending ? "در حال ساخت..." : "ساخت لیست"}
          </button>
        </div>
      </div>
    </div>
  );
}
