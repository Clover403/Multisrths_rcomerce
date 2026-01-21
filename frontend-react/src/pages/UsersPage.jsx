/**
 * ==============================================
 * USERS PAGE (MANAJEMEN USER)
 * ==============================================
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, isAdmin } from '../context/AuthContext';
import { usersApi } from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import toast from 'react-hot-toast';
import { Users, Save, Loader2, Shield, User } from 'lucide-react';

function UsersPage() {
  const navigate = useNavigate();
  const { user: currentUser, isLoading } = useAuth();
  
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [pendingChanges, setPendingChanges] = useState({});
  const [savingUserId, setSavingUserId] = useState(null);

  useEffect(() => {
    if (!isLoading && currentUser && !isAdmin(currentUser)) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
      navigate('/');
    }
  }, [isLoading, currentUser, navigate]);

  useEffect(() => {
    if (currentUser && isAdmin(currentUser)) {
      fetchData();
    }
  }, [currentUser]);

  const fetchData = async () => {
    try {
      const [usersRes, rolesRes] = await Promise.all([
        usersApi.getAll(),
        usersApi.getRoles()
      ]);
      
      console.log('Users loaded:', usersRes.data.data);
      console.log('Roles loaded:', rolesRes.data.data);
      
      setUsers(usersRes.data.data);
      setRoles(rolesRes.data.data);
      
    } catch (error) {
      console.error('Fetch data error:', error);
      
      if (error.response) {
        const message = error.response.data?.message || 'Gagal memuat data';
        toast.error(message, { duration: 4000 });
      } else if (error.request) {
        toast.error('Tidak dapat terhubung ke server', { duration: 5000 });
      } else {
        toast.error('Gagal memuat data', { duration: 4000 });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = (userId, newRoleId) => {
    setPendingChanges(prev => ({
      ...prev,
      [userId]: newRoleId
    }));
  };

  const handleSaveRole = async (userId) => {
    const newRoleId = pendingChanges[userId];
    if (!newRoleId) return;
    
    setSavingUserId(userId);

    try {
      const response = await usersApi.changeRole(userId, newRoleId);
      console.log('Update role success:', response.data);
      
      toast.success('Role berhasil diperbarui', { duration: 3000 });
      
      setPendingChanges(prev => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
      
      fetchData();
      
    } catch (error) {
      console.error('Update role error:', error);
      
      // Tampilkan error yang jelas dengan toast
      if (error.response) {
        const message = error.response.data?.message || 'Gagal mengubah role';
        console.error('Backend error:', error.response.status, message);
        toast.error(`Error: ${message}`, { duration: 4000 });
      } else if (error.request) {
        console.error('Network error - server tidak merespon');
        toast.error('Tidak dapat terhubung ke server. Pastikan backend sedang berjalan.', { duration: 5000 });
      } else {
        console.error('Error:', error.message);
        toast.error('Terjadi kesalahan. Silakan coba lagi.', { duration: 4000 });
      }
    } finally {
      setSavingUserId(null);
    }
  };

  if (isLoading) return null;

  return (
    <DashboardLayout>
      <div className="space-y-6 font-sans">
        
        {/* ==================== HEADER ==================== */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manajemen Pengguna</h1>
          <p className="text-slate-500 text-sm mt-1">Kelola hak akses pengguna aplikasi</p>
        </div>

        {/* ==================== USERS TABLE ==================== */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64">
              <Loader2 className="animate-spin w-8 h-8 text-slate-400 mb-2" />
              <p className="text-slate-500 text-sm">Memuat data pengguna...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <Users className="w-16 h-16 mb-4 text-slate-200" />
              <p className="text-lg font-medium text-slate-600">Belum ada pengguna</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left py-4 px-6 font-semibold text-sm text-slate-600">Pengguna</th>
                    <th className="text-left py-4 px-6 font-semibold text-sm text-slate-600">Email</th>
                    <th className="text-left py-4 px-6 font-semibold text-sm text-slate-600">Role Saat Ini</th>
                    <th className="text-left py-4 px-6 font-semibold text-sm text-slate-600">Ubah Role</th>
                    <th className="text-center py-4 px-6 font-semibold text-sm text-slate-600">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => {
                    const hasPendingChange = pendingChanges[user.id] !== undefined;
                    const isSaving = savingUserId === user.id;
                    const isCurrentUser = currentUser?.id === user.id;
                    
                    return (
                      <tr 
                        key={user.id} 
                        className={`hover:bg-slate-50/50 transition-colors ${isSaving ? 'bg-blue-50/50' : ''}`}
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold ring-2 ring-slate-50">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="font-medium text-slate-900">{user.name}</div>
                            {isCurrentUser && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                YOU
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-sm text-slate-600">
                          {user.email}
                        </td>
                        <td className="py-4 px-6">
                          <span className={`
                            inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ring-inset
                            ${user.role.name === 'Admin' 
                              ? 'bg-purple-50 text-purple-700 ring-purple-600/10' 
                              : user.role.name === 'Seller'
                              ? 'bg-blue-50 text-blue-500 ring-blue-600/10'
                              : 'bg-slate-50 text-slate-600 ring-slate-500/10'
                            }
                          `}>
                            <Shield className="w-3 h-3" />
                            {user.role.name}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <select
                            value={pendingChanges[user.id] || user.roleId}
                            onChange={(e) => handleRoleChange(user.id, parseInt(e.target.value))}
                            disabled={isCurrentUser || isSaving}
                            className="block w-full max-w-35 px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none disabled:bg-slate-50 disabled:text-slate-400"
                          >
                            {roles.map((role) => (
                              <option key={role.id} value={role.id}>
                                {role.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-4 px-6 text-center">
                          {hasPendingChange && (
                            <button
                              onClick={() => handleSaveRole(user.id)}
                              disabled={isSaving}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isSaving ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Save className="w-3.5 h-3.5" />
                              )}
                              Simpan
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default UsersPage;
