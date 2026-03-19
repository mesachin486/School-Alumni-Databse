import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, User as UserIcon, Linkedin, MapPin, Briefcase, GraduationCap } from 'lucide-react';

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

export default function Home() {
  const [alumni, setAlumni] = useState<AlumniProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBatch, setSelectedBatch] = useState<string>('all');

  useEffect(() => {
    const q = query(
      collection(db, 'alumni'),
      where('isPublic', '==', true),
      orderBy('batchYear', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alumniData = snapshot.docs.map(doc => doc.data() as AlumniProfile);
      setAlumni(alumniData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'alumni');
    });

    return () => unsubscribe();
  }, []);

  const filteredAlumni = alumni.filter(person => {
    const matchesSearch = 
      person.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      person.profession?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      person.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      person.city?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesBatch = selectedBatch === 'all' || person.batchYear.toString() === selectedBatch;
    
    return matchesSearch && matchesBatch;
  });

  const batchYears = Array.from(new Set(alumni.map(a => Number(a.batchYear)))).sort((a, b) => Number(b) - Number(a));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-serif font-medium text-stone-900">Alumni Directory</h2>
          <p className="text-stone-500">Discover and connect with fellow Jaipuria Vidyalaya graduates.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              placeholder="Search by name, role, city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all text-sm"
            />
          </div>
          <div className="relative sm:w-40">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <select
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all text-sm appearance-none"
            >
              <option value="all">All Batches</option>
              {batchYears.map(year => (
                <option key={year} value={year.toString()}>Class of {year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-64 bg-stone-100 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : filteredAlumni.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredAlumni.map((person) => (
              <motion.div
                key={person.uid}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group bg-white rounded-2xl border border-stone-200 p-6 hover:shadow-xl hover:shadow-stone-200/50 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 bg-stone-50 rounded-xl flex items-center justify-center border border-stone-100 group-hover:bg-stone-900 group-hover:text-white transition-colors duration-300">
                    <UserIcon className="w-7 h-7" />
                  </div>
                  <div className="px-3 py-1 bg-stone-100 text-stone-600 rounded-full text-[10px] font-bold uppercase tracking-wider">
                    Class of {person.batchYear}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-serif font-medium text-stone-900 group-hover:text-stone-700 transition-colors">
                      {person.name}
                    </h3>
                    <div className="flex items-center text-stone-500 text-sm mt-1">
                      <Briefcase className="w-3.5 h-3.5 mr-1.5" />
                      <span>{person.profession || 'Alumnus'} {person.company ? `@ ${person.company}` : ''}</span>
                    </div>
                  </div>

                  {person.bio && (
                    <p className="text-stone-600 text-sm line-clamp-2 leading-relaxed italic">
                      "{person.bio}"
                    </p>
                  )}

                  <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                    <div className="flex items-center text-stone-400 text-xs">
                      <MapPin className="w-3 h-3 mr-1" />
                      <span>{person.city || 'Location N/A'}</span>
                    </div>
                    {person.linkedIn && (
                      <a
                        href={person.linkedIn}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 bg-stone-50 text-stone-400 hover:text-[#0077b5] hover:bg-[#0077b5]/5 rounded-lg transition-all"
                      >
                        <Linkedin className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-stone-200">
          <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-stone-300" />
          </div>
          <h3 className="text-xl font-serif font-medium text-stone-900">No alumni found</h3>
          <p className="text-stone-500 mt-2">Try adjusting your search or filter criteria.</p>
        </div>
      )}
    </motion.div>
  );
}
