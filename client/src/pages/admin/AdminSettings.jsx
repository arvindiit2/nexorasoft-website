import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  getSettings,
  updateSettings,
  changeAdminPassword,
} from '../../api/api';
import { useSiteSettings } from '../../context/SiteContext';

const AdminSettings = () => {
  const { fetchSettings } = useSiteSettings();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    logo: '',
    privacyPolicy: '',
    termsOfService: '',
    contactEmail: '',
    contactPhone: '',
    contactAddress: '',
    whatsappNumber: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    getSettings()
      .then((res) => {
        if (res.data) setFormData(res.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      return toast.error('Image must be less than 2MB');
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData({ ...formData, logo: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateSettings(formData);
      toast.success('Settings updated successfully!');
      fetchSettings();
    } catch (err) {
      toast.error('Failed to update settings');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters');
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return toast.error('New passwords do not match');
    }

    setUpdatingPassword(true);
    try {
      await changeAdminPassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password updated successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setUpdatingPassword(false);
    }
  };

  if (loading) return <div className="spinner mx-auto mt-20" />;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800" style={{ fontFamily: 'Poppins, sans-serif' }}>Site Settings</h2>
        <p className="text-gray-500 text-sm">Manage global website settings, legal documents, and your admin password.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Logo Settings */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Branding</h3>

          <div className="flex items-start gap-6">
            <div className="w-24 h-24 rounded-full border-4 border-gray-100 overflow-hidden bg-gray-50 flex items-center justify-center flex-shrink-0">
              {formData.logo ? (
                <img src={formData.logo} alt="Site Logo" onError={(e) => { e.target.onerror = null; e.target.src = '/logo.jpg'; }} className="w-full h-full object-cover" />
              ) : (
                <span className="text-gray-400 text-sm">No Logo</span>
              )}
            </div>

            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">Upload New Logo</label>
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg, image/svg+xml"
                onChange={handleImageUpload}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-full file:border-0
                  file:text-sm file:font-semibold
                  file:bg-orange-50 file:text-orange-700
                  hover:file:bg-orange-100 cursor-pointer"
              />
              <p className="text-xs text-gray-400 mt-2">Recommended: Square image (1:1), PNG or SVG format, max 2MB.</p>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-gray-800 mb-2">Contact Information</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Contact Email</label>
              <input type="email" className="input-field" value={formData.contactEmail || ''} onChange={e => setFormData({ ...formData, contactEmail: e.target.value })} placeholder="hello@nexoraindia.com" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Contact Phone</label>
              <input type="text" className="input-field" value={formData.contactPhone || ''} onChange={e => setFormData({ ...formData, contactPhone: e.target.value })} placeholder="+91 98765 43210" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">WhatsApp Number</label>
              <input type="text" className="input-field" value={formData.whatsappNumber || ''} onChange={e => setFormData({ ...formData, whatsappNumber: e.target.value })} placeholder="919876543210 (No +, just digits)" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Office Address</label>
              <input type="text" className="input-field" value={formData.contactAddress || ''} onChange={e => setFormData({ ...formData, contactAddress: e.target.value })} placeholder="123 Business Hub, Mumbai..." />
            </div>
          </div>
        </div>

        {/* Legal Pages */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-gray-800 mb-2">Legal Pages Content</h3>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Privacy Policy</label>
            <p className="text-xs text-gray-500 mb-3">You can use plain text or markdown/HTML for formatting.</p>
            <textarea
              rows="10"
              className="input-field font-mono text-sm"
              value={formData.privacyPolicy}
              onChange={e => setFormData({ ...formData, privacyPolicy: e.target.value })}
              placeholder="Enter your privacy policy here..."
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Terms of Service</label>
            <p className="text-xs text-gray-500 mb-3">You can use plain text or markdown/HTML for formatting.</p>
            <textarea
              rows="10"
              className="input-field font-mono text-sm"
              value={formData.termsOfService}
              onChange={e => setFormData({ ...formData, termsOfService: e.target.value })}
              placeholder="Enter your terms of service here..."
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn btn-primary px-8">Save Settings</button>
        </div>
      </form>

      {/* Change Password */}
      <form onSubmit={handlePasswordChange} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-gray-800">Change Password</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Current Password</label>
            <input
              type="password"
              required
              className="input-field"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              placeholder="Current password"
              autoComplete="current-password"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              className="input-field"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              placeholder="Min 6 characters"
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={6}
              className="input-field"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              placeholder="Confirm password"
              autoComplete="new-password"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={updatingPassword} className="btn bg-gray-800 text-white hover:bg-gray-700 px-6 disabled:opacity-50">
            {updatingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
