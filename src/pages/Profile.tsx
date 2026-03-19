import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { motion } from 'motion/react';
import { Save, User as UserIcon, Linkedin, MapPin, Briefcase, GraduationCap, Mail, Info, CheckCircle2 } from 'lucide-react';

interface AlumniProfile {
  uid: string;
  name: string;
  batchYear: number;
  profession?: string;
  company?: string;
  city?: string;
  linkedIn?: string;
  bio?: string;
  email?: string;
  isPublic: boolean;
}

export default function Profile() {
  const [profile, setProfile] = useState<AlumniProfile>({
    uid: auth.currentUser?.uid || '',
    name: auth.currentUser?.displayName || '',
    batchYear: 2018,
    profession: '',
    company: '',
    city: '',
    linkedIn: '',
    bio: '',
    email: auth.currentUser?.email || '',
    isPublic: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!auth.currentUser) return;
      try {
        const docRef = doc(db, 'alumni', auth.currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as AlumniProfile;
          // Always use the current display name from Auth to ensure it's from Gmail
          setProfile({
            ...data,
            name: auth.currentUser.displayName || data.name || ''
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `alumni/${auth.currentUser.uid}`);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setSaving(true);
    setSuccess(false);

    try {
      await setDoc(doc(db, 'alumni', auth.currentUser.uid), {
        ...profile,
        name: auth.currentUser.displayName || profile.name, // Force name from Gmail
        uid: auth.currentUser.uid,
        updatedAt: serverTimestamp(),
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `alumni/${auth.currentUser.uid}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center">
        <div className="w-12 h-12 border-4 border-stone-200 border-t-stone-900 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-stone-500 font-serif italic">Loading your profile...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="max-w-3xl mx-auto"
    >
      <div className="mb-8 space-y-2">
        <h2 className="text-3xl font-serif font-medium text-stone-900">My Alumni Profile</h2>
        <p className="text-stone-500">Manage your information and visibility in the alumni directory.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="p-8 space-y-8">
            {/* Basic Info Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center">
                  <UserIcon className="w-3 h-3 mr-2" /> Full Name
                </label>
                <input
                  type="text"
                  readOnly
                  value={profile.name}
                  className="w-full px-4 py-3 bg-stone-100 border border-stone-200 rounded-xl text-stone-500 cursor-not-allowed"
                  placeholder="John Doe"
                />
                <p className="text-[10px] text-stone-400 mt-1 italic">Name is captured from your Google account and cannot be changed.</p>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center">
                  <GraduationCap className="w-3 h-3 mr-2" /> Batch Year
                </label>
                <input
                  type="number"
                  required
                  min="1993"
                  max="2030"
                  value={profile.batchYear}
                  onChange={(e) => setProfile({ ...profile, batchYear: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all"
                  placeholder="2018"
                />
              </div>
            </div>

            {/* Professional Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center">
                  <Briefcase className="w-3 h-3 mr-2" /> Profession
                </label>
                <input
                  type="text"
                  value={profile.profession}
                  onChange={(e) => setProfile({ ...profile, profession: e.target.value })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all"
                  placeholder="Software Engineer"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center">
                  <Briefcase className="w-3 h-3 mr-2" /> Company
                </label>
                <input
                  type="text"
                  value={profile.company}
                  onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all"
                  placeholder="Google"
                />
              </div>
            </div>

            {/* Contact & Location */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center">
                  <MapPin className="w-3 h-3 mr-2" /> Current City
                </label>
                <input
                  type="text"
                  value={profile.city}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all"
                  placeholder="Jaipur, India"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center">
                  <Linkedin className="w-3 h-3 mr-2" /> LinkedIn URL
                </label>
                <input
                  type="url"
                  value={profile.linkedIn}
                  onChange={(e) => setProfile({ ...profile, linkedIn: e.target.value })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
            </div>

            {/* Bio Section */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center">
                <Info className="w-3 h-3 mr-2" /> Short Bio
              </label>
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all resize-none"
                placeholder="Tell fellow alumni a bit about yourself..."
              />
            </div>

            {/* Visibility Toggle */}
            <div className="pt-6 border-t border-stone-100">
              <label className="flex items-center cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={profile.isPublic}
                    onChange={(e) => setProfile({ ...profile, isPublic: e.target.checked })}
                  />
                  <div className={`block w-14 h-8 rounded-full transition-colors ${profile.isPublic ? 'bg-stone-900' : 'bg-stone-200'}`}></div>
                  <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${profile.isPublic ? 'translate-x-6' : 'translate-x-0'}`}></div>
                </div>
                <div className="ml-4">
                  <span className="text-sm font-medium text-stone-900">Public Profile</span>
                  <p className="text-xs text-stone-500">When enabled, other alumni can see your profile in the directory.</p>
                </div>
              </label>
            </div>
          </div>

          <div className="bg-stone-50 px-8 py-6 flex items-center justify-between border-t border-stone-200">
            <div className="flex items-center space-x-2">
              {success && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center text-emerald-600 text-sm font-medium"
                >
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Profile updated successfully
                </motion.div>
              )}
            </div>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center space-x-2 px-8 py-3 bg-stone-900 text-white rounded-xl font-medium hover:bg-stone-800 transition-all disabled:opacity-50 shadow-lg shadow-stone-900/10"
            >
              {saving ? (
                <div className="w-5 h-5 border-2 border-stone-400 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Profile</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  );
}
