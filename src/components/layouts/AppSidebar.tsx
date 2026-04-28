import { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Lock,
  Landmark,
  Mail,
  Users,
  Shield,
  CalendarCheck,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { checkinService, type CheckinData } from "@/services";

const navSections = [
  {
    label: "MY ESTATE",
    items: [
      { title: "Overview", path: "/dashboard", icon: LayoutDashboard },
      { title: "Vault", path: "/vault", icon: Lock },
      { title: "Assets & Policies", path: "/assets", icon: Landmark },
      { title: "Messages", path: "/messages", icon: Mail },
      { title: "Trusted People", path: "/people", icon: Users },
    ],
  },
  {
    label: "SETTINGS",
    items: [
      { title: "Security", path: "/settings/security", icon: Shield },
      { title: "Annual Check-in", path: "/settings/checkin", icon: CalendarCheck },
    ],
  },
];

const AppSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [checkinData, setCheckinData] = useState<CheckinData>({ lastCheckin: null, nextCheckin: null });

  useEffect(() => {
    checkinService.get().then(setCheckinData).catch(() => {});
  }, []);

  const getFooterText = () => {
    const lines: string[] = [];

    if (checkinData.lastCheckin) {
      const last = new Date(checkinData.lastCheckin);
      const daysAgo = Math.floor((Date.now() - last.getTime()) / (1000 * 60 * 60 * 24));
      lines.push(daysAgo === 0 ? "Last updated today" : `Last updated ${daysAgo} day${daysAgo !== 1 ? "s" : ""} ago`);
    } else {
      lines.push("No check-in yet");
    }

    if (checkinData.nextCheckin) {
      const next = new Date(checkinData.nextCheckin);
      const daysUntil = Math.max(0, Math.ceil((next.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
      lines.push(`Next check-in in ${daysUntil} day${daysUntil !== 1 ? "s" : ""}`);
    }

    return lines;
  };

  const footerLines = getFooterText();

  return (
    <aside className="w-[220px] min-h-screen bg-sidebar flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="px-5 pt-6 pb-1">
        <h1 className="font-heading text-[22px] font-normal text-sidebar-primary tracking-tight">
          After<span className="text-accent-green">Me</span>
        </h1>
        <p className="text-[10px] tracking-[0.08em] text-sidebar-muted mt-0.5">
          Digital Estate Planner
        </p>
      </div>

      <div className="mx-5 my-3 border-t border-sidebar-border" />

      {/* Navigation */}
      <nav className="flex-1 px-3">
        {navSections.map((section) => (
          <div key={section.label} className="mb-4">
            <p className="px-2 mb-2 text-[9px] font-medium tracking-[0.12em] text-sidebar-muted uppercase">
              {section.label}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = location.pathname === item.path ||
                  (item.path !== "/dashboard" && location.pathname.startsWith(item.path));
                return (
                  <li key={item.path} className="relative">
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active"
                        className="absolute inset-0 rounded-md bg-sidebar-accent"
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                    <NavLink
                      to={item.path}
                      className={`relative flex items-center gap-2.5 px-2 py-[7px] rounded-md text-[12.5px] transition-colors duration-200 ${
                        isActive
                          ? "text-sidebar-accent-foreground"
                          : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                      }`}
                    >
                      <item.icon className="w-[15px] h-[15px]" />
                      <span>{item.title}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4">
        <button
          onClick={async () => { await signOut(); navigate("/"); }}
          className="flex items-center gap-2 text-[12px] text-sidebar-muted hover:text-sidebar-foreground transition-colors mb-3"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
        <p className="text-[11px] text-sidebar-muted leading-relaxed">
          {footerLines[0]}
          {footerLines[1] && <><br />{footerLines[1]}</>}
        </p>
      </div>
    </aside>
  );
};

export default AppSidebar;
