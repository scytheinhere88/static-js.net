import { ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Shield, Layout as LayoutIcon, Boxes, Activity, LogOut } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Layout({ children, currentPage, onNavigate }: LayoutProps) {
  const { signOut } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutIcon },
    { id: 'domains', label: 'Domains', icon: Boxes },
    { id: 'monitoring', label: 'Monitoring', icon: Activity },
  ];

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 glass-card border-r border-cyan-500/20 p-6 flex flex-col">
        <div className="flex items-center mb-8">
          <Shield className="w-8 h-8 text-cyan-400 mr-3" />
          <div>
            <h1 className="text-xl font-bold text-white">Static-JS</h1>
            <p className="text-xs text-gray-400">Protection Suite</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-all ${
                  currentPage === item.id
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    : 'text-gray-300 hover:bg-white/5'
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={() => signOut()}
          className="flex items-center px-4 py-3 rounded-lg text-gray-300 hover:bg-red-500/10 hover:text-red-400 transition-all"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Sign Out
        </button>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
