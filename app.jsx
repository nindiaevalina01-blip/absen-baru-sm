import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  onAuthStateChanged, 
  signOut,
  signInAnonymously
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  Timestamp 
} from 'firebase/firestore';
import { 
  UserPlus, 
  Users, 
  LogIn, 
  LogOut, 
  Star, 
  Sun, 
  UserCircle, 
  Camera, 
  Save, 
  ChevronLeft,
  Search,
  AlertCircle
} from 'lucide-react';

/**
 * KONFIGURASI PROYEK BARU:
 * Salin data dari Firebase Console Anda (Project Settings > Web App)
 * ke dalam objek firebaseConfig di bawah ini.
 */

const firebaseConfig = {
  apiKey: "AIzaSyA6pCA-C94JpJXAoBSs0bPV0sebV7XlodM",
  authDomain: "absensi-sekolah-minggu-6895c.firebaseapp.com",
  projectId: "absensi-sekolah-minggu-6895c",
  storageBucket: "absensi-sekolah-minggu-6895c.firebasestorage.app",
  messagingSenderId: "616851196020",
  appId: "1:616851196020:web:ce548a320662fa8ae4a921",
  measurementId: "G-S424TW5DVG"
};

// Inisialisasi variabel Firebase
let app, auth, db;

// Validasi apakah konfigurasi sudah diisi
const isConfigValid = firebaseConfig.apiKey && firebaseConfig.apiKey !== "";

if (isConfigValid) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isConfigValid);
  const [view, setView] = useState('login'); 
  const [selectedClass, setSelectedClass] = useState(null);
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [formData, setFormData] = useState({
    nama: '',
    tempatLahir: '',
    tanggalLahir: '',
    usia: '',
    jenjang: 'Belum Sekolah',
    kategori: 'Bintang',
    foto: null
  });

  const [error, setError] = useState('');

  // Tampilan Error jika API Key Kosong
  if (!isConfigValid) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white p-10 rounded-[3rem] shadow-2xl border border-red-100">
          <div className="bg-red-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
            <AlertCircle size={56} />
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-3">Siapkan Proyek Anda</h2>
          <p className="text-slate-500 mb-8 text-sm">
            Buka file <code className="text-red-500 font-bold">App.jsx</code> dan isi bagian <code className="text-red-500 font-bold">firebaseConfig</code> dengan kunci dari Firebase Console agar portal dapat berfungsi.
          </p>
          <div className="bg-slate-50 p-4 rounded-2xl text-left text-[10px] font-mono text-slate-400 border border-slate-100">
            1. Buka console.firebase.google.com<br/>
            2. Buat Project Baru<br/>
            3. Tambahkan Web App<br/>
            4. Salin 'Config' ke kode ini
          </div>
        </div>
      </div>
    );
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser) setView('dashboard');
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    // Mengambil data murid secara real-time
    const q = query(collection(db, 'murid'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStudents(data);
    }, (err) => {
      console.error("Firestore Error:", err);
    });

    return () => unsubscribe();
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await signInAnonymously(auth);
      setView('dashboard');
    } catch (err) {
      setError('Gagal masuk. Aktifkan "Anonymous Auth" di Firebase Console.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!user) return;
    
    try {
      await addDoc(collection(db, 'murid'), {
        ...formData,
        createdAt: Timestamp.now(),
        absensi: []
      });
      alert("✅ Murid berhasil didaftarkan!");
      setFormData({
        nama: '', tempatLahir: '', tanggalLahir: '', usia: '',
        jenjang: 'Belum Sekolah', kategori: 'Bintang', foto: null
      });
      setView('dashboard');
    } catch (err) {
      alert("Gagal menyimpan. Pastikan Firestore Rules disetel ke 'public' untuk sementara.");
    }
  };

  const handleFotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, foto: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-indigo-50">
      <div className="animate-spin rounded-full h-14 w-14 border-t-4 border-indigo-600 mb-4"></div>
      <p className="text-indigo-600 font-bold animate-pulse">Menyiapkan Portal Baru...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20 selection:bg-indigo-100">
      <header className="bg-indigo-600 text-white p-5 shadow-xl flex justify-between items-center sticky top-0 z-50 rounded-b-[2rem]">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-xl">
            <Users size={24} />
          </div>
          <div>
            <h1 className="font-black text-lg tracking-tight">PORTAL GURU</h1>
            <p className="text-[10px] font-bold uppercase opacity-70 tracking-tighter">Sekolah Minggu Online</p>
          </div>
        </div>
        {user && (
          <button onClick={() => { signOut(auth); setView('login'); }} className="bg-white/10 hover:bg-white/20 p-2 rounded-xl transition-all">
            <LogOut size={20} />
          </button>
        )}
      </header>

      <main className="max-w-2xl mx-auto p-4 mt-4">
        {view === 'login' && (
          <div className="mt-12 bg-white p-10 rounded-[3rem] shadow-2xl border border-slate-100 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center mb-10">
              <div className="bg-indigo-50 w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-6 rotate-6 shadow-inner">
                <LogIn className="text-indigo-600" size={48} />
              </div>
              <h2 className="text-3xl font-black text-slate-800">Mari Melayani</h2>
              <p className="text-slate-400 font-medium mt-2">Masuk ke portal absensi baru Anda</p>
            </div>
            
            <form onSubmit={handleLogin} className="space-y-4">
              {error && <div className="bg-red-50 text-red-500 p-4 rounded-2xl text-sm font-bold border border-red-100 flex items-center gap-2">
                <AlertCircle size={18} /> {error}
              </div>}
              <button type="submit" className="w-full bg-indigo-600 text-white font-black py-5 rounded-[2rem] hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95 text-lg">
                BUKA PORTAL SEKARANG
              </button>
            </form>
          </div>
        )}

        {view === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-10 rounded-[3rem] text-white shadow-2xl shadow-indigo-200 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-150 transition-transform duration-700">
                <Users size={120} />
              </div>
              <h2 className="text-3xl font-black mb-2">Shalom!</h2>
              <p className="opacity-80 font-medium">Data Anda tersimpan aman di Cloud.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => { setSelectedClass('Bintang'); setView('attendance'); }} className="p-8 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all flex flex-col items-center gap-3">
                <div className="bg-amber-100 p-5 rounded-2xl text-amber-600"><Star fill="currentColor" size={32} /></div>
                <span className="font-black text-slate-700">Kelas Bintang</span>
              </button>
              
              <button onClick={() => { setSelectedClass('Cahaya'); setView('attendance'); }} className="p-8 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all flex flex-col items-center gap-3">
                <div className="bg-yellow-100 p-5 rounded-2xl text-yellow-600"><Sun fill="currentColor" size={32} /></div>
                <span className="font-black text-slate-700">Kelas Cahaya</span>
              </button>
            </div>

            <button onClick={() => setView('register')} className="w-full py-6 bg-white border-4 border-dashed border-slate-200 rounded-[2.5rem] flex items-center justify-center gap-4 text-slate-400 font-black hover:border-indigo-400 hover:text-indigo-500 transition-all">
              <UserPlus size={28} /> TAMBAH MURID BARU
            </button>
          </div>
        )}

        {view === 'register' && (
          <div className="bg-white p-8 rounded-[3rem] shadow-2xl border border-slate-50 animate-in slide-in-from-right duration-500">
            <button onClick={() => setView('dashboard')} className="mb-8 flex items-center gap-2 text-slate-400 font-bold hover:text-indigo-600">
              <ChevronLeft size={24} /> Kembali
            </button>
            
            <h2 className="text-3xl font-black mb-10 text-slate-800 tracking-tight">Pendaftaran Murid</h2>
            
            <form onSubmit={handleRegister} className="space-y-6">
              <div className="flex justify-center mb-8">
                <label className="relative group cursor-pointer">
                  <div className="w-32 h-32 rounded-full border-4 border-indigo-50 bg-slate-50 flex items-center justify-center overflow-hidden shadow-inner">
                    {formData.foto ? <img src={formData.foto} className="w-full h-full object-cover" /> : <UserCircle size={80} className="text-slate-200" />}
                  </div>
                  <div className="absolute inset-0 bg-black/20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-white">
                    <Camera size={24} />
                  </div>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFotoUpload} />
                </label>
              </div>

              <input required className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-100 focus:border-indigo-400 outline-none transition font-bold" placeholder="Nama Lengkap" value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} />
              <input required className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-100 focus:border-indigo-400 outline-none transition font-bold" placeholder="Tempat Lahir" value={formData.tempatLahir} onChange={e => setFormData({...formData, tempatLahir: e.target.value})} />
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 ml-2">TANGGAL LAHIR</label>
                  <input required type="date" className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-100 focus:border-indigo-400 outline-none transition font-bold" value={formData.tanggalLahir} onChange={e => setFormData({...formData, tanggalLahir: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 ml-2">USIA</label>
                  <input required type="number" className="w-full p-5 bg-slate-50 rounded-2xl border border-slate-100 focus:border-indigo-400 outline-none transition font-bold" placeholder="Usia" value={formData.usia} onChange={e => setFormData({...formData, usia: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {['Bintang', 'Cahaya', 'Remaja'].map(cat => (
                  <button key={cat} type="button" onClick={() => setFormData({...formData, kategori: cat})} className={`py-4 rounded-2xl border-2 font-black transition-all text-xs ${formData.kategori === cat ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400'}`}>
                    {cat}
                  </button>
                ))}
              </div>

              <button type="submit" className="w-full bg-indigo-600 text-white font-black py-6 rounded-[2.5rem] shadow-xl hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-3">
                <Save size={24} /> SIMPAN DATA
              </button>
            </form>
          </div>
        )}

        {view === 'attendance' && (
          <div className="space-y-6 animate-in slide-in-from-bottom-10 duration-500">
            <div className="flex items-center justify-between">
              <button onClick={() => setView('dashboard')} className="bg-white p-3 rounded-2xl shadow-sm text-slate-400 hover:text-indigo-600">
                <ChevronLeft size={24} />
              </button>
              <div className="bg-indigo-100 text-indigo-600 px-8 py-3 rounded-full font-black text-sm uppercase tracking-widest">
                KELAS {selectedClass}
              </div>
            </div>

            <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
              <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center gap-4">
                <Search size={24} className="text-slate-300" />
                <input placeholder="Cari nama murid..." className="bg-transparent outline-none w-full font-bold text-slate-600" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              
              <div className="max-h-[50vh] overflow-y-auto divide-y divide-slate-50">
                {students.filter(s => s.kategori === selectedClass && s.nama.toLowerCase().includes(searchQuery.toLowerCase())).map(student => (
                  <div key={student.id} className="p-6 flex items-center justify-between hover:bg-indigo-50/30 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 overflow-hidden border border-slate-200">
                        {student.foto ? <img src={student.foto} className="w-full h-full object-cover" /> : <UserCircle size={40} className="text-slate-200 m-auto mt-2" />}
                      </div>
                      <div>
                        <p className="font-black text-slate-800 leading-tight">{student.nama}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{student.jenjang}</p>
                      </div>
                    </div>
                    <button className="bg-green-600 text-white px-6 py-3 rounded-2xl font-black text-xs shadow-lg shadow-green-100 active:scale-90 transition-transform">
                      HADIR
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
