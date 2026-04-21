import { useLocation, useNavigate } from "react-router";
import { motion } from "motion/react";
import { 
  Home, 
  BarChart2, 
  Target, 
  MessageSquare, 
  Plus, 
  Sparkles, 
  Smartphone,
  Wallet,
  TrendingUp,
  Users,
  Award,
  Trophy,
  Building2,
  IndianRupee
} from "lucide-react";
import { useUser } from "../../Root";

const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Wallet, label: "Wallet", path: "/wallet" },
  { icon: IndianRupee, label: "Add Balance", path: "/add-balance" },
  { icon: TrendingUp, label: "Loot Mode", path: "/loot-mode" },
  { icon: Users, label: "Squad Goals", path: "/squad-goals" },
  { icon: Award, label: "FINSathi Score", path: "/finsathi-score" },
  { icon: Trophy, label: "Achievements", path: "/achievements" },
  { icon: BarChart2, label: "Insights", path: "/insights" },
  { icon: Target, label: "Goals", path: "/goals" },
  { icon: MessageSquare, label: "AI Chat", path: "/ai" },
  { icon: Smartphone, label: "SMS Transactions", path: "/sms-transactions" },
];

interface Props {
  onAdd: () => void;
  onLogout?: () => void;
}

export function DesktopSidebar({ onAdd, onLogout }: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useUser();

  const fullName = user ? `${user.firstName} ${user.lastName}` : 'User';
  const avatar = user?.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=00D68F&color=fff&size=128`;

  return (
    <div
      className="fixed left-0 top-0 h-screen w-[240px] flex flex-col z-40"
      style={{
        background: "#0D0D14",
        borderRight: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      {/* Logo */}
      <div className="px-6 py-5 mb-1 flex-shrink-0">
        <div className="flex items-center justify-center">
          <img 
            src="/logo.svg" 
            alt="FINSathi Logo" 
            style={{ 
              width: '140px', 
              height: 'auto',
              filter: 'drop-shadow(0 2px 8px rgba(0, 214, 143, 0.2))'
            }} 
          />
        </div>
      </div>

      {/* Nav label */}
      <p className="px-6 mb-2 flex-shrink-0" style={{ fontSize: "10px", color: "rgba(255,255,255,0.25)", letterSpacing: "0.8px" }}>
        MENU
      </p>

      {/* Nav items - Scrollable */}
      <nav className="flex-1 px-3 flex flex-col gap-0.5 overflow-y-auto overflow-x-hidden" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}>
        {navItems.map(({ icon: Icon, label, path }) => {
          return (
            <motion.button
              key={path}
              onClick={() => navigate(path)}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl relative text-left flex-shrink-0"
              style={{
                background: "transparent",
                border: "1px solid transparent",
              }}
            >
              <Icon
                size={18}
                strokeWidth={1.8}
                color="rgba(255,255,255,0.4)"
              />
              <span
                style={{
                  fontSize: "13px",
                  color: "rgba(255,255,255,0.55)",
                  fontWeight: 400,
                }}
              >
                {label}
              </span>
            </motion.button>
          );
        })}
      </nav>

      {/* Bottom section - Fixed */}
      <div className="px-3 pb-4 pt-2 flex-shrink-0 space-y-2" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        {/* Add Transaction */}
        <motion.button
          onClick={onAdd}
          whileTap={{ scale: 0.97 }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl"
          style={{
            background: "rgba(0,214,143,0.1)",
            border: "1px solid rgba(0,214,143,0.15)",
          }}
        >
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: "#00D68F" }}
          >
            <Plus size={14} color="#000" strokeWidth={2.5} />
          </div>
          <span style={{ fontSize: "13px", color: "#00D68F", fontWeight: 500 }}>
            Add Transaction
          </span>
        </motion.button>

        {/* Logout */}
        {onLogout && (
          <motion.button
            onClick={onLogout}
            whileTap={{ scale: 0.97 }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl"
            style={{
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.15)",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#EF4444"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span style={{ fontSize: "13px", color: "#EF4444", fontWeight: 500 }}>Logout</span>
          </motion.button>
        )}
        
        {/* Profile */}
        <motion.div
          className="px-3 py-3 rounded-xl cursor-pointer transition-all"
          style={{
            background: "#181820",
            border: "1px solid rgba(255,255,255,0.05)",
          }}
          onClick={() => navigate('/profile')}
          whileHover={{ 
            background: "#1f1f28",
            borderColor: "rgba(0,214,143,0.15)"
          }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="flex items-center gap-3">
            <img
              src={avatar}
              alt="avatar"
              className="w-9 h-9 rounded-xl object-cover flex-shrink-0"
              style={{ border: "1.5px solid rgba(0,214,143,0.3)" }}
            />
            <div className="flex-1 min-w-0">
              <p style={{ fontSize: "13px", color: "#fff", fontWeight: 500 }} className="truncate">{fullName}</p>
              <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.35)" }}>View Profile</p>
            </div>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="flex-shrink-0"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
