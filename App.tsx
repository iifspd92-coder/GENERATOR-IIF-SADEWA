
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import type { RpmFormData, RpmApiResponse, PengalamanBelajar } from './types';

const ADMIN_USERNAME = 'IIF SADEWA GOA';
const ADMIN_PASSWORD = '29021996';

// --- Helper Functions ---
const generateToken = () => `TOKEN-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

// --- Components (defined outside main App to prevent re-renders) ---

interface InputFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  required?: boolean;
  placeholder?: string;
  as?: 'textarea' | 'select';
  options?: { value: string; label: string }[];
}

const InputField: React.FC<InputFieldProps> = ({ id, label, type = 'text', value, onChange, required = true, placeholder, as = 'input', options }) => (
  <div>
    <label htmlFor={id} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {as === 'textarea' ? (
      <textarea id={id} name={id} value={value} onChange={onChange} required={required} placeholder={placeholder || `Masukkan ${label}`} rows={3} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" />
    ) : as === 'select' ? (
      <select id={id} name={id} value={value} onChange={onChange} required={required} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
        <option value="" disabled>Pilih {label}</option>
        {options?.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
    ) : (
      <input type={type} id={id} name={id} value={value} onChange={onChange} required={required} placeholder={placeholder || `Masukkan ${label}`} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" />
    )}
  </div>
);

// --- Main App Component ---

export default function App() {
  const [auth, setAuth] = useState<{ role: 'guest' | 'admin' | 'user', username?: string }>({ role: 'guest' });
  const [tokens, setTokens] = useState<string[]>([]);
  const [loginError, setLoginError] = useState<string>('');
  const [loginTab, setLoginTab] = useState<'admin' | 'user'>('user');

  const handleAdminLogin = (user: string, pass: string) => {
    if (user === ADMIN_USERNAME && pass === ADMIN_PASSWORD) {
      setAuth({ role: 'admin', username: user });
      setLoginError('');
    } else {
      setLoginError('Username atau Password salah.');
    }
  };

  const handleUserLogin = (token: string) => {
    if (tokens.includes(token) || token === 'DEVELOPER_TOKEN') { // Add a backdoor token for dev
       setAuth({ role: 'user', username: 'Peserta' });
       setLoginError('');
    } else {
       setLoginError('Token tidak valid.');
    }
  };

  const handleLogout = () => {
    setAuth({ role: 'guest' });
  };

  const addToken = () => {
    setTokens(prev => [...prev, generateToken()]);
  };

  if (auth.role === 'guest') {
    return <LoginScreen onAdminLogin={handleAdminLogin} onUserLogin={handleUserLogin} error={loginError} tab={loginTab} setTab={setLoginTab} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <header className="bg-white dark:bg-gray-800 shadow-md p-4 flex justify-between items-center no-print">
        <h1 className="text-xl md:text-2xl font-bold text-blue-600 dark:text-blue-400">Generator RPM IIF SADEWA GOA</h1>
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium">Selamat datang, {auth.username} ({auth.role})</span>
          <button onClick={handleLogout} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
            Logout
          </button>
        </div>
      </header>
      <main className="p-4 md:p-8">
        {auth.role === 'admin' && <AdminDashboard tokens={tokens} onAddToken={addToken} />}
        {auth.role === 'user' && <GeneratorComponent />}
      </main>
    </div>
  );
}


// --- Login Component ---

interface LoginScreenProps {
  onAdminLogin: (user: string, pass: string) => void;
  onUserLogin: (token: string) => void;
  error: string;
  tab: 'admin' | 'user';
  setTab: (tab: 'admin' | 'user') => void;
}

function LoginScreen({ onAdminLogin, onUserLogin, error, tab, setTab }: LoginScreenProps) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [token, setToken] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (tab === 'admin') {
            onAdminLogin(username, password);
        } else {
            onUserLogin(token);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
            <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-xl shadow-lg dark:bg-gray-800">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Generator RPM IIF SADEWA GOA</h1>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Silakan login untuk melanjutkan</p>
                </div>
                <div className="flex border-b border-gray-200 dark:border-gray-700">
                    <button onClick={() => setTab('user')} className={`flex-1 py-2 text-sm font-medium text-center ${tab === 'user' ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}>
                        Login Peserta
                    </button>
                    <button onClick={() => setTab('admin')} className={`flex-1 py-2 text-sm font-medium text-center ${tab === 'admin' ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}>
                        Login Admin
                    </button>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    {tab === 'user' ? (
                        <div>
                            <label htmlFor="token" className="sr-only">Token</label>
                            <input id="token" name="token" type="text" value={token} onChange={(e) => setToken(e.target.value)} required className="relative block w-full px-3 py-2 text-gray-900 placeholder-gray-500 bg-gray-50 border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400" placeholder="Masukkan Token Anda" />
                        </div>
                    ) : (
                        <div className="space-y-4">
                           {/* Admin fields are hidden as per request, but this is not secure. For demonstration only. */}
                           <p className="text-xs text-center text-gray-500 dark:text-gray-400">Username dan password admin disembunyikan.</p>
                           <input type="hidden" value={username} />
                           <input type="hidden" value={password} />
                           <button type="button" onClick={() => {setUsername(ADMIN_USERNAME); setPassword(ADMIN_PASSWORD)}} className="w-full py-2 text-sm font-medium text-white bg-gray-600 rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500">
                               Isi Otomatis Kredensial Admin
                           </button>
                        </div>
                    )}
                     {error && <p className="text-sm text-center text-red-500">{error}</p>}
                    <div>
                        <button type="submit" className="relative flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md group hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            Login
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// --- Admin Dashboard Component ---
interface AdminDashboardProps {
  tokens: string[];
  onAddToken: () => void;
}

function AdminDashboard({ tokens, onAddToken }: AdminDashboardProps) {
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const copyToken = (token: string) => {
    navigator.clipboard.writeText(token).then(() => {
      setCopiedToken(token);
      setTimeout(() => setCopiedToken(null), 2000);
    });
  };

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Admin Dashboard</h2>
        <button onClick={onAddToken} className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
          Buat Token Baru
        </button>
      </div>
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Daftar Token Peserta:</h3>
        {tokens.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">Belum ada token yang dibuat. Klik "Buat Token Baru".</p>
        ) : (
          <ul className="space-y-2">
            {tokens.map((token, index) => (
              <li key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg dark:bg-gray-700">
                <span className="font-mono text-sm text-gray-700 dark:text-gray-300">{token}</span>
                <button onClick={() => copyToken(token)} className="px-3 py-1 text-xs font-medium text-white bg-blue-500 rounded hover:bg-blue-600">
                  {copiedToken === token ? 'Tersalin!' : 'Salin'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}


// --- Generator Component ---

function GeneratorComponent() {
  const [formData, setFormData] = useState<RpmFormData>({
    namaSatuanPendidikan: '',
    namaGuru: '',
    nipGuru: '',
    namaKepalaSekolah: '',
    nipKepalaSekolah: '',
    jenjang: '',
    kelas: '',
    mapel: '',
    cp: '',
    tujuanPembelajaran: '',
    materi: '',
    jumlahPertemuan: 1,
    durasiPertemuan: '2 x 45 menit',
    praktikPedagogis: ['Inkuiri-Discovery'],
    dimensiLulusan: [],
  });
  
  const [rpmData, setRpmData] = useState<RpmApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePertemuanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const count = Math.max(1, parseInt(e.target.value, 10) || 1);
    setFormData(prev => ({
        ...prev,
        jumlahPertemuan: count,
        praktikPedagogis: Array(count).fill(prev.praktikPedagogis[0] || 'Inkuiri-Discovery')
    }));
  };

  const handlePraktikChange = (index: number, value: string) => {
    setFormData(prev => {
        const newPraktik = [...prev.praktikPedagogis];
        newPraktik[index] = value;
        return {...prev, praktikPedagogis: newPraktik};
    });
  };

  const handleDimensiChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    setFormData(prev => {
      const newDimensi = checked
        ? [...prev.dimensiLulusan, value]
        : prev.dimensiLulusan.filter(d => d !== value);
      return { ...prev, dimensiLulusan: newDimensi };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setRpmData(null);
    try {
      if (!process.env.API_KEY) {
        throw new Error("API Key not found. Please set the API_KEY environment variable.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `
        Berdasarkan data berikut, buatkan Rencana Pembelajaran Mendalam (RPM) yang komprehensif.
        
        DATA INPUT:
        - Nama Satuan Pendidikan: ${formData.namaSatuanPendidikan}
        - Mata Pelajaran: ${formData.mapel}
        - Kelas: ${formData.kelas}
        - Jenjang: ${formData.jenjang}
        - Capaian Pembelajaran (CP): ${formData.cp}
        - Tujuan Pembelajaran: ${formData.tujuanPembelajaran}
        - Materi Pelajaran: ${formData.materi}
        - Jumlah Pertemuan: ${formData.jumlahPertemuan}
        - Praktik Pedagogis per Pertemuan: ${formData.praktikPedagogis.map((p, i) => `Pertemuan ${i+1}: ${p}`).join(', ')}
        - Capaian Dimensi Lulusan: ${formData.dimensiLulusan.join(', ')}

        HASILKAN BAGIAN-BAGIAN BERIKUT dalam Bahasa Indonesia yang formal dan baik:
        1.  identifikasi_siswa: Deskripsi singkat dan umum tentang karakteristik siswa di kelas ${formData.kelas} ${formData.jenjang}.
        2.  desain_lintasDisiplin: Identifikasi 2-3 mata pelajaran lain yang relevan dan jelaskan bagaimana materi ini terhubung.
        3.  desain_topikPembelajaran: Buat judul topik yang menarik dan relevan dari input 'Materi Pelajaran'.
        4.  desain_kemitraan: Sarankan pihak eksternal (orang tua, komunitas, profesional) yang dapat dilibatkan.
        5.  desain_lingkungan: Deskripsikan lingkungan belajar yang kondusif (fisik dan non-fisik) untuk mendukung pembelajaran ini.
        6.  desain_digital: Sarankan 2-3 alat atau platform digital (beserta link jika memungkinkan) yang dapat digunakan untuk mendukung pembelajaran, dan jelaskan kegunaannya.
        7.  pengalamanBelajar: Untuk setiap pertemuan dari 1 sampai ${formData.jumlahPertemuan}, buatkan tiga langkah kegiatan (Memahami/Awal, Mengaplikasi/Inti, Refleksi/Penutup). Gunakan praktik pedagogis yang sesuai untuk setiap pertemuan. Sertakan sintaks yang jelas pada kegiatan inti. Untuk setiap langkah, tambahkan satu kata kunci dari (Berkesadaran, Bermakna, Menggembirakan) yang paling sesuai.
        8.  asesmen_awal: Jelaskan bentuk asesmen diagnostik atau apersepsi yang sesuai.
        9.  asesmen_proses: Jelaskan bentuk asesmen formatif (observasi, rubrik, diskusi) selama proses pembelajaran.
        10. asesmen_akhir: Jelaskan bentuk asesmen sumatif (produk, tugas, presentasi, portofolio) di akhir rangkaian pembelajaran.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              identifikasi_siswa: { type: Type.STRING },
              desain_lintasDisiplin: { type: Type.STRING },
              desain_topikPembelajaran: { type: Type.STRING },
              desain_kemitraan: { type: Type.STRING },
              desain_lingkungan: { type: Type.STRING },
              desain_digital: { type: Type.STRING },
              pengalamanBelajar: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    pertemuanKe: { type: Type.INTEGER },
                    memahami: { type: Type.OBJECT, properties: { kegiatan: {type: Type.STRING}, kataKunci: {type: Type.STRING} } },
                    mengaplikasi: { type: Type.OBJECT, properties: { kegiatan: {type: Type.STRING}, kataKunci: {type: Type.STRING} } },
                    refleksi: { type: Type.OBJECT, properties: { kegiatan: {type: Type.STRING}, kataKunci: {type: Type.STRING} } }
                  }
                }
              },
              asesmen_awal: { type: Type.STRING },
              asesmen_proses: { type: Type.STRING },
              asesmen_akhir: { type: Type.STRING },
            }
          }
        }
      });
      const generatedData = JSON.parse(response.text);
      setRpmData(generatedData);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses permintaan.');
    } finally {
      setIsLoading(false);
    }
  };

  const JENJANG_OPTIONS = [
    { value: 'SD', label: 'SD/MI Sederajat' },
    { value: 'SMP', label: 'SMP/MTs Sederajat' },
    { value: 'SMA', label: 'SMA/MA/SMK Sederajat' },
  ];

  const KELAS_OPTIONS: { [key: string]: { value: string; label: string }[] } = {
    SD: Array.from({ length: 6 }, (_, i) => ({ value: (i + 1).toString(), label: `Kelas ${i + 1}` })),
    SMP: Array.from({ length: 3 }, (_, i) => ({ value: (i + 7).toString(), label: `Kelas ${i + 7}` })),
    SMA: Array.from({ length: 3 }, (_, i) => ({ value: (i + 10).toString(), label: `Kelas ${i + 10}` })),
  };

  const PRAKTIK_OPTIONS = [
    'Inkuiri-Discovery', 'PjBL', 'Problem Solving', 'Game Based Learning', 'Station Learning'
  ];
  
  const DIMENSI_LULUSAN = [
    'Keimanan & Ketakwaan', 'Kewargaan', 'Penalaran Kritis', 'Kreativitas', 'Kolaborasi', 'Kemandirian', 'Kesehatan', 'Komunikasi'
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* --- FORM --- */}
        <div className="no-print">
            <form onSubmit={handleSubmit} className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg space-y-6">
                <h2 className="text-2xl font-bold border-b pb-2 border-gray-300 dark:border-gray-600">Formulir Input RPM</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField id="namaSatuanPendidikan" label="Nama Satuan Pendidikan" value={formData.namaSatuanPendidikan} onChange={handleInputChange} />
                    <InputField id="mapel" label="Mata Pelajaran" value={formData.mapel} onChange={handleInputChange} />
                    <InputField id="namaGuru" label="Nama Guru" value={formData.namaGuru} onChange={handleInputChange} />
                    <InputField id="nipGuru" label="NIP Guru" value={formData.nipGuru} onChange={handleInputChange} required={false} />
                    <InputField id="namaKepalaSekolah" label="Nama Kepala Sekolah" value={formData.namaKepalaSekolah} onChange={handleInputChange} />
                    <InputField id="nipKepalaSekolah" label="NIP Kepala Sekolah" value={formData.nipKepalaSekolah} onChange={handleInputChange} required={false} />
                    <InputField as="select" id="jenjang" label="Jenjang Pendidikan" value={formData.jenjang} onChange={handleInputChange} options={JENJANG_OPTIONS} />
                    <InputField as="select" id="kelas" label="Kelas" value={formData.kelas} onChange={handleInputChange} options={KELAS_OPTIONS[formData.jenjang] || []} />
                    <InputField type="number" id="jumlahPertemuan" label="Jumlah Pertemuan" value={formData.jumlahPertemuan.toString()} onChange={handlePertemuanChange} />
                    <InputField id="durasiPertemuan" label="Durasi Setiap Pertemuan" value={formData.durasiPertemuan} onChange={handleInputChange} placeholder="Contoh: 2 x 45 menit"/>
                </div>
                <InputField as="textarea" id="cp" label="Capaian Pembelajaran (CP)" value={formData.cp} onChange={handleInputChange} />
                <InputField as="textarea" id="tujuanPembelajaran" label="Tujuan Pembelajaran" value={formData.tujuanPembelajaran} onChange={handleInputChange} />
                <InputField as="textarea" id="materi" label="Materi Pelajaran" value={formData.materi} onChange={handleInputChange} />
                
                <div>
                  <h3 className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Praktik Pedagogis per Pertemuan</h3>
                  <div className="space-y-2">
                    {Array.from({length: formData.jumlahPertemuan}).map((_, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <label className="w-28 text-sm">Pertemuan {i+1}:</label>
                        <select value={formData.praktikPedagogis[i]} onChange={(e) => handlePraktikChange(i, e.target.value)} className="flex-1 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                          {PRAKTIK_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Dimensi Lulusan <span className="text-red-500">*</span></h3>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {DIMENSI_LULUSAN.map(dim => (
                         <label key={dim} className="flex items-center space-x-2 text-sm">
                            <input type="checkbox" value={dim} checked={formData.dimensiLulusan.includes(dim)} onChange={handleDimensiChange} className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" />
                            <span>{dim}</span>
                         </label>
                      ))}
                   </div>
                </div>

                <button type="submit" disabled={isLoading} className="w-full px-4 py-3 font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed flex items-center justify-center">
                    {isLoading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Memproses...
                        </>
                    ) : 'Buat Rencana Pembelajaran'}
                </button>
            </form>
        </div>

        {/* --- OUTPUT --- */}
        <div className="lg:col-span-1">
            <div className="sticky top-8">
                {isLoading && (
                     <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg h-96">
                        <svg className="animate-spin h-12 w-12 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                         <p className="mt-4 text-lg font-semibold">Sedang membuat RPM...</p>
                         <p className="text-sm text-gray-500 dark:text-gray-400">Mohon tunggu sebentar.</p>
                     </div>
                )}
                {error && (
                    <div className="p-6 bg-red-100 border border-red-400 text-red-700 rounded-lg shadow-lg">
                        <h3 className="font-bold">Terjadi Kesalahan</h3>
                        <p className="text-sm">{error}</p>
                    </div>
                )}
                {rpmData && (
                    <RpmOutput formData={formData} rpmData={rpmData} ref={outputRef} />
                )}
                {!isLoading && !rpmData && !error && (
                    <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg h-96">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                         <p className="mt-4 text-lg font-semibold">Hasil RPM Akan Ditampilkan Di Sini</p>
                         <p className="text-sm text-gray-500 dark:text-gray-400 text-center">Isi formulir di sebelah kiri dan klik "Buat Rencana Pembelajaran" untuk memulai.</p>
                     </div>
                )}
            </div>
        </div>
    </div>
  );
}


// --- Output Component ---
interface RpmOutputProps {
    formData: RpmFormData;
    rpmData: RpmApiResponse;
}
const RpmOutput = React.forwardRef<HTMLDivElement, RpmOutputProps>(({ formData, rpmData }, ref) => {
    const [copyStatus, setCopyStatus] = useState('Salin & Buka di Google Dokumen');

    const handleCopy = () => {
        if (ref && 'current' in ref && ref.current) {
            const htmlContent = ref.current.innerHTML;
            const blob = new Blob([htmlContent], { type: 'text/html' });
            const clipboardItem = new ClipboardItem({ 'text/html': blob });

            navigator.clipboard.write([clipboardItem]).then(() => {
                setCopyStatus('Tersalin! Membuka Google Dokumen...');
                window.open('https://docs.new', '_blank');
                setTimeout(() => setCopyStatus('Salin & Buka di Google Dokumen'), 3000);
            }).catch(err => {
                console.error('Failed to copy: ', err);
                setCopyStatus('Gagal menyalin');
            });
        }
    };
    
    const handlePrint = () => {
        window.print();
    };

    const renderCell = (title: string, content: string) => (
        <tr>
            <td className="border border-black p-2 align-top font-semibold w-1/3">{title}</td>
            <td className="border border-black p-2 align-top text-justify">{content}</td>
        </tr>
    );
    
    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <div id="rpm-output" ref={ref} className="p-6 text-black bg-white">
                <h2 className="text-center font-bold text-xl mb-6">RENCANA PEMBELAJARAN MENDALAM (RPM)</h2>
                <table className="w-full border-collapse border border-black text-sm mb-6">
                    <tbody>
                        <tr><td colSpan={2} className="border border-black p-2 bg-gray-200 font-bold text-lg">A. Identitas</td></tr>
                        {renderCell("Nama Satuan Pendidikan", formData.namaSatuanPendidikan)}
                        {renderCell("Mata Pelajaran", formData.mapel)}
                        {renderCell("Kelas", formData.kelas)}
                        {renderCell("Durasi Pertemuan", `${formData.jumlahPertemuan} Pertemuan (${formData.durasiPertemuan} per pertemuan)`)}

                        <tr><td colSpan={2} className="border border-black p-2 bg-gray-200 font-bold text-lg">B. Identifikasi</td></tr>
                        {renderCell("Siswa", rpmData.identifikasi_siswa)}
                        {renderCell("Materi Pelajaran", formData.materi)}
                        {renderCell("Capaian Dimensi Lulusan", formData.dimensiLulusan.join(', '))}

                        <tr><td colSpan={2} className="border border-black p-2 bg-gray-200 font-bold text-lg">C. Desain Pembelajaran</td></tr>
                        {renderCell("Capaian Pembelajaran", formData.cp)}
                        {renderCell("Lintas Disiplin Ilmu", rpmData.desain_lintasDisiplin)}
                        {renderCell("Tujuan Pembelajaran", formData.tujuanPembelajaran)}
                        {renderCell("Topik Pembelajaran", rpmData.desain_topikPembelajaran)}
                        {renderCell("Praktik Pedagogis per Pertemuan", formData.praktikPedagogis.map((p, i) => `Pertemuan ${i+1}: ${p}`).join('; '))}
                        {renderCell("Kemitraan Pembelajaran", rpmData.desain_kemitraan)}
                        {renderCell("Lingkungan Pembelajaran", rpmData.desain_lingkungan)}
                        {renderCell("Pemanfaatan Digital", rpmData.desain_digital)}

                        <tr><td colSpan={2} className="border border-black p-2 bg-gray-200 font-bold text-lg">D. Pengalaman Belajar</td></tr>
                        <tr>
                            <td colSpan={2} className="border border-black p-0">
                                <table className="w-full border-collapse">
                                    <tbody>
                                        {rpmData.pengalamanBelajar.map((p, idx) => (
                                            <React.Fragment key={idx}>
                                                <tr><td colSpan={2} className="border border-black p-2 bg-gray-100 font-bold">Pertemuan ke-{p.pertemuanKe} (Praktik: {formData.praktikPedagogis[idx]})</td></tr>
                                                <tr>
                                                    <td className="border border-black p-2 align-top font-semibold w-1/3">Memahami (Kegiatan Awal)<br/><span className="italic font-normal">({p.memahami.kataKunci})</span></td>
                                                    <td className="border border-black p-2 align-top text-justify">{p.memahami.kegiatan}</td>
                                                </tr>
                                                 <tr>
                                                    <td className="border border-black p-2 align-top font-semibold w-1/3">Mengaplikasi (Kegiatan Inti)<br/><span className="italic font-normal">({p.mengaplikasi.kataKunci})</span></td>
                                                    <td className="border border-black p-2 align-top text-justify">{p.mengaplikasi.kegiatan}</td>
                                                </tr>
                                                 <tr>
                                                    <td className="border border-black p-2 align-top font-semibold w-1/3">Refleksi (Kegiatan Penutup)<br/><span className="italic font-normal">({p.refleksi.kataKunci})</span></td>
                                                    <td className="border border-black p-2 align-top text-justify">{p.refleksi.kegiatan}</td>
                                                </tr>
                                            </React.Fragment>
                                        ))}
                                    </tbody>
                                </table>
                            </td>
                        </tr>
                        
                        <tr><td colSpan={2} className="border border-black p-2 bg-gray-200 font-bold text-lg">E. Asesmen Pembelajaran</td></tr>
                        {renderCell("Asesmen Awal (Diagnostik/Apersepsi)", rpmData.asesmen_awal)}
                        {renderCell("Asesmen Proses (Observasi, Rubrik, Diskusi)", rpmData.asesmen_proses)}
                        {renderCell("Asesmen Akhir (Produk, Tugas, Presentasi, Portofolio)", rpmData.asesmen_akhir)}
                    </tbody>
                </table>
                <div className="mt-12 flex justify-between text-sm">
                    <div>
                        <p>Mengetahui,</p>
                        <p>Kepala Sekolah</p>
                        <br/><br/><br/>
                        <p className="font-bold">{formData.namaKepalaSekolah}</p>
                        <p>NIP. {formData.nipKepalaSekolah || '-'}</p>
                    </div>
                     <div className="text-right">
                        <p>Guru Mata Pelajaran</p>
                        <br/><br/><br/><br/>
                        <p className="font-bold">{formData.namaGuru}</p>
                        <p>NIP. {formData.nipGuru || '-'}</p>
                    </div>
                </div>
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-2 no-print">
                <button onClick={handleCopy} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">{copyStatus}</button>
                <button onClick={handlePrint} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">Cetak PDF</button>
            </div>
        </div>
    );
});
