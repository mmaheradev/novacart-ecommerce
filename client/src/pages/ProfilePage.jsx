import { useState } from 'react';
import { User, MapPin, Lock, Trash2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

export default function ProfilePage() {
  const { user, updateUserState, refreshProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const [showAddressForm, setShowAddressForm] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await authService.updateProfile({ name, phone });
      updateUserState(res.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await authService.updatePassword(passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      toast.success('Password updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await authService.addAddress(newAddress);
      await refreshProfile();
      setShowAddressForm(false);
      setNewAddress({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
      });
      toast.success('Address added');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await authService.deleteAddress(addressId);
      await refreshProfile();
      toast.success('Address removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="container-page py-10 max-w-4xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Manage your personal details, password, and saved shipping addresses
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <form
          onSubmit={handleProfileSave}
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-6 space-y-4"
        >
          <h2 className="font-semibold flex items-center gap-2">
            <User size={18} className="text-amber-700 dark:text-[#FFD600]" /> Account Info
          </h2>
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email</label>
            <input
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800/50 text-sm opacity-70"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 rounded-xl bg-[#FFD600] hover:bg-[#E6C000] text-black font-semibold text-sm font-semibold disabled:opacity-50"
          >
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <form
          onSubmit={handlePasswordSave}
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-6 space-y-4"
        >
          <h2 className="font-semibold flex items-center gap-2">
            <Lock size={18} className="text-amber-700 dark:text-[#FFD600]" /> Change Password
          </h2>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, currentPassword: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, newPassword: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingPassword}
            className="px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-[#FFD600] text-black font-semibold text-sm font-semibold disabled:opacity-50"
          >
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Saved Addresses */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold flex items-center gap-2">
            <MapPin size={18} className="text-amber-700 dark:text-[#FFD600]" /> Saved Addresses
          </h2>
          <button
            onClick={() => setShowAddressForm((p) => !p)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 dark:text-[#FFD600] hover:underline"
          >
            <Plus size={16} /> Add Address
          </button>
        </div>

        {showAddressForm && (
          <form
            onSubmit={handleAddAddress}
            className="grid sm:grid-cols-2 gap-3 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50"
          >
            <input
              required
              placeholder="Full Name"
              value={newAddress.fullName}
              onChange={(e) =>
                setNewAddress({ ...newAddress, fullName: e.target.value })
              }
              className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#141418] text-sm"
            />
            <input
              required
              placeholder="Phone"
              value={newAddress.phone}
              onChange={(e) =>
                setNewAddress({ ...newAddress, phone: e.target.value })
              }
              className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#141418] text-sm"
            />
            <input
              required
              placeholder="Street Address"
              value={newAddress.street}
              onChange={(e) =>
                setNewAddress({ ...newAddress, street: e.target.value })
              }
              className="sm:col-span-2 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#141418] text-sm"
            />
            <input
              required
              placeholder="City"
              value={newAddress.city}
              onChange={(e) =>
                setNewAddress({ ...newAddress, city: e.target.value })
              }
              className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#141418] text-sm"
            />
            <input
              required
              placeholder="State"
              value={newAddress.state}
              onChange={(e) =>
                setNewAddress({ ...newAddress, state: e.target.value })
              }
              className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#141418] text-sm"
            />
            <input
              required
              placeholder="Postal Code"
              value={newAddress.postalCode}
              onChange={(e) =>
                setNewAddress({ ...newAddress, postalCode: e.target.value })
              }
              className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#141418] text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#FFD600] text-black font-semibold text-sm font-semibold"
            >
              Save Address
            </button>
          </form>
        )}

        {user?.addresses?.length ? (
          <div className="grid sm:grid-cols-2 gap-3">
            {user.addresses.map((addr) => (
              <div
                key={addr._id}
                className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 flex justify-between items-start gap-3"
              >
                <div className="text-sm">
                  <div className="font-semibold">{addr.fullName}</div>
                  <div className="text-xs text-zinc-500 mt-1">
                    {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5">
                    Phone: {addr.phone}
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteAddress(addr._id)}
                  className="text-zinc-400 hover:text-rose-600 p-1"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-500">No saved addresses yet.</p>
        )}
      </div>
    </div>
  );
}
