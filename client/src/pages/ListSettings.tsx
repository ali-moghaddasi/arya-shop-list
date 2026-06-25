import { useLocation, useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowRight, Check, Users } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { getAvatarUrl } from "@/lib/utils";

interface FamilyMember {
  id: number;
  username: string;
  avatar?: string;
  hasAccess: boolean;
}

export default function ListSettings() {
  const { id } = useParams<{ id: string }>();
  const listId = parseInt(id);
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: familyAccess = [], isLoading } = useQuery<FamilyMember[]>({
    queryKey: [`/api/lists/${listId}/family-access`],
    queryFn: () => api.get(`/api/lists/${listId}/family-access`),
  });

  const addMember = useMutation({
    mutationFn: (userId: number) => api.post(`/api/lists/${listId}/members`, { userId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: [`/api/lists/${listId}/family-access`] }),
  });

  const removeMember = useMutation({
    mutationFn: (userId: number) => api.delete(`/api/lists/${listId}/members/${userId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [`/api/lists/${listId}/family-access`] }),
  });

  const handleToggle = (member: FamilyMember) => {
    if (member.hasAccess) {
      removeMember.mutate(member.id);
    } else {
      addMember.mutate(member.id);
    }
  };

  return (
    <div className="min-h-screen p-4">
      <div className="flex items-center gap-3 pt-10 pb-6">
        <button onClick={() => window.history.back()} className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
          <ArrowRight className="w-5 h-5" />
        </button>
        <h1 className="text-white font-bold text-xl">تنظیمات لیست</h1>
      </div>

      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5">
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-400" />
          دسترسی اعضای خانواده
        </h2>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : familyAccess.length === 0 ? (
          <div className="text-center py-8 text-white/40">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p>هنوز عضو خانواده‌ای ندارید</p>
            <button onClick={() => navigate("/settings")} className="mt-3 text-blue-400 text-sm">
              افزودن عضو خانواده ←
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {familyAccess.map((member) => (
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
                  <span className="text-white font-medium">{member.username}</span>
                </div>
                <button
                  onClick={() => handleToggle(member)}
                  disabled={addMember.isPending || removeMember.isPending}
                  className={`w-12 h-6 rounded-full transition-all relative ${
                    member.hasAccess ? "bg-blue-600" : "bg-white/10"
                  }`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                    member.hasAccess ? "right-0.5" : "left-0.5"
                  }`} />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
