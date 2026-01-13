import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';

export default function AuthBar() {
  const { token, user, loadFromStorage, login, signup, logout, loading } = useAuthStore();

  useEffect(() => {
    loadFromStorage();
  }, []);

  if (token && user) {
    return (
      <div className="p-4 flex items-center justify-between bg-white shadow">
        <div className="flex items-center gap-4">Signed in as <strong>{user.email}</strong></div>
        <div className="flex gap-2">
          <button className="px-3 py-1 bg-yellow-400 text-black rounded" onClick={async () => {
            const name = prompt('Name:', user.name || '');
            const email = prompt('Email:', user.email || '');
            if (!email) return;
            try {
              await import('../api').then(a => a.updateProfile({ name, email }));
              // refresh user info
              await import('../store/authStore').then(s => s.useAuthStore.getState().loadFromStorage());
              alert('Profile updated');
            } catch (err) {
              alert('Update failed');
            }
          }}>Edit profile</button>

          <button className="px-3 py-1 bg-red-500 text-white rounded" onClick={async () => {
            if (!confirm('Delete your account? This cannot be undone.')) return;
            try {
              await import('../api').then(a => a.deleteProfile());
              import('../store/authStore').then(s => s.useAuthStore.getState().logout());
              alert('Account deleted');
            } catch (err) {
              alert('Delete failed');
            }
          }}>Delete account</button>

          <button className="px-3 py-1 bg-red-500 text-white rounded" onClick={() => { logout(); /* no reload */ }}>Logout</button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 flex items-center justify-between bg-white shadow">
      <div>{loading ? 'Loading...' : 'Not signed in'}</div>
      <div className="flex gap-2">
        <button
          className="px-3 py-1 bg-blue-500 text-white rounded"
          disabled={loading}
          onClick={async () => {
            const email = prompt('Email:');
            const password = prompt('Password:');
            const name = prompt('Name (optional):');
            if (!email || !password) return;
            try {
              await signup(email, password, name || undefined);
              // remote tasks are loaded by signup in store; no reload
            } catch (err) {
              alert('Signup failed');
            }
          }}
        >Sign up</button>

        <button
          className="px-3 py-1 bg-green-500 text-white rounded"
          disabled={loading}
          onClick={async () => {
            const email = prompt('Email:');
            const password = prompt('Password:');
            if (!email || !password) return;
            try {
              await login(email, password);
              // remote tasks are loaded by login in store; no reload
            } catch (err) {
              alert('Login failed');
            }
          }}
        >Login</button>
      </div>
    </div>
  );
}
