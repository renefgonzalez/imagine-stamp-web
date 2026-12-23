import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { LayoutDashboard, Package, ShoppingBag, LogOut, User, ChevronRight } from 'lucide-react';
import { Link, useNavigate, Outlet, Routes, Route, Navigate } from 'react-router-dom';
import { getPlanillasSupabase } from '../lib/supabaseClient';
import { PlanillasTab } from '../admin/PlanillasTab';
import { PedidosTab } from '../admin/PedidosTab';

const TABS = [
  { id: 'planillas', label: 'Planillas', icon: Package },
  { id: 'pedidos', label: 'Pedidos', icon: ShoppingBag },
] as const;

export function PlanillasAdmin() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'planillas' | 'pedidos'>('planillas');

  useEffect(() => {
    async function checkAuth() {
      const supabase = getPlanillasSupabase();
      if (!supabase) {
        navigate('/planillas');
        return;
      }
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        navigate('/planillas/admin/login');
        return;
      }
      // Verificar si es admin usando la RPC
      const { data: esAdmin, error: rpcError } = await supabase.rpc('es_admin_planillas');
      if (rpcError || !esAdmin) {
        await supabase.auth.signOut();
        navigate('/planillas/admin/login');
        return;
      }
      setUser({ email: session.user.email! });
      setLoading(false);
    }
    checkAuth();

    const { data: { subscription } } = getPlanillasSupabase()?.auth.onAuthStateChange((_event, session) => {
      if (!session) navigate('/planillas/admin/login');
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  const salir = async () => {
    const supabase = getPlanillasSupabase();
    await supabase?.auth.signOut();
    navigate('/planillas');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-10 w-10 border-3 border-secondary border-t-transparent" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: 0 }}
        className="fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-neutral-200 transform transition-transform duration-300 lg:relative lg:translate-x-0"
      >
        <div className="flex flex-col h-full">
          {/* Header sidebar */}
          <div className="p-5 border-b border-neutral-200">
            <Link to="/planillas/admin/planillas" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <span className="font-manrope font-bold text-lg text-primary">Planillas Admin</span>
            </Link>
            <p className="mt-3 text-xs text-neutral-500">
              Conectado como <span className="font-medium">{user.email}</span>
            </p>
          </div>

          {/* Navegación */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <Link
                  key={tab.id}
                  to={`/planillas/admin/${tab.id}`}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-secondary text-white shadow-lg'
                      : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                  onClick={() => setActiveTab(tab.id as 'planillas' | 'pedidos')}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span>{tab.label}</span>
                  <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
                </Link>
              );
            })}
          </nav>

          {/* Footer sidebar */}
          <div className="p-4 border-t border-neutral-200">
            <button
              onClick={salir}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-600 hover:bg-neutral-100 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Contenido principal */}
      <div className="flex-1 lg:ml-0 min-w-0 flex flex-col">
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route path="planillas" element={<PlanillasTab />} />
            <Route path="pedidos" element={<PedidosTab />} />
            <Route path="" element={<Navigate to="planillas" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}