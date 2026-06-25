import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, Camera, Star, Lock, LogOut, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth, useUpdateProfile, useLogout } from "@/hooks/useAuth";
import { getAvatarUrl, ALL_AVATARS, FREE_AVATARS } from "@/lib/avatar";

export default function Profile() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const logout = useLogout();

  const [copied, setCopied] = useState(false);
  const [editUsername, setEditUsername] = useState(false);
  const [editPassword, setEditPassword] = useState(false);
  const [username, setUsername] = useState(user?.username || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!user) return null;

  const copyId = () => {
    navigator.clipboard.writeText(user.publicId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const saveUsername = async () => {
    setError("");
    setSaving(true);
    try {
      await updateProfile.mutateAsync({ username });
      setEditUsername(false);
    } catch (e: any) { setError(e.message); }
    setSaving(false);
  };

  const savePassword = async () => {
    setError("");
    setSaving(true);
    try {
      await updateProfile.mutateAsync({ newPassword });
      setEditPassword(false);
      setNewPassword("");
      setCurrentPassword("");
    } catch (e: any) { setError(e.message); }
    setSaving(false);
  };

  const selectAvatar = async (seed: string) => {
    const avatarUrl = getAvatarUrl(seed);
    await updateProfile.mutateAsync({ avatar: avatarUrl });
  };

  const handleLogout = async () => {
    await logout.mutateAsync();
    navigate("/auth");
  };

  const currentAvatarSeed = user.avatar ? ALL_AVATARS.find(s => getAvatarUrl(s) === user.avatar) : null;

  return (
    <div className="min-h-screen p-4 pb-10">
      <div className="flex items-center gap-3 pt-10 pb-6">
        <button onClick={() => navigate("/")} className="text-white/60 text-sm">← برگشت</button>
        <h1 className="text-white font-bold text-xl">پروفایل</h1>
      </div>

      {/* Avatar */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative">
          <img
            src={user.avatar || getAvatarUrl(user.username)}
            alt={user.username}
            className="w-28 h-28 rounded-3xl object-cover ring-4 ring-blue-500/40 shadow-xl"
          />
          <button className="absolute -bottom-2 -left-2 w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg">
            <Camera className="w-4 h-4 text-white" />
          </button>
        </div>
        <h2 className="text-white text-xl font-bold mt-4">{user.username}</h2>

        {/* Public ID */}
        <button
          onClick={copyId}
          className="mt-2 flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2 transition-all hover:bg-white/10"
        >
          <span className="text-blue-300 font-mono text-sm">{user.publicId}</span>
          {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-white/30" />}
        </button>
        <p className="text-white/30 text-xs mt-1">شناسه منحصربه‌فرد شما - برای اتصال به خانواده</p>
      </div>

      {/* Edit sections */}
      <div className="space-y-3 mb-6">
        {/* Username */}
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <button
            onClick={() => { setEditUsername(!editUsername); setError(""); }}
            className="w-full flex items-center justify-between p-4 text-white"
          >
            <span className="font-medium">تغییر نام کاربری</span>
            {editUsername ? <ChevronUp className="w-4 h-4 text-white/40" /> : <ChevronDown className="w-4 h-4 text-white/40" />}
          </button>
          <AnimatePresence>
            {editUsername && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="px-4 pb-4 space-y-3"
              >
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400/60"
                  placeholder="نام کاربری جدید"
                />
                <button onClick={saveUsername} disabled={saving} className="w-full bg-blue-600 text-white rounded-xl py-2.5 font-medium disabled:opacity-50">
                  {saving ? "در حال ذخیره..." : "ذخیره"}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Password */}
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <button
            onClick={() => { setEditPassword(!editPassword); setError(""); }}
            className="w-full flex items-center justify-between p-4 text-white"
          >
            <span className="font-medium">تغییر رمز عبور</span>
            {editPassword ? <ChevronUp className="w-4 h-4 text-white/40" /> : <ChevronDown className="w-4 h-4 text-white/40" />}
          </button>
          <AnimatePresence>
            {editPassword && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="px-4 pb-4 space-y-3"
              >
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400/60"
                  placeholder="رمز عبور جدید"
                />
                <button onClick={savePassword} disabled={saving || !newPassword} className="w-full bg-blue-600 text-white rounded-xl py-2.5 font-medium disabled:opacity-50">
                  {saving ? "در حال ذخیره..." : "ذخیره"}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {error && <p className="text-red-400 text-sm text-center mb-4">{error}</p>}

      {/* Avatar grid */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4">
        <h3 className="text-white font-semibold mb-4">انتخاب آواتار</h3>
        <div className="grid grid-cols-3 gap-3">
          {ALL_AVATARS.map((seed, i) => {
            const isFree = i < 6;
            const isPremiumLocked = !isFree && !user.isPremium;
            const isSelected = currentAvatarSeed === seed || (!user.avatar && i === 0);
            return (
              <button
                key={seed}
                onClick={() => !isPremiumLocked && selectAvatar(seed)}
                className={`relative aspect-square rounded-2xl overflow-hidden border-2 transition-all ${
                  isSelected ? "border-blue-500 ring-2 ring-blue-500/40" : "border-white/10 hover:border-white/30"
                } ${isPremiumLocked ? "opacity-60" : ""}`}
              >
                <img src={getAvatarUrl(seed)} alt="" className="w-full h-full object-cover" />
                {isPremiumLocked && (
                  <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center">
                    <Lock className="w-4 h-4 text-amber-400 mb-0.5" />
                    <span className="text-amber-300 text-xs font-bold">ویژه</span>
                  </div>
                )}
                {isSelected && (
                  <div className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Gallery upload */}
        <button
          onClick={() => !user.isPremium && navigate("/premium")}
          className="relative w-full mt-4 rounded-2xl py-4 font-bold text-white overflow-hidden"
          style={{ background: "linear-gradient(135deg, #7c3aed, #db2777, #ec4899)" }}
        >
          <motion.div
            className="absolute inset-0 opacity-40"
            style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)" }}
            animate={{ x: ["-100%", "200%"] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
          <span className="relative">
            📷 انتخاب از گالری گوشی {!user.isPremium && "🔒"}
          </span>
        </button>

        {!user.isPremium && (
          <button
            onClick={() => navigate("/premium")}
            className="w-full mt-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-900 rounded-2xl py-3 font-bold flex items-center justify-center gap-2"
          >
            <Star className="w-4 h-4" /> باز کردن همه آواتارها
          </button>
        )}
      </div>

      {/* Account status */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white font-medium">وضعیت حساب</p>
            <p className={`text-sm mt-0.5 ${user.isPremium ? "text-amber-300" : "text-white/40"}`}>
              {user.isPremium ? "⭐ ویژه" : "رایگان"}
            </p>
          </div>
          {!user.isPremium && (
            <button onClick={() => navigate("/premium")} className="bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-900 rounded-xl px-4 py-2 text-sm font-bold">
              ارتقا
            </button>
          )}
        </div>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl py-4 font-medium flex items-center justify-center gap-2"
      >
        <LogOut className="w-5 h-5" />
        خروج از حساب
      </button>
    </div>
  );
}
