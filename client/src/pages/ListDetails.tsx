import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight, MoreVertical, Plus, Check, Trash2, Copy, Settings,
  LogOut, ShoppingCart, CheckCircle2
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
import { api } from "@/lib/api";
import { getAvatarUrl, UNITS } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Item {
  id: number;
  listId: number;
  name: string;
  quantity: number;
  unit: string;
  note?: string;
  isCompleted: boolean;
  createdAt: string;
}

interface Member {
  id: number;
  username: string;
  avatar?: string;
  role: string;
}

export default function ListDetails() {
  const { id } = useParams<{ id: string }>();
  const listId = parseInt(id);
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({ name: "", quantity: "1", unit: "عدد", note: "" });

  const { data: list } = useQuery<{ id: number; name: string; ownerId: number }>({
    queryKey: [`/api/lists/${listId}`],
    queryFn: () => api.get(`/api/lists/${listId}`),
  });

  const { data: items = [], refetch: refetchItems } = useQuery<Item[]>({
    queryKey: [`/api/lists/${listId}/items`],
    queryFn: () => api.get(`/api/lists/${listId}/items`),
  });

  const { data: members = [] } = useQuery<Member[]>({
    queryKey: [`/api/lists/${listId}/members`],
    queryFn: () => api.get(`/api/lists/${listId}/members`),
  });

  useWebSocket(listId, user?.id ?? null, (msg) => {
    if (["ITEM_ADD", "ITEM_UPDATE", "ITEM_DELETE"].includes(msg.type)) {
      refetchItems();
    }
  });

  const toggleItem = useMutation({
    mutationFn: ({ id, isCompleted }: { id: number; isCompleted: boolean }) =>
      api.patch(`/api/items/${id}`, { isCompleted }),
    onMutate: async ({ id, isCompleted }) => {
      await qc.cancelQueries({ queryKey: [`/api/lists/${listId}/items`] });
      const prev = qc.getQueryData<Item[]>([`/api/lists/${listId}/items`]);
      qc.setQueryData<Item[]>([`/api/lists/${listId}/items`], (old = []) =>
        old.map((item) => (item.id === id ? { ...item, isCompleted } : item))
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData([`/api/lists/${listId}/items`], ctx.prev);
    },
  });

  const addItem = useMutation({
    mutationFn: (data: { name: string; quantity: number; unit: string; note?: string }) =>
      api.post(`/api/lists/${listId}/items`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [`/api/lists/${listId}/items`] });
      setNewItem({ name: "", quantity: "1", unit: "عدد", note: "" });
      setShowAdd(false);
    },
  });

  const deleteItem = useMutation({
    mutationFn: (id: number) => api.delete(`/api/items/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [`/api/lists/${listId}/items`] }),
  });

  const leaveList = useMutation({
    mutationFn: () => api.delete(`/api/lists/${listId}/members/${user?.id}`),
    onSuccess: () => navigate("/"),
  });

  const pending = items.filter((i) => !i.isCompleted);
  const done = items.filter((i) => i.isCompleted);

  const copyPending = () => {
    const text = pending.map((i) => `• ${i.name}${i.quantity > 1 ? ` (${i.quantity} ${i.unit})` : ""}`).join("\n");
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-10 pb-4 sticky top-0 z-20 bg-gradient-to-b from-slate-900/90 to-transparent backdrop-blur-sm">
        <button onClick={() => navigate("/")} className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
          <ArrowRight className="w-5 h-5" />
        </button>
        <h1 className="text-white font-bold text-lg truncate mx-3 flex-1 text-center">{list?.name || "..."}</h1>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
              <MoreVertical className="w-5 h-5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-slate-800 border-white/10 text-white">
            <DropdownMenuItem onClick={() => navigate(`/list/${listId}/settings`)} className="gap-2">
              <Settings className="w-4 h-4" /> تنظیمات لیست
            </DropdownMenuItem>
            <DropdownMenuItem onClick={copyPending} className="gap-2">
              <Copy className="w-4 h-4" /> کپی کالاهای مانده
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => leaveList.mutate()} className="gap-2 text-red-400">
              <LogOut className="w-4 h-4" /> خروج از لیست
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Members stack */}
      <div className="px-4 mb-5">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2 space-x-reverse">
            {members.map((m, i) => (
              <img
                key={m.id}
                src={m.avatar || getAvatarUrl(m.username)}
                alt={m.username}
                className="w-9 h-9 rounded-full border-2 border-slate-900 object-cover"
                style={{ zIndex: 20 - i }}
              />
            ))}
          </div>
          <span className="text-white/40 text-sm">{members.length} عضو</span>
        </div>
      </div>

      <div className="px-4 space-y-6">
        {/* Pending items */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-white font-semibold flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-blue-400" />
              در انتظار خرید
              <span className="text-white/40 text-sm font-normal">({pending.length})</span>
            </h2>
            {pending.length > 0 && (
              <button onClick={copyPending} className="text-blue-400/70 text-xs flex items-center gap-1">
                <Copy className="w-3 h-3" /> کپی
              </button>
            )}
          </div>
          <AnimatePresence>
            {pending.map((item) => (
              <ItemCard key={item.id} item={item} onToggle={() => toggleItem.mutate({ id: item.id, isCompleted: true })} onDelete={() => deleteItem.mutate(item.id)} />
            ))}
          </AnimatePresence>
          {pending.length === 0 && (
            <p className="text-white/30 text-sm text-center py-4">همه کالاها خریداری شده‌اند 🎉</p>
          )}
        </div>

        {/* Completed items */}
        {done.length > 0 && (
          <div>
            <h2 className="text-white/60 font-semibold flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              خریداری شده
              <span className="text-white/30 text-sm font-normal">({done.length})</span>
            </h2>
            <AnimatePresence>
              {done.map((item) => (
                <ItemCard key={item.id} item={item} done onToggle={() => toggleItem.mutate({ id: item.id, isCompleted: false })} onDelete={() => deleteItem.mutate(item.id)} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Add item bottom sheet */}
      <AnimatePresence>
        {showAdd && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-30"
              onClick={() => setShowAdd(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-slate-800 border-t border-white/10 rounded-t-3xl p-6 z-40"
            >
              <h3 className="text-white font-bold text-lg mb-5 text-center">افزودن کالا</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-white/60 block mb-1.5">نام کالا <span className="text-red-400">*</span></label>
                  <input
                    autoFocus
                    value={newItem.name}
                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                    className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400/60"
                    placeholder="مثلاً: شیر، نان، تخم‌مرغ"
                  />
                </div>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-sm text-white/60 block mb-1.5">مقدار</label>
                    <input
                      type="number"
                      min="1"
                      value={newItem.quantity}
                      onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                      className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400/60"
                      dir="ltr"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-sm text-white/60 block mb-1.5">واحد</label>
                    <select
                      value={newItem.unit}
                      onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                      className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400/60 appearance-none"
                    >
                      {UNITS.map((u) => <option key={u} value={u} className="bg-slate-800">{u}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-white/60 block mb-1.5">یادداشت</label>
                  <input
                    value={newItem.note}
                    onChange={(e) => setNewItem({ ...newItem, note: e.target.value })}
                    className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400/60"
                    placeholder="اختیاری"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setShowAdd(false)} className="flex-1 bg-white/10 text-white rounded-xl py-3 font-medium">انصراف</button>
                  <button
                    onClick={() => {
                      if (!newItem.name) return;
                      addItem.mutate({ name: newItem.name, quantity: parseInt(newItem.quantity) || 1, unit: newItem.unit, note: newItem.note || undefined });
                    }}
                    disabled={!newItem.name || addItem.isPending}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl py-3 font-medium disabled:opacity-50"
                  >
                    افزودن
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* FAB */}
      {!showAdd && (
        <button
          onClick={() => setShowAdd(true)}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 translate-x-24 w-14 h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center shadow-xl shadow-blue-600/40 z-20"
        >
          <Plus className="w-7 h-7 text-white" />
        </button>
      )}
    </div>
  );
}

function ItemCard({ item, done, onToggle, onDelete }: { item: Item; done?: boolean; onToggle: () => void; onDelete: () => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      className={`flex items-center gap-3 p-3 rounded-xl mb-2 border transition-all ${
        done
          ? "bg-white/3 border-white/5 opacity-60"
          : "bg-white/5 border-white/10"
      }`}
    >
      <button
        onClick={onToggle}
        className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
          done ? "bg-green-500 border-green-500" : "border-white/30 hover:border-blue-400"
        }`}
      >
        {done && <Check className="w-3.5 h-3.5 text-white" />}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`font-medium truncate ${done ? "line-through text-white/40" : "text-white"}`}>{item.name}</p>
        {(item.quantity > 1 || item.unit !== "عدد") && (
          <p className="text-white/40 text-xs">{item.quantity} {item.unit}</p>
        )}
        {item.note && <p className="text-white/30 text-xs truncate">{item.note}</p>}
      </div>
      <button onClick={onDelete} className="w-7 h-7 rounded-lg flex items-center justify-center text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all">
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}
