import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Lock, ShoppingCart, Users, Star } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { getAvatarUrl } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ShoppingList {
  id: number;
  name: string;
  ownerId: number;
  itemCount: number;
  members: { id: number; username: string; avatar?: string }[];
  createdAt: string;
}

export default function Home() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: lists = [], isLoading } = useQuery<ShoppingList[]>({
    queryKey: ["/api/lists"],
    queryFn: () => api.get("/api/lists"),
  });

  const deleteList = useMutation({
    mutationFn: (id: number) => api.delete(`/api/lists/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/lists"] }),
  });

  if (!user) return null;
  const freeLimit = 2;
  const atLimit = !user.isPremium && lists.length >= freeLimit;

  return (
    <div className="min-h-screen p-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between pt-8 pb-6">
        <div className="flex items-center gap-3">
          <img
            src={user.avatar || getAvatarUrl(user.username)}
            alt={user.username}
            className="w-12 h-12 rounded-2xl object-cover border-2 border-blue-400/40"
            onClick={() => navigate("/profile")}
          />
          <div>
            <p className="text-white/60 text-xs">سلام</p>
            <p className="text-white font-bold text-lg">{user.username} 👋</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {user.isPremium ? (
            <span className="flex items-center gap-1 bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs px-3 py-1.5 rounded-full">
              <Star className="w-3 h-3" /> ویژه
            </span>
          ) : (
            <span className="text-white/40 text-xs bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">رایگان</span>
          )}
        </div>
      </div>

      {/* Stats card */}
      {!user.isPremium && (
        <div className="bg-gradient-to-r from-blue-600/30 to-indigo-600/30 backdrop-blur-xl border border-blue-400/20 rounded-3xl p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-blue-300" />
              <span className="text-white font-medium">لیست‌های خرید</span>
            </div>
            <span className="text-blue-300 text-sm font-bold">{lists.length} از {freeLimit}</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(lists.length / freeLimit) * 100}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          {atLimit && (
            <p className="text-amber-300/80 text-xs mt-2">به سقف رایگان رسیدید — ارتقا دهید برای لیست نامحدود</p>
          )}
        </div>
      )}

      {/* Lists */}
      <h2 className="text-white font-bold text-lg mb-4">لیست‌های من</h2>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <AnimatePresence>
          <div className="space-y-3">
            {lists.map((list, i) => (
              <motion.div
                key={list.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => navigate(`/list/${list.id}`)}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 cursor-pointer hover:bg-white/8 hover:border-white/20 transition-all active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center shrink-0">
                      <ShoppingCart className="w-5 h-5 text-blue-300" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-white font-medium truncate">{list.name}</p>
                      <p className="text-white/40 text-xs">{list.itemCount} کالا</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* Member avatars */}
                    <div className="flex -space-x-2 space-x-reverse">
                      {list.members.slice(0, 3).map((m, idx) => (
                        <img
                          key={m.id}
                          src={m.avatar || getAvatarUrl(m.username)}
                          alt={m.username}
                          className="w-7 h-7 rounded-full border-2 border-slate-900 object-cover"
                          style={{ zIndex: 10 - idx }}
                        />
                      ))}
                      {list.members.length > 3 && (
                        <div className="w-7 h-7 rounded-full border-2 border-slate-900 bg-blue-600/60 flex items-center justify-center text-xs text-white font-bold">
                          +{list.members.length - 3}
                        </div>
                      )}
                    </div>

                    {list.ownerId === user.id && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button
                            onClick={(e) => e.stopPropagation()}
                            className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-slate-900 border-white/10">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-white">حذف لیست</AlertDialogTitle>
                            <AlertDialogDescription className="text-white/60">
                              آیا مطمئن هستید؟ این عمل قابل بازگشت نیست.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="bg-white/10 text-white border-white/10">انصراف</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteList.mutate(list.id)}
                              className="bg-red-600 hover:bg-red-700 text-white"
                            >
                              حذف
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Lock card */}
            {atLimit && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => navigate("/premium")}
                className="bg-gradient-to-r from-amber-600/10 to-yellow-600/10 border border-amber-400/30 rounded-2xl p-4 cursor-pointer flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-amber-300 font-medium">لیست جدید؟ ارتقا دهید</p>
                  <p className="text-amber-300/60 text-xs">با اشتراک ویژه لیست نامحدود داشته باشید</p>
                </div>
              </motion.div>
            )}

            {lists.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16 text-white/40"
              >
                <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-40" />
                <p>هنوز لیستی ندارید</p>
                <p className="text-sm mt-1">روی + بزنید تا اولین لیست را بسازید</p>
              </motion.div>
            )}
          </div>
        </AnimatePresence>
      )}

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 pb-6 pt-2">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl flex items-center justify-around px-4 py-3">
          <button onClick={() => navigate("/")} className="flex flex-col items-center gap-1 text-blue-400">
            <ShoppingCart className="w-5 h-5" />
            <span className="text-xs">خانه</span>
          </button>
          <button
            onClick={() => navigate("/create-list")}
            className="w-12 h-12 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-600/40 -mt-5"
          >
            <Plus className="w-6 h-6 text-white" />
          </button>
          <button onClick={() => navigate("/settings")} className="flex flex-col items-center gap-1 text-white/40">
            <Users className="w-5 h-5" />
            <span className="text-xs">خانواده</span>
          </button>
        </div>
      </div>
    </div>
  );
}
