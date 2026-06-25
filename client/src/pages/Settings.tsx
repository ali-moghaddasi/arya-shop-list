import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Users, UserPlus, Trash2, Lock, Star } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { getAvatarUrl } from "@/lib/utils";

interface FamilyMember {
  id: number;
  username: string;
  avatar?: string;
  publicId: string;
}

export default function Settings() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [publicId, setPublicId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { data: family = [] } = useQuery<FamilyMember[]>({
    queryKey: ["/api/family"],
    queryFn: () => api.get("/api/family"),
  });

  const addMember = useMutation({
    mutationFn: (pid: string) => api.post("/api/family", { publicId: pid }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/family"] });
      setPublicId("");
      setError("");
      setSuccess("عضو با موفقیت اضافه شد");
      setTimeout(() => setSuccess(""), 3000);
    },
    onError: (e: any) => { setError(e.message); setSuccess(""); },
  });

  const removeMember = useMutation({
    mutationFn: (id: number) => api.delete(`/api/family/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/family"] }),
  });

  if (!user) return null;
  const atLimit = !user.isPremium && family.length >= 1;

  return (
    <div className="min-h-screen p-4 pb-24">
      {/* Header */}
      <div className="flex items-center gap-3 pt-10 pb-6">
        <h1 className="text-white font-bold text-2xl">تنظیمات</h1>
      </div>

      {/* Family section */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 mb-4">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-400" />
            اعضای خانواده
          </h2>
          <span className={`text-xs px-3 py-1.5 rounded-full ${atLimit ? "bg-amber-500/20 text-amber-300 border border-amber-400/20" : "bg-white/5 text-white/40"}`}>
            {family.length}/{user.isPremium ? "∞" : "۱"} رایگان
          </span>
        </div>

        {/* Member list */}
        <div className="space-y-3 mb-5">
          {family.map((member) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between p-3 rounded-xl bg-white/5"
            >
              <div className="flex items-center gap-3">
                <img
                  src={member.avatar || getAvatarUrl(member.username)}
                  alt={member.username}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <p className="text-white font-medium">{member.username}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    <span className="text-green-400/80 text-xs">متصل</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => removeMember.mutate(member.id)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}

          {family.length === 0 && (
            <p className="text-white/30 text-sm text-center py-4">هنوز عضوی اضافه نکرده‌اید</p>
          )}
        </div>

        {/* Add form or lock */}
        {atLimit ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-gradient-to-r from-amber-600/10 to-yellow-600/10 border border-amber-400/20 rounded-2xl p-4 flex items-center gap-3 cursor-pointer"
            onClick={() => navigate("/premium")}
          >
            <Lock className="w-6 h-6 text-amber-400 shrink-0" />
            <div>
              <p className="text-amber-300 font-medium text-sm">برای افزودن بیشتر ارتقا دهید</p>
              <p className="text-amber-300/50 text-xs">با اشتراک ویژه اعضای نامحدود داشته باشید</p>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-sm text-white/60 block mb-1.5">شناسه کاربر (ARYA-XXXXXXXXXX)</label>
              <input
                value={publicId}
                onChange={(e) => setPublicId(e.target.value)}
                className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400/60 font-mono"
                placeholder="ARYA-XXXXXXXXXX"
                dir="ltr"
              />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            {success && <p className="text-green-400 text-sm">{success}</p>}
            <button
              onClick={() => { if (publicId) addMember.mutate(publicId); }}
              disabled={!publicId || addMember.isPending}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl py-3 font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              {addMember.isPending ? "در حال افزودن..." : "افزودن عضو"}
            </button>
          </div>
        )}
      </div>

      {/* Profile link */}
      <button
        onClick={() => navigate("/profile")}
        className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white text-right"
      >
        پروفایل و تنظیمات حساب ←
      </button>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 pb-6 pt-2">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl flex items-center justify-around px-4 py-3">
          <button onClick={() => navigate("/")} className="flex flex-col items-center gap-1 text-white/40">
            <span className="text-xl">🏠</span>
            <span className="text-xs">خانه</span>
          </button>
          <button onClick={() => navigate("/create-list")} className="w-12 h-12 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg -mt-5">
            <span className="text-white text-2xl">+</span>
          </button>
          <button onClick={() => navigate("/settings")} className="flex flex-col items-center gap-1 text-blue-400">
            <Users className="w-5 h-5" />
            <span className="text-xs">خانواده</span>
          </button>
        </div>
      </div>
    </div>
  );
}
