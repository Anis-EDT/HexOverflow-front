// src/pages/Characters.tsx
// Characters list page (placeholder)

export const Characters = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-8">
        <h1 className="text-2xl font-bold text-white mb-4">Characters</h1>
        <p className="text-slate-300">Character management page - Coming in Ticket #4</p>
      </div>
    </div>
  );
};

// src/pages/CharacterDetail.tsx
// Individual character page (placeholder)

import { useParams } from 'react-router-dom';

export const CharacterDetail = () => {
  const { id } = useParams();
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-8">
        <h1 className="text-2xl font-bold text-white mb-4">Character Details</h1>
        <p className="text-slate-300">Character ID: {id}</p>
        <p className="text-slate-300">Character sheet page - Coming in future tickets</p>
      </div>
    </div>
  );
};

// src/pages/Profile.tsx
// User profile page (placeholder)

import { useAuthStore } from '../stores/authStore';

export const Profile = () => {
  const { user } = useAuthStore();
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-8">
        <h1 className="text-2xl font-bold text-white mb-4">Profile & Settings</h1>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-300">Username</label>
            <p className="text-white">{user?.username}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-300">Email</label>
            <p className="text-white">{user?.email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-300">Role</label>
            <p className="text-white capitalize">{user?.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// src/pages/DMDashboard.tsx
// DM dashboard (placeholder)

export const DMDashboard = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-8">
        <h1 className="text-2xl font-bold text-white mb-4">DM Dashboard</h1>
        <p className="text-slate-300">DM tools and player overview - Coming in Tickets #13-14</p>
      </div>
    </div>
  );
};

// src/pages/Initiative.tsx
// Initiative tracker (placeholder)

export const Initiative = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-8">
        <h1 className="text-2xl font-bold text-white mb-4">Initiative Tracker</h1>
        <p className="text-slate-300">Combat initiative tracking - Coming in Tickets #11-12</p>
      </div>
    </div>
  );
};