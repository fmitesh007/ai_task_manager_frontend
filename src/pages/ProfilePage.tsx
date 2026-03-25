import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, updateAuthUser, uploadAvatar, getUserTasks, BACKEND_URL } from "@/lib/api";
import { Task } from "@/types/task";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { User, Mail, Shield, Activity, Lock, Camera } from "lucide-react";

export default function ProfilePage() {
  const { isAuthenticated, user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isAuthenticated) { navigate("/auth"); return; }
    loadProfile();
    getUserTasks().then((data) => {
      const t = data.tasks || data || [];
      setTasks(Array.isArray(t) ? t : []);
    }).catch(() => {});
  }, [isAuthenticated]);

  // Sync avatar from auth context when it updates (e.g., after refreshUser)
  useEffect(() => {
    if (!user?.avatar) return;
    const rawAvatar = user.avatar;
    const resolved = rawAvatar.startsWith("http") ? rawAvatar : `${BACKEND_URL}${rawAvatar}`;
    setAvatarUrl(resolved);
  }, [user?.avatar]);

  const loadProfile = async () => {
    try {
      const data: any = await getCurrentUser();
      const profile = data.user || data;
      setName(profile.name || user?.name || "");
      setEmail(profile.email || user?.email || "");
      // Resolve avatar to absolute URL
      const rawAvatar = profile.avatar || "";
      setAvatarUrl(rawAvatar.startsWith("http") ? rawAvatar : `${BACKEND_URL}${rawAvatar}`);
    } catch {
      setName(user?.name || "");
      setEmail(user?.email || "");
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    try {
      const res: any = await uploadAvatar(file);
      const updated = res.user;
      if (updated?.avatar) {
        const rawAvatar = updated.avatar;
        // Add cache-bust query param to force refresh
        const absoluteUrl = rawAvatar.startsWith("http")
          ? rawAvatar
          : `${BACKEND_URL}${rawAvatar}`;
        setAvatarUrl(`${absoluteUrl}?t=${Date.now()}`);
      }
      await refreshUser();
      toast.success("Avatar updated");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload avatar");
    } finally {
      setSaving(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res: any = await updateAuthUser({ name, email });
      const updated = res.user;
      if (updated) {
        setName(updated.name);
        setEmail(updated.email);
      }
      await refreshUser();
      toast.success("Profile updated");
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword) { toast.error("Please enter new password"); return; }
    setChangingPw(true);
    try {
      await updateAuthUser({ password: newPassword });
      toast.success("Password changed");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: any) {
      toast.error(err.message || "Failed to change password");
    } finally {
      setChangingPw(false);
    }
  };

  const stats = [
    { label: "Total Tasks", value: tasks.length },
    { label: "Completed", value: tasks.filter((t) => t.status === "DONE").length },
    { label: "In Progress", value: tasks.filter((t) => t.status === "IN_PROGRESS").length },
    { label: "Completion Rate", value: tasks.length ? `${Math.round((tasks.filter((t) => t.status === "DONE").length / tasks.length) * 100)}%` : "0%" },
  ];

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-xl p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <Avatar className="w-16 h-16 rounded-2xl">
              {avatarUrl ? (
                <AvatarImage src={avatarUrl} alt={name} className="object-cover" />
              ) : null}
              <AvatarFallback className="rounded-2xl bg-gradient-to-br from-primary to-accent">
                <User className="w-8 h-8 text-primary-foreground" />
              </AvatarFallback>
            </Avatar>
            <div className="absolute inset-0 rounded-2xl bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="w-5 h-5 text-white" />
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />
          <div>
            <h2 className="text-lg font-bold">{name || "User"}</h2>
            <p className="text-sm text-muted-foreground">{email}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Click avatar to change photo</p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-xs text-muted-foreground flex items-center gap-1.5"><User className="w-3 h-3" /> Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="bg-muted/50 border-border/50" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs text-muted-foreground flex items-center gap-1.5"><Mail className="w-3 h-3" /> Email</Label>
            <Input id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-muted/50 border-border/50" />
          </div>
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
            <Button onClick={handleSave} className="w-full" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
          </motion.div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-xl p-6">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-primary" /> Activity Stats</h3>
        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }} className="p-3 rounded-lg bg-muted/30">
              <p className="text-xl font-bold tabular-nums">{stat.value}</p>
              <p className="text-[11px] text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass rounded-xl p-6">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><Shield className="w-4 h-4 text-primary" /> Change Password</h3>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground flex items-center gap-1.5"><Lock className="w-3 h-3" /> New Password</Label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" className="bg-muted/50 border-border/50" />
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={handleChangePassword} disabled={changingPw}>
            {changingPw ? "Changing..." : "Change Password"}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
