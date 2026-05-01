import React, { useState, useEffect } from 'react';
import { 
  User, 
  Search, 
  Plus, 
  ChevronRight,
  MoreVertical,
  X,
  Printer,
  Save,
  Trash2,
  Calendar as CalendarIcon,
  ChevronLeft,
  Settings,
  Image as ImageIcon,
  Activity,
  FileText,
  Clock,
  FlaskConical,
  Stethoscope,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Constants & Styles ---
// Windows Classic Color Palette
const COLORS = {
  bg: '#D4D0C8', // Windows Silver
  borderLight: '#FFFFFF',
  borderDark: '#808080',
  headerBlue: '#000080',
  gridHeader: '#C0C0C0',
  highlight: '#E8F1FF',
};

// --- Types ---
interface Patient {
  id: string;
  name: string;
  chartNo: string;
  dept: string;
  time: string;
  status: string;
  age: string;
  gender: string;
  regDate: string; // YYYY-MM-DD
  birthDate?: string;
  guardian?: string;
  contact?: string;
  bloodType?: string;
  height?: string;
  weight?: string;
  address?: string;
}

const STORAGE_KEYS = {
  PATIENTS: 'winmed_patients_v2',
  DATA: 'winmed_patient_data_v2',
  HISTORY: 'winmed_past_history_v2'
};

const INITIAL_PATIENTS: Patient[] = [];

// --- Components ---

interface WinButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  key?: React.Key;
}

const USERS = [
  { id: 'cardio_dr', pw: 'doctor123!!', name: '순환기내과' },
  { id: 'ped_dr', pw: 'doctor123!!', name: '소아청소년과' },
  { id: 'nurse_onoff', pw: 'nurse123!!', name: '로비 간호사' },
];

const WinButton = ({ children, className = "", onClick, type = "button" }: WinButtonProps & { type?: "button" | "submit" | "reset" }) => (
  <button 
    type={type}
    onClick={onClick}
    className={`bg-[#D4D0C8] border-t-2 border-l-2 border-white border-b-2 border-r-2 border-[#808080] active:border-t-[#808080] active:border-l-[#808080] active:border-b-white active:border-r-white text-[11px] font-bold text-black flex items-center justify-center gap-1 active:translate-x-[1px] active:translate-y-[1px] ${className}`}
  >
    {children}
  </button>
);

interface TabButtonProps {
  active: boolean;
  label: string;
  onClick: () => void;
  key?: React.Key;
}

const TabButton = ({ active, label, onClick }: TabButtonProps) => (
  <button
    onClick={onClick}
    className={`px-4 py-1 text-[11px] font-bold border-t-2 border-l-2 border-r-2 rounded-t-sm transition-all
      ${active 
        ? 'bg-[#D4D0C8] border-white border-b-transparent -mb-[2px] z-10' 
        : 'bg-[#B0B0B0] border-[#808080] border-b-[#808080] text-gray-700 hover:bg-[#C0C0C0]'
      }`}
  >
    {label}
  </button>
);

const GridTable = ({ headers, rows, className = "" }: { headers: string[], rows: any[][], className?: string }) => (
  <div className={`overflow-auto bg-white border border-[#808080] ${className}`}>
    <table className="w-full text-[11px] border-collapse">
      <thead className="sticky top-0 bg-[#D4D0C8] z-20">
        <tr>
          {headers.map((h, i) => (
            <th key={i} className="border border-[#808080] px-1 py-0.5 text-left font-bold shadow-[inset_1px_1px_0px_white,inset_-1px_-1px_0px_#808080]">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className={i % 2 === 1 ? 'bg-[#F0F0F0]' : 'bg-white'}>
            {row.map((cell, j) => (
              <td key={j} className="border border-[#E0E0E0] px-1 py-0.5 leading-tight">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<typeof USERS[0] | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginForm, setLoginForm] = useState({ id: '', pw: '' });
  const [loginError, setLoginError] = useState('');

  // 자동로그인 확인
  useEffect(() => {
    const savedUser = localStorage.getItem('nix_auto_login_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        const validUser = USERS.find(u => u.id === user.id);
        if (validUser) {
          setCurrentUser(validUser);
          setIsLoggedIn(true);
        }
      } catch (e) {
        localStorage.removeItem('nix_auto_login_user');
      }
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = USERS.find(u => u.id === loginForm.id && u.pw === loginForm.pw);
    if (user) {
      setCurrentUser(user);
      setIsLoggedIn(true);
      if (rememberMe) {
        localStorage.setItem('nix_auto_login_user', JSON.stringify({ id: user.id }));
      }
    } else {
      setLoginError('아이디 또는 비밀번호가 잘못되었습니다.');
    }
  };

  // 실시간 날짜 및 시간
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const timeStr = now.toLocaleTimeString('ko-KR', { hour12: false });
  const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const [topTab, setTopTab] = useState('신상');
  const [midTab, setMidTab] = useState('Chart');
  const [rightTab, setRightTab] = useState('대기');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(dateStr);
  const [isSaved, setIsSaved] = useState(false);

  // Persistence logic
  const [waitingList, setWaitingList] = useState<Patient[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PATIENTS);
    return saved ? JSON.parse(saved) : INITIAL_PATIENTS;
  });

  const [patientData, setPatientData] = useState<{ [key: string]: { diagnosis: any[], left: any[], chart: any[], remark: string, memo: string } }>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DATA);
    return saved ? JSON.parse(saved) : {};
  });

  const [pastHistoryData, setPastHistoryData] = useState<{ [key: string]: any[] }>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(waitingList));
  }, [waitingList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(patientData));
  }, [patientData]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(pastHistoryData));
  }, [pastHistoryData]);

  const [selectedPatientId, setSelectedPatientId] = useState<string>(waitingList[0]?.id || '');
  const [isNewPatientModalOpen, setIsNewPatientModalOpen] = useState(false);
  const [newPatient, setNewPatient] = useState({ 
    name: '', age: '', gender: '남', birthDate: '', guardian: '', contact: '', bloodType: 'A', height: '', weight: '', address: ''
  });

  const selectedPatient = waitingList.find(p => p.id === selectedPatientId);

  const currentData = (selectedPatientId && patientData[selectedPatientId]) ? patientData[selectedPatientId] : {
    diagnosis: [],
    left: [],
    chart: [],
    remark: '',
    memo: ''
  };

  const currentHistory = (selectedPatientId && pastHistoryData[selectedPatientId]) ? pastHistoryData[selectedPatientId] : [];

  // Filtering Logic
  const filteredPatients = waitingList.filter(p => {
    const matchSearch = p.name.includes(searchTerm) || p.chartNo.includes(searchTerm);
    const matchDate = p.regDate === selectedDate;
    
    let matchTab = false;
    if (rightTab === '진료') {
        matchTab = p.id === selectedPatientId;
    } else if (rightTab === '대기') {
        // 대기 탭: 현재 선택된 환자를 제외한 모든 대기 환자
        matchTab = p.id !== selectedPatientId && p.status === '대기';
    } else if (rightTab === '퇴원') {
        matchTab = p.status === '퇴원';
    } else if (rightTab === '예약') {
        matchTab = p.status === '예약';
    }

    return matchSearch && matchDate && matchTab;
  });

  // 단축키 핸들러
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 브라우저 기본 F키 기능 막기 (일부)
      if (['F1', 'F2', 'F3', 'F5', 'F6', 'F7', 'F8', 'F10', 'F11', 'F12'].includes(e.key)) {
        e.preventDefault();
      }

      switch (e.key) {
        case 'F1': setTopTab('신상'); break;
        case 'F2': setRightTab('예약'); break;
        case 'F3': alert('집계 기능이 실행되었습니다.'); break;
        case 'F5': setRightTab('대기'); break;
        case 'F6': alert('화상 진료 기능이 실행되었습니다.'); break;
        case 'F7': setIsNewPatientModalOpen(true); break;
        case 'F8': alert('백신 내역을 확인합니다.'); break;
        case 'F10': setTopTab('기초검사'); break;
        case 'F11': setTopTab('안과검사'); break;
        case 'F12': if(confirm('전체 삭제하시겠습니까?')) setWaitingList([]); break;
        case 'Insert': alert('진료 기록이 저장되었습니다.'); break;
        case 'Escape': if(confirm('프로그램을 종료하시겠습니까?')) window.close(); break;
        default: break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [waitingList.length, newPatient]);

  const handleSave = () => {
    setIsSaved(true);
    alert('진료 기록이 성공적으로 저장되었습니다.');
  };

  const handleOrder = () => {
    if (!selectedPatientId) {
      alert('퇴원 처리할 환자를 선택해주세요.');
      return;
    }
    
    if (!isSaved) {
      if (!confirm('진료 기록이 아직 저장되지 않았습니다.\n저장 처리 후 처방 지시를 진행하시겠습니까?')) {
        return;
      }
    }
    
    setWaitingList(prev => prev.map(p => 
      p.id === selectedPatientId ? { ...p, status: '퇴원' } : p
    ));
    
    const name = selectedPatient?.name || '환자';
    setRightTab('퇴원');
    alert(`${name} 환자의 처방 지시가 완료되어 퇴원 처리되었습니다.`);
    setIsSaved(false);
    setSelectedPatientId(''); // Clear selection after discharge to reflect Examination tab changes
  };

  const handleAddPatient = () => {
    if (!newPatient.name) return;
    const pid = String(Date.now());
    const patient: Patient = {
      id: pid,
      name: newPatient.name,
      chartNo: `${waitingList.length + 1}CH`,
      dept: '내과',
      time: now.toLocaleTimeString('ko-KR', { hour12: false }),
      status: '대기',
      regDate: selectedDate,
      age: newPatient.age,
      gender: newPatient.gender,
      birthDate: newPatient.birthDate,
      guardian: newPatient.guardian,
      contact: newPatient.contact,
      bloodType: newPatient.bloodType,
      height: newPatient.height,
      weight: newPatient.weight,
      address: newPatient.address,
    };
    setWaitingList(prev => [...prev, patient]);
    setPatientData(prev => ({
      ...prev,
      [pid]: {
        diagnosis: [],
        left: [],
        chart: [{ code: '', content: dateStr, dos: '', day: '', usage: '', c: '' }],
        remark: '',
        memo: ''
      }
    }));
    setPastHistoryData(prev => ({
      ...prev,
      [pid]: []
    }));
    setSelectedPatientId(pid);
    setNewPatient({ 
      name: '', age: '', gender: '남', birthDate: '', guardian: '', contact: '', bloodType: 'A', height: '', weight: '', address: ''
    });
    setIsNewPatientModalOpen(false);
  };

  return (
    <>
      <AnimatePresence>
        {!isLoggedIn && (
          <div className="fixed inset-0 z-[999] bg-[#008080] flex items-center justify-center font-sans overflow-hidden">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-[380px] bg-[#D4D0C8] border-t-2 border-l-2 border-white border-b-2 border-r-2 border-black p-1 shadow-2xl"
            >
              <div className="bg-[#000080] text-white flex items-center justify-between px-2 py-1 mb-4 select-none">
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 bg-red-600 rounded-full flex items-center justify-center text-[8px] font-bold border border-white uppercase">N</div>
                  <span className="text-[12px] font-bold">NixPenChart (포인트닉스) - 로그인</span>
                </div>
                <div className="flex gap-1">
                  <button className="w-4 h-4 bg-[#D4D0C8] border border-white text-black text-[10px] flex items-center justify-center font-bold">×</button>
                </div>
              </div>

              <form onSubmit={handleLogin} className="px-8 py-2 space-y-4">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-white border-inset border-2 border-gray-400 flex items-center justify-center shadow-inner">
                    <Lock className="w-8 h-8 text-blue-900" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[12px] font-bold text-[#000080]">System Access Control</p>
                    <p className="text-[10px] font-medium leading-tight text-gray-700">
                      사용자 아이디와 비밀번호를 입력하여<br />
                      NixPenChart 시스템에 로그인해 주십시오.
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-2 bg-white/30 p-4 border border-[#808080]">
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] font-bold w-20">아이디(U):</label>
                    <input 
                      type="text" 
                      autoFocus
                      className="flex-1 bg-white border-b-2 border-r-2 border-white border-t-2 border-l-2 border-[#808080] px-2 h-7 text-[12px] outline-none font-medium shadow-inner"
                      value={loginForm.id}
                      onChange={e => setLoginForm(prev => ({ ...prev, id: e.target.value }))}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] font-bold w-20">비밀번호(P):</label>
                    <input 
                      type="password" 
                      className="flex-1 bg-white border-b-2 border-r-2 border-white border-t-2 border-l-2 border-[#808080] px-2 h-7 text-[12px] outline-none font-medium shadow-inner"
                      value={loginForm.pw}
                      onChange={e => setLoginForm(prev => ({ ...prev, pw: e.target.value }))}
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <div className="w-20"></div>
                    <label className="flex items-center gap-1 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        className="w-3 h-3 accent-blue-800"
                        checked={rememberMe}
                        onChange={e => setRememberMe(e.target.checked)}
                      />
                      <span className="text-[10px] font-bold text-gray-700 group-hover:text-blue-900">자동로그인(A)</span>
                    </label>
                  </div>
                </div>

                {loginError && (
                  <motion.p 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-700 text-[10px] font-bold text-center mt-2 p-1 border border-red-200 bg-red-50"
                  >
                    {loginError}
                  </motion.p>
                )}

                <div className="flex justify-end gap-2 pt-4">
                  <WinButton type="submit" className="w-[90px] h-[28px] !text-[12px]">로그인(L)</WinButton>
                  <WinButton onClick={() => setLoginForm({ id: '', pw: '' })} className="w-[90px] h-[28px] !text-[12px]">초기화(R)</WinButton>
                </div>
              </form>

              <div className="mt-6 pt-1 border-t border-white px-2 pb-1 flex justify-between items-center bg-gray-100/50">
                 <p className="text-[9px] text-gray-500 font-mono tracking-tighter">NixPenChart v4.0.26 / Built by AI Studio</p>
                 <p className="text-[9px] text-blue-900 font-bold italic">PRO-MED</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex flex-col h-screen bg-[#D4D0C8] font-sans text-black select-none overflow-hidden relative">
      
      {/* 신환 등록 모달 (Windows Style) */}
      <AnimatePresence>
        {isNewPatientModalOpen && (
          <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/20">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#D4D0C8] border-2 border-white shadow-[2px_2px_10px_rgba(0,0,0,0.5)] w-[550px] min-h-[450px]"
            >
              <div className="bg-[#000080] text-white flex items-center justify-between px-2 py-1">
                <span className="text-[12px] font-bold">신환 접수 등록</span>
                <button onClick={() => setIsNewPatientModalOpen(false)} className="w-5 h-5 bg-[#D4D0C8] border border-white text-black text-[12px] flex items-center justify-center font-bold">×</button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-x-6 gap-y-3 font-medium">
                  <div className="flex items-center gap-2 text-[12px] font-bold">
                    <span className="w-16">성 명:</span>
                    <input 
                      className="flex-1 border-2 border-[#808080] border-t-white border-l-white bg-white outline-none px-2 h-7"
                      value={newPatient.name}
                      onChange={e => setNewPatient({...newPatient, name: e.target.value})}
                    />
                  </div>
                  <div className="flex items-center gap-2 text-[12px] font-bold">
                    <span className="w-16">성 별:</span>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="radio" name="gender" checked={newPatient.gender === '남'} onChange={() => setNewPatient({...newPatient, gender: '남'})} className="w-4 h-4" /> 남
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="radio" name="gender" checked={newPatient.gender === '여'} onChange={() => setNewPatient({...newPatient, gender: '여'})} className="w-4 h-4" /> 여
                      </label>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[12px] font-bold">
                    <span className="w-16">나 이:</span>
                    <input 
                      className="flex-1 border-2 border-[#808080] border-t-white border-l-white bg-white outline-none px-2 h-7"
                      value={newPatient.age}
                      onChange={e => setNewPatient({...newPatient, age: e.target.value})}
                    />
                  </div>
                  <div className="flex items-center gap-2 text-[12px] font-bold">
                    <span className="w-16">생년월일:</span>
                    <input 
                      className="flex-1 border-2 border-[#808080] border-t-white border-l-white bg-white outline-none px-2 h-7"
                      placeholder="YYYYMMDD"
                      value={newPatient.birthDate}
                      onChange={e => setNewPatient({...newPatient, birthDate: e.target.value})}
                    />
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold">
                    <span className="w-16">보호자:</span>
                    <input 
                      className="flex-1 border-2 border-[#808080] border-t-white border-l-white bg-white outline-none px-1 h-5"
                      value={newPatient.guardian}
                      onChange={e => setNewPatient({...newPatient, guardian: e.target.value})}
                    />
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold">
                    <span className="w-16">연락처:</span>
                    <input 
                      className="flex-1 border-2 border-[#808080] border-t-white border-l-white bg-white outline-none px-1 h-5"
                      placeholder="010-0000-0000"
                      value={newPatient.contact}
                      onChange={e => setNewPatient({...newPatient, contact: e.target.value})}
                    />
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold">
                    <span className="w-16">혈액형:</span>
                    <select 
                      className="flex-1 border-2 border-[#808080] border-t-white border-l-white bg-white outline-none px-1 h-5"
                      value={newPatient.bloodType}
                      onChange={e => setNewPatient({...newPatient, bloodType: e.target.value})}
                    >
                      {['A', 'B', 'AB', 'O'].map(t => <option key={t} value={t}>{t}형</option>)}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold">
                    <span className="w-16">키/무게:</span>
                    <div className="flex gap-1 flex-1">
                      <input className="w-full border-2 border-[#808080] border-t-white border-l-white bg-white outline-none px-1 h-5" placeholder="cm" value={newPatient.height} onChange={e => setNewPatient({...newPatient, height: e.target.value})} />
                      <input className="w-full border-2 border-[#808080] border-t-white border-l-white bg-white outline-none px-1 h-5" placeholder="kg" value={newPatient.weight} onChange={e => setNewPatient({...newPatient, weight: e.target.value})} />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold">
                  <span className="w-16">거주지:</span>
                  <input 
                    className="flex-1 border-2 border-[#808080] border-t-white border-l-white bg-white outline-none px-1 h-5"
                    value={newPatient.address}
                    onChange={e => setNewPatient({...newPatient, address: e.target.value})}
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-white shadow-[0_-1px_0_#808080]">
                  <WinButton onClick={handleAddPatient}>확인 (Ins)</WinButton>
                  <WinButton onClick={() => setIsNewPatientModalOpen(false)}>취소 (Esc)</WinButton>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 상단 툴바 및 탭 */}
      <div className="flex items-center gap-1 border-b border-[#808080] p-1 shadow-[inset_1px_1px_0px_white]">
        <div className="flex bg-[#808080] p-[2px] gap-[2px] rounded-sm">
          {['1','2','3','4','5','6','7','8','9','10','11','12'].map(n => (
            <div key={n} className={`w-5 h-4 text-[10px] text-center border border-[#808080] font-bold ${Number(n) === month ? 'bg-blue-800 text-white' : 'bg-white text-[#000080]'}`}>{n}</div>
          ))}
        </div>
        <div className="flex items-center gap-1 border-l-2 border-[#808080] ml-2 pl-2">
          {['신상', '가계도', '검사F10'].map(tab => (
            <WinButton 
              key={tab} 
              className={topTab === (tab === '검사F10' ? '기초검사' : tab) ? 'bg-orange-400 text-white border-orange-700 shadow-inner' : ''} 
              onClick={() => setTopTab(tab === '검사F10' ? '기초검사' : tab)}
            >
              {tab}
            </WinButton>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-4 pr-10">
          <span className="text-[14px] font-bold text-red-600">{selectedDate.split('-')[1]}월 {selectedDate.split('-')[0]}</span>
        </div>
      </div>

      {/* 정보 요약 바 */}
      <div className="flex items-center bg-[#F5F5F5] border-b border-[#808080] px-2 py-0.5 text-[11px] gap-4">
        <div className="flex items-center gap-1 font-bold">
          <span className="bg-red-600 text-white px-1">1</span>
          <span>07.보험입원</span>
        </div>
        <div className="font-bold flex gap-2">
          <span className="text-emerald-700 bg-white px-2 border border-gray-300">{selectedPatient?.name || '---'}</span>
          <span className="text-blue-700">{selectedDate} 12.{selectedPatient?.dept || '안과'}</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="bg-white px-1 border border-gray-300">00.구분없음</span>
          <span className="bg-red-100 text-red-600 font-bold border border-red-300 px-1">08.DRG</span>
          <span className="bg-blue-100 text-blue-700 border border-blue-300 px-2 font-bold">{selectedPatient?.age || '--'}/{selectedPatient?.gender || '--'}</span>
        </div>
      </div>

      {/* 메인 레이아웃 영역 */}
      <div className="flex-1 flex overflow-hidden p-1 gap-1">
        
        {/* 왼쪽: 진료 기록 & 내역 */}
        <div className="w-[30%] flex flex-col gap-1 border-r border-[#808080] pr-1">
          <div className="flex items-center gap-1 bg-[#D4D0C8] p-1 shadow-[inset_1px_1px_0px_white]">
             <WinButton className="w-[40px] h-[25px] ![border-style:groove] !rounded-[4px] !border-[4px]">Slip</WinButton>
             <WinButton className="w-[40px] h-[25px] ![border-style:groove] !rounded-[4px] !border-[4px]">Hx</WinButton>
             <WinButton className="w-[40px] h-[25px] ![border-style:groove] !rounded-[4px] !border-[4px]">P/I</WinButton>
             <WinButton className="w-[40px] h-[25px] ![border-style:groove] !rounded-[4px] !border-[4px]">Dis</WinButton>
             <WinButton className="w-[40px] h-[25px] ![border-style:groove] !rounded-[4px] !border-[4px]">Medi</WinButton>
             <div className="ml-auto flex items-center gap-1">
                <div className="w-3 h-3 bg-red-500 border border-black" />
                <span className="text-[10px] font-bold">Rt</span>
             </div>
          </div>
          
          <div className="h-[30%] overflow-auto bg-white border border-[#808080]">
            <table className="w-full text-[11px] border-collapse">
              <thead className="sticky top-0 bg-[#D4D0C8] z-20">
                <tr>
                  {['코드', '내용', 'Dos', 'Day', 'Dv', 'C'].map((h, i) => (
                    <th key={i} className="border border-[#808080] px-1 py-0.5 text-left font-bold shadow-[inset_1px_1px_0px_white,inset_-1px_-1px_0px_#808080]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
                      <tbody>
                        {currentData.diagnosis.map((row, i) => (
                          <tr key={i} className={i % 2 === 1 ? 'bg-[#F0F0F0]' : 'bg-white'}>
                            <td className="border border-[#E0E0E0] p-0">
                              <input className="w-full bg-transparent px-1 outline-none text-blue-600" value={row.code} 
                                onChange={e => {
                                  const next = { ...patientData };
                                  if(!next[selectedPatientId]) next[selectedPatientId] = { diagnosis: [], left: [], chart: [], remark: '', memo: '' };
                                  next[selectedPatientId].diagnosis[i].code = e.target.value;
                                  setPatientData(next);
                                }}
                                onKeyDown={e => {
                                  if(e.key === 'Enter') {
                                    const next = { ...patientData };
                                    if(i === currentData.diagnosis.length - 1) {
                                      next[selectedPatientId].diagnosis.push({ code: '', content: '', dos: dateStr.replace(/-/g,''), day: '01', dv: '', c: '' });
                                    }
                                    setPatientData(next);
                                  }
                                }}
                              />
                            </td>
                            <td className="border border-[#E0E0E0] p-0">
                              <input className="w-full bg-transparent px-1 outline-none" value={row.content} onChange={e => {
                                const next = { ...patientData };
                                if(!next[selectedPatientId]) next[selectedPatientId] = { diagnosis: [], left: [], chart: [], remark: '', memo: '' };
                                next[selectedPatientId].diagnosis[i].content = e.target.value;
                                setPatientData(next);
                              }} />
                            </td>
                            <td className="border border-[#E0E0E0] p-0">
                              <input className="w-full bg-transparent px-1 outline-none" value={row.dos} onChange={e => {
                                const next = { ...patientData };
                                if(!next[selectedPatientId]) next[selectedPatientId] = { diagnosis: [], left: [], chart: [], remark: '', memo: '' };
                                next[selectedPatientId].diagnosis[i].dos = e.target.value;
                                setPatientData(next);
                              }} />
                            </td>
                            <td className="border border-[#E0E0E0] p-0">
                              <input className="w-full bg-transparent px-1 outline-none text-center" value={row.day} onChange={e => {
                                const next = { ...patientData };
                                if(!next[selectedPatientId]) next[selectedPatientId] = { diagnosis: [], left: [], chart: [], remark: '', memo: '' };
                                next[selectedPatientId].diagnosis[i].day = e.target.value;
                                setPatientData(next);
                              }} />
                            </td>
                            <td className="border border-[#E0E0E0] p-0">
                              <input className="w-full bg-transparent px-1 outline-none text-center" value={row.dv} onChange={e => {
                                const next = { ...patientData };
                                if(!next[selectedPatientId]) next[selectedPatientId] = { diagnosis: [], left: [], chart: [], remark: '', memo: '' };
                                next[selectedPatientId].diagnosis[i].dv = e.target.value;
                                setPatientData(next);
                              }} />
                            </td>
                            <td className="border border-[#E0E0E0] p-0">
                              <input className="w-full bg-transparent px-1 outline-none text-center" value={row.c} onChange={e => {
                                const next = { ...patientData };
                                if(!next[selectedPatientId]) next[selectedPatientId] = { diagnosis: [], left: [], chart: [], remark: '', memo: '' };
                                next[selectedPatientId].diagnosis[i].c = e.target.value;
                                setPatientData(next);
                              }} />
                            </td>
                          </tr>
                        ))}
                <tr className="bg-white">
                  <td colSpan={6} className="p-0.5 text-center">
                    <button className="text-[10px] text-gray-400" onClick={() => {
                        const next = { ...patientData };
                        const pData = next[selectedPatientId] || { diagnosis: [], left: [], chart: [] };
                        pData.diagnosis.push({ code: '', content: '', dos: '20260501', day: '01', dv: '', c: '' });
                        setPatientData(next);
                    }}>+ 행 추가</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex-1 bg-white border border-[#808080] p-2 flex flex-col gap-2 overflow-auto shadow-[inset_2px_2px_4px_rgba(0,0,0,0.1)]">
             <div className="text-[11px] font-bold text-blue-700 border-b border-dashed border-gray-300 pb-1">
               (12,0) {year}-{String(month).padStart(2, '0')}-{String(day).padStart(2, '0')}
             </div>
             <div className="flex justify-center flex-col items-center">
               <div className="relative border p-1 bg-gray-50 border-dashed border-gray-400">
                 <div className="flex gap-4">
                    <div className="relative">
                      <div className="w-16 h-10 border-2 border-black rounded-[50%] flex items-center justify-center">
                         <div className="w-8 h-8 border border-black rounded-full" />
                      </div>
                    </div>
                    <div className="relative">
                      <div className="w-16 h-10 border-2 border-black rounded-[50%] flex items-center justify-center">
                         <div className="w-8 h-8 border border-black rounded-full" />
                         <div className="absolute top-[-5px] right-[-5px] text-blue-600 font-bold text-[8px]">
                           혼협 부위
                           <div className="w-4 h-[1px] bg-blue-600 rotate-45" />
                         </div>
                      </div>
                    </div>
                 </div>
               </div>
               <span className="text-[10px] text-gray-400 mt-1 italic">1 {year}{String(month).padStart(2, '0')}{String(day).padStart(2, '0')}</span>
             </div>

             <div className="mt-2 border-t pt-2">
                <div className="bg-black p-1">
                   <img 
                    src="https://img8.yna.co.kr/etc/inner/KR/2020/03/24/AKR20200324154000053_03_i_P4.jpg" 
                    alt="X-ray thumbnail" 
                    className="w-full h-24 object-cover opacity-80"
                    referrerPolicy="no-referrer"
                   />
                </div>
                <span className="text-[10px] text-gray-400 block text-right mt-1 italic">2 {year}{String(month).padStart(2, '0')}{String(day).padStart(2, '0')}</span>
             </div>

             <div className="text-[10px] leading-tight space-y-0.5 font-bold">
               {currentData.left.map((rec, idx) => (
                 <div key={idx} className="flex items-center gap-1 group">
                   <input 
                     className={`flex-1 bg-transparent border-none outline-none focus:bg-blue-100 ${rec.color}`}
                     value={rec.text}
                     onChange={(e) => {
                       const next = { ...patientData };
                       const pData = next[selectedPatientId] || { left: [], chart: [] };
                       pData.left[idx].text = e.target.value;
                       setPatientData(next);
                     }}
                   />
                   {rec.val1 !== undefined && (
                     <div className="flex gap-2 text-red-600 w-24 justify-end">
                       <input className="w-6 bg-transparent text-right outline-none" value={rec.val1} onChange={e => {
                         const next = { ...patientData };
                         const pData = next[selectedPatientId] || { left: [], chart: [] };
                         pData.left[idx].val1 = e.target.value;
                         setPatientData(next);
                       }} />
                       <input className="w-4 bg-transparent text-right outline-none" value={rec.val2 || ''} onChange={e => {
                         const next = { ...patientData };
                         const pData = next[selectedPatientId] || { left: [], chart: [] };
                         pData.left[idx].val2 = e.target.value;
                         setPatientData(next);
                       }} />
                       <input className="w-8 bg-transparent text-right outline-none" value={rec.val3 || ''} onChange={e => {
                         const next = { ...patientData };
                         const pData = next[selectedPatientId] || { left: [], chart: [] };
                         pData.left[idx].val3 = e.target.value;
                         setPatientData(next);
                       }} />
                     </div>
                   )}
                 </div>
               ))}
               <button 
                 className="w-full py-0.5 text-[9px] text-gray-400 hover:text-blue-600"
                 onClick={() => {
                   const next = { ...patientData };
                   const pData = next[selectedPatientId] || { left: [], chart: [] };
                   pData.left.push({ text: '새 기록...', color: 'text-black' });
                   setPatientData(next);
                 }}
               >
                 + 한 줄 추가
               </button>
             </div>
             <div className="text-[11px] font-bold text-blue-700 border-t border-dashed border-gray-300 pt-1 mt-auto">
               (12,0) 이전 기록 없음
             </div>
          </div>
        </div>

        {/* 중앙: 상세 정보 (Tabs) */}
        <div className="flex-1 flex flex-col min-w-0 px-1">
          <div className="bg-[#FFFFE1] border border-[#808080] p-2 min-h-[100px] shadow-sm overflow-auto">
            {topTab === '신상' && (
              <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
                <div className="space-y-1">
                  <div className="flex"><span className="w-16 text-gray-600">주 소:</span> <span className="flex-1">{selectedPatient?.address || '지정되지 않음'}</span></div>
                  <div className="flex"><span className="w-16 text-gray-600">연락처:</span> <span className="flex-1">{selectedPatient?.contact || '---'}</span></div>
                  <div className="flex"><span className="w-16 text-gray-600">보호자:</span> <span className="flex-1">{selectedPatient?.guardian || '---'}</span></div>
                  <div className="flex"><span className="w-16 text-gray-600">생년월일:</span> <span className="flex-1">{selectedPatient?.birthDate || '---'}</span></div>
                </div>
                <div className="space-y-1 border-l border-gray-300 pl-2">
                  <div className="flex"><span className="w-16 text-gray-600">혈액형:</span> <span className="flex-1">{selectedPatient?.bloodType || '---'}형</span></div>
                  <div className="flex"><span className="w-16 text-gray-600">전달사항:</span> 
                    <input 
                      className="flex-1 border-b border-gray-400 outline-none bg-transparent" 
                      placeholder="특이사항 입력..."
                      value={currentData.remark}
                      onChange={e => {
                        const next = { ...patientData };
                        if (!next[selectedPatientId]) next[selectedPatientId] = { diagnosis: [], left: [], chart: [], remark: '', memo: '' };
                        next[selectedPatientId].remark = e.target.value;
                        setPatientData(next);
                      }}
                    />
                  </div>
                  <div className="flex"><span className="w-16 text-gray-600">메 모:</span> 
                    <textarea 
                      className="flex-1 border border-gray-400 h-10 outline-none bg-white resize-none" 
                      value={currentData.memo}
                      onChange={e => {
                        const next = { ...patientData };
                        if (!next[selectedPatientId]) next[selectedPatientId] = { diagnosis: [], left: [], chart: [], remark: '', memo: '' };
                        next[selectedPatientId].memo = e.target.value;
                        setPatientData(next);
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
            {topTab === '가계도' && (
              <div className="flex items-center justify-center h-full text-gray-400 italic text-[11px]">가계도 정보가 등록되지 않았습니다.</div>
            )}
            {topTab === '기초검사' && (
              <div className="grid grid-cols-3 gap-4 text-[11px] font-bold">
                <div className="border border-gray-200 p-1 bg-white">체중: {selectedPatient?.weight || '--'}kg / 신장: {selectedPatient?.height || '--'}cm</div>
                <div className="border border-gray-200 p-1 bg-white">혈압: 120/80 mmHg</div>
                <div className="border border-gray-200 p-1 bg-white">맥박: 74회/min</div>
              </div>
            )}
          </div>

          {/* 중간 탭 영역 */}
          <div className="mt-1 flex items-end">
            <div className="flex gap-[1px]">
              {['Chart', 'Graph', 'Memo', 'Remark', 'LabHead'].map(tab => (
                <TabButton 
                  key={tab} 
                  label={tab} 
                  active={midTab === tab} 
                  onClick={() => setMidTab(tab)} 
                />
              ))}
            </div>
            <div className="flex-1 border-b-2 border-[#808080]" />
          </div>

          <div className="flex-1 border-l-2 border-r-2 border-b-2 border-[#808080] bg-white overflow-hidden flex flex-col shadow-sm">
            <AnimatePresence mode="wait">
              <motion.div
                key={midTab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 p-1 flex flex-col overflow-auto bg-white"
              >
                {midTab === 'Chart' && (
                  <>
                    <div className="border border-[#808080] mb-1">
                        <h4 className="text-[11px] font-bold bg-[#C0C0C0] px-2 py-0.5 border-b border-[#808080] text-center italic shadow-[inset_1px_1px_0px_white]">Past History</h4>
                    </div>
                    <div className="h-32 overflow-auto bg-white border border-[#808080] mb-1">
                      <table className="w-full text-[11px] border-collapse">
                        <thead className="sticky top-0 bg-[#D4D0C8] z-20">
                          <tr>
                            {['코드', '병명', '개시일', '진료과'].map((h, i) => (
                              <th key={i} className="border border-[#808080] px-1 py-0.5 text-left font-bold shadow-[inset_1px_1px_0px_white,inset_-1px_-1px_0px_#808080]">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {currentHistory.map((row, i) => (
                            <tr key={i}>
                              <td className="border border-[#E0E0E0] p-0">
                                <input 
                                  className="w-full bg-transparent px-1 outline-none font-mono" 
                                  value={row.code} 
                                  onChange={e => { 
                                    const next = { ...pastHistoryData };
                                    next[selectedPatientId][i].code = e.target.value; 
                                    setPastHistoryData(next); 
                                  }} 
                                  onKeyDown={e => {
                                    if(e.key === 'Enter') {
                                       const next = { ...pastHistoryData };
                                       if(i === currentHistory.length - 1) {
                                          next[selectedPatientId].push({ code: '', name: '', date: '', dept: '' });
                                       }
                                       setPastHistoryData(next);
                                    } else if(e.key === 'Delete' && currentHistory.length > 1) {
                                       const next = { ...pastHistoryData };
                                       next[selectedPatientId].splice(i, 1);
                                       setPastHistoryData(next);
                                    }
                                  }}
                                />
                              </td>
                              <td className="border border-[#E0E0E0] p-0"><input className="w-full bg-transparent px-1 outline-none" value={row.name} onChange={e => { const next = { ...pastHistoryData }; next[selectedPatientId][i].name = e.target.value; setPastHistoryData(next); }} /></td>
                              <td className="border border-[#E0E0E0] p-0"><input className="w-full bg-transparent px-1 outline-none" value={row.date} onChange={e => { const next = { ...pastHistoryData }; next[selectedPatientId][i].date = e.target.value; setPastHistoryData(next); }} /></td>
                              <td className="border border-[#E0E0E0] p-0"><input className="w-full bg-transparent px-1 outline-none" value={row.dept} onChange={e => { const next = { ...pastHistoryData }; next[selectedPatientId][i].dept = e.target.value; setPastHistoryData(next); }} /></td>
                            </tr>
                          ))}
                          <tr>
                             <td colSpan={4} className="p-0.5 text-center">
                               <button className="text-[9px] text-gray-400" onClick={() => {
                                  if(!selectedPatientId) return;
                                  const next = { ...pastHistoryData };
                                  if(!next[selectedPatientId]) next[selectedPatientId] = [];
                                  next[selectedPatientId].push({ code: '', name: '', date: '', dept: '' });
                                  setPastHistoryData(next);
                               }}>+ 이력 추가</button>
                             </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <div className="flex-1 overflow-auto bg-white border border-[#808080]">
                      <table className="w-full text-[11px] border-collapse">
                        <thead className="sticky top-0 bg-[#D4D0C8] z-20">
                          <tr>
                            {['코드', '내 용 PT:0', 'Dos', 'Day', '용법', 'C'].map((h, i) => (
                              <th key={i} className="border border-[#808080] px-1 py-0.5 text-left font-bold shadow-[inset_1px_1px_0px_white,inset_-1px_-1px_0px_#808080]">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {currentData.chart.map((row, i) => (
                            <tr key={i} className={i % 2 === 1 ? 'bg-[#F0F0F0]' : 'bg-white'}>
                            <td className="border border-[#E0E0E0] p-0">
                              <input 
                                className="w-full bg-transparent px-1 py-0.5 outline-none font-mono text-slate-500" 
                                value={row.code} 
                                onChange={e => {
                                  const next = { ...patientData };
                                  if(!next[selectedPatientId]) next[selectedPatientId] = { diagnosis: [], left: [], chart: [], remark: '', memo: '' };
                                  next[selectedPatientId].chart[i].code = e.target.value;
                                  setPatientData(next);
                                }}
                                onKeyDown={e => {
                                  if(e.key === 'Enter') {
                                    const next = { ...patientData };
                                    if(i === currentData.chart.length - 1) {
                                      next[selectedPatientId].chart.push({ code: '', content: '', dos: '', day: '', usage: '', c: '' });
                                    }
                                    setPatientData(next);
                                  }
                                }}
                              />
                            </td>
                              <td className="border border-[#E0E0E0] p-0">
                                <input className={`w-full bg-transparent px-1 py-0.5 outline-none ${row.highlight ? 'text-pink-600 font-bold' : row.blue ? 'text-blue-600 font-bold' : ''}`} value={row.content} onChange={e => {
                                  const next = { ...patientData };
                                  const pData = next[selectedPatientId] || { left: [], chart: [] };
                                  pData.chart[i].content = e.target.value;
                                  setPatientData(next);
                                }}/>
                              </td>
                              <td className="border border-[#E0E0E0] p-0">
                                <input className="w-full bg-transparent px-1 py-0.5 outline-none text-center" value={row.dos} onChange={e => {
                                  const next = { ...patientData };
                                  const pData = next[selectedPatientId] || { left: [], chart: [] };
                                  pData.chart[i].dos = e.target.value;
                                  setPatientData(next);
                                }}/>
                              </td>
                              <td className="border border-[#E0E0E0] p-0">
                                <input className="w-full bg-transparent px-1 py-0.5 outline-none text-center" value={row.day} onChange={e => {
                                  const next = { ...patientData };
                                  const pData = next[selectedPatientId] || { left: [], chart: [] };
                                  pData.chart[i].day = e.target.value;
                                  setPatientData(next);
                                }}/>
                              </td>
                              <td className="border border-[#E0E0E0] p-0">
                                <input className="w-full bg-transparent px-1 py-0.5 outline-none text-center" value={row.usage} onChange={e => {
                                  const next = { ...patientData };
                                  const pData = next[selectedPatientId] || { left: [], chart: [] };
                                  pData.chart[i].usage = e.target.value;
                                  setPatientData(next);
                                }}/>
                              </td>
                              <td className="border border-[#E0E0E0] p-0">
                                <input className="w-full bg-transparent px-1 py-0.5 outline-none text-center" value={row.c} onChange={e => {
                                  const next = { ...patientData };
                                  const pData = next[selectedPatientId] || { left: [], chart: [] };
                                  pData.chart[i].c = e.target.value;
                                  setPatientData(next);
                                }}/>
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-white">
                            <td colSpan={6} className="p-1 text-center">
                              <button className="text-[10px] text-blue-600 font-bold" onClick={() => {
                                  const next = { ...patientData };
                                  const pData = next[selectedPatientId] || { left: [], chart: [] };
                                  pData.chart.push({ code: '', content: '', dos: '', day: '', usage: '', c: '' });
                                  setPatientData(next);
                              }}>+ 처방 정보 추가</button>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
                {midTab === 'Graph' && (
                  <div className="flex-1 flex flex-col p-4 bg-gray-50">
                    <h5 className="text-[11px] font-bold border-b pb-1 mb-4 flex items-center justify-between italic">
                      생체 리듬 차트 (최근 가이드)
                      <span className="text-[10px] text-blue-600 font-bold">연동 완료</span>
                    </h5>
                    <div className="flex-1 flex items-end gap-1 px-4 pb-4 border-l border-b border-gray-300 ml-4 mb-4">
                      {[30, 45, 60, 40, 70, 85, 50, 40].map((h, i) => (
                        <div key={i} className="flex-1 bg-blue-300 border border-blue-500 hover:bg-blue-600 transition-colors cursor-pointer group relative" style={{ height: `${h}%` }}>
                           <div className="absolute top-[-15px] left-0 right-0 text-center text-[9px] opacity-0 group-hover:opacity-100">{h}</div>
                        </div>
                      ))}
                    </div>
                    <div className="text-[10px] text-gray-400 text-center italic">최근 진료 데이터를 기반으로 자동 생성되었습니다.</div>
                  </div>
                )}
                {midTab === 'Memo' && (
                  <div className="flex-1 flex flex-col p-1">
                    <textarea 
                      className="flex-1 p-2 text-[11px] outline-none font-bold text-blue-900 border border-gray-300 shadow-inner bg-[#FFFFE1]" 
                      placeholder="입력된 메모가 없습니다..."
                      value={currentData.memo}
                      onChange={e => {
                        const next = { ...patientData };
                        if (!next[selectedPatientId]) next[selectedPatientId] = { diagnosis: [], left: [], chart: [], remark: '', memo: '' };
                        next[selectedPatientId].memo = e.target.value;
                        setPatientData(next);
                      }}
                    />
                  </div>
                )}
                {midTab === 'Remark' && (
                  <div className="p-2 space-y-2 h-full flex flex-col">
                     <textarea 
                      className="flex-1 p-2 text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 rounded outline-none shadow-inner"
                      placeholder="중요 리마크 사항을 입력하세요..."
                      value={currentData.remark}
                      onChange={e => {
                        const next = { ...patientData };
                        if (!next[selectedPatientId]) next[selectedPatientId] = { diagnosis: [], left: [], chart: [], remark: '', memo: '' };
                        next[selectedPatientId].remark = e.target.value;
                        setPatientData(next);
                      }}
                     />
                     <div className="text-[10px] text-gray-500 italic mt-2">리마크 사항은 저장 시 즉시 공유됩니다. (중요 환자 특이사항 위주)</div>
                  </div>
                )}
                {midTab === 'LabHead' && (
                  <div className="flex-1 flex flex-col p-1">
                    <div className="bg-blue-800 text-white text-[10px] p-1 font-bold">임상병리 검사 결과 (Latest)</div>
                    <GridTable 
                      headers={['검사항목', '결과', '참고치', '상태']}
                      rows={[
                        ['AST (GOT)', '25', '1~40', '정상'],
                        ['ALT (GPT)', '30', '1~40', '정상'],
                        ['Glucose', '110', '70~100', <span className="text-red-600 font-bold">High</span>],
                        ['HbA1c', '6.2', '4~5.6', <span className="text-orange-600 font-bold">Risk</span>],
                        ['Cholesterol', '198', '0~200', '정상'],
                      ]}
                      className="flex-1"
                    />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* 오른쪽: 달력 & 이미지 & 대기자 */}
        <div className="w-[25%] flex flex-col gap-1 pl-1">
          {/* 달력 */}
          <div className="bg-[#FFFFE1] border border-[#808080] p-1 shadow-sm">
             <div className="flex justify-between items-center text-[10px] font-bold mb-1 px-1">
               <span className="text-orange-600 font-bold">{selectedDate}</span>
             </div>
             <div className="grid grid-cols-7 gap-[1px] text-center text-[10px] font-bold">
               {['일', '월', '화', '수', '목', '금', '토'].map((d, i) => (
                 <div key={d} className={`border border-gray-200 bg-orange-50/50 ${i === 0 ? 'text-red-500' : i === 6 ? 'text-blue-500' : ''}`}>{d}</div>
               ))}
               {[...Array(35)].map((_, i) => {
                 const dValue = i + 1;
                 const dStr = `${year}-${String(month).padStart(2, '0')}-${String(dValue).padStart(2, '0')}`;
                 const isSelected = selectedDate === dStr;
                 return (
                   <div 
                    key={i} 
                    onClick={() => setSelectedDate(dStr)}
                    className={`h-4 flex items-center justify-center border border-gray-100 hover:bg-blue-100 cursor-pointer ${isSelected ? 'bg-blue-800 text-white font-bold' : 'text-gray-700'}`}
                   >
                     {dValue <= 31 ? dValue : ''}
                   </div>
                 );
               })}
             </div>
          </div>

          <div className="flex items-center gap-[1px] p-[1px] bg-[#808080] border border-[#808080] mt-1 shadow-[inset_1px_1px_0px_white]">
            {['대기', '퇴원', '예약', '진료'].map(tab => (
              <button 
                key={tab} 
                className={`flex-1 text-[10px] font-bold py-0.5 border shadow-[inset_1px_1px_0px_white] ${rightTab === tab ? 'bg-blue-800 text-white border-blue-900' : 'bg-[#D4D0C8] text-black border-white'}`}
                onClick={() => setRightTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="bg-white border border-[#808080] p-1 flex items-center gap-1">
            <Search size={12} className="text-gray-500" />
            <input 
              className="flex-1 text-[11px] outline-none border-none bg-transparent" 
              placeholder="환자명/차트번호 검색..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex-1 bg-black border-2 border-[#808080] relative overflow-hidden flex flex-col shadow-inner">
             <div className="flex-1 bg-black flex items-center justify-center relative">
               <img 
                src="https://img8.yna.co.kr/etc/inner/KR/2020/03/24/AKR20200324154000053_03_i_P4.jpg" 
                alt="Medical Image"
                className="w-full h-full object-contain opacity-80"
                referrerPolicy="no-referrer"
               />
               <div className="absolute top-1 left-1 text-[8px] text-gray-400 font-mono bg-black/50 px-1">AN01 {selectedDate.replace(/-/g, '')} 2</div>
             </div>
             <div className="p-1 bg-[#D4D0C8] flex gap-1 border-t border-[#808080] shadow-[inset_0px_1px_0px_white]">
               <WinButton className="flex-1">저장</WinButton>
               <div className="w-10 bg-white border border-[#808080] text-center text-xs font-bold flex items-center justify-center">8</div>
               <div className="flex border border-[#808080] bg-white">
                  <button className="px-1 hover:bg-gray-200">◀</button>
                  <button className="px-1 hover:bg-gray-200 border-l">▶</button>
               </div>
             </div>
          </div>

          {/* 대기자 서브 테이블 */}
          <div 
            tabIndex={0}
            onKeyDown={e => {
              if (e.key === 'Delete' && selectedPatientId) {
                if(confirm('해당 환자 기록을 삭제하시겠습니까?')) {
                  setWaitingList(prev => prev.filter(p => p.id !== selectedPatientId));
                  setSelectedPatientId('');
                }
              }
            }}
            className="h-40 overflow-auto bg-white border border-[#808080] shadow-[inset_2px_2px_4px_rgba(0,0,0,0.1)] outline-none"
          >
            <table className="w-full text-[10px] border-collapse leading-tight font-bold">
              <thead className="bg-[#D4D0C8] sticky top-0 z-10 shadow-[inset_0px_1px_0px_white]">
                <tr>
                  <th className="border-r border-b border-[#808080] p-0.5"></th>
                  <th className="border-r border-b border-[#808080] p-0.5">대기자</th>
                  <th className="border-r border-b border-[#808080] p-0.5 text-blue-800">과</th>
                  <th className="border-r border-b border-[#808080] p-0.5">진</th>
                  <th className="border-r border-b border-[#808080] p-0.5">시간</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((p, idx) => (
                  <tr 
                    key={p.id} 
                    tabIndex={-1}
                    className={`cursor-pointer ${selectedPatientId === p.id ? 'bg-blue-600 text-white' : p.status === '진료중' ? 'bg-blue-100' : 'hover:bg-blue-50'}`}
                    onClick={() => setSelectedPatientId(p.id)}
                  >
                    <td className="border-r border-b border-[#E0E0E0] text-center text-[9px] font-normal">{idx+1}</td>
                    <td className={`border-r border-b border-[#E0E0E0] p-0.5 ${selectedPatientId === p.id ? 'text-white' : p.status === '진료중' ? 'text-blue-800' : 'text-red-600'}`}>{p.name}</td>
                    <td className="border-r border-b border-[#E0E0E0] p-0.5 text-center">{p.dept.substring(0,1)}</td>
                    <td className="border-r border-b border-[#E0E0E0] p-0.5 text-center">0</td>
                    <td className="border-r border-b border-[#E0E0E0] p-0.5 text-[9px] font-normal">{p.time.split(':').slice(0,2).join(':')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </div>

      {/* 하단 단축키 바 */}
      <footer className="bg-[#D4D0C8] border-t-2 border-white p-1 flex items-center gap-1 overflow-x-auto shadow-[0px_-1px_2px_rgba(0,0,0,0.1)]">
        <div className="bg-orange-500 text-white font-bold px-2 py-0.5 text-[11px] italic mr-2 border border-orange-700 shadow-inner rounded-sm">Charting</div>
        <div className="flex gap-[2px] items-center">
          <WinButton className="text-red-600 w-[75px] h-[35px] !text-[12px] ![border-style:groove] !border-[4px] rounded-[5px]" onClick={() => { if(confirm('전체 삭제하시겠습니까?')) setWaitingList([]) }}>전체삭제</WinButton>
          <WinButton className="w-[75px] h-[35px] !rounded-[5px] !border-[4px] !text-[12px] ![border-style:groove]">약속입력</WinButton>
          <WinButton className="w-[75px] h-[35px] !text-[13px] !rounded-[5px] ![border-style:groove] !border-[4px]" onClick={() => setRightTab('예약')}>예약F2</WinButton>
          <WinButton className="w-[75px] h-[35px] !rounded-[5px] !border-[4px] ![border-style:groove] !text-[13px]">집계F3</WinButton>
          <WinButton className="text-blue-800 bg-[#E8F1FF] ![border-style:groove] !border-[4px] !rounded-[5px] w-[75px] h-[35px] !text-[14px]" onClick={handleSave}>저장Ins</WinButton>
          <WinButton className="![border-style:groove] !border-[4px] !rounded-[5px] !text-[14px] w-[75px] h-[35px]" onClick={() => setTopTab('신상')}>신상F1</WinButton>
          <WinButton className="w-[75px] h-[35px] ![border-style:groove] !border-[4px] !rounded-[5px] !text-[14px]" onClick={() => setRightTab('대기')}>대기F5</WinButton>
          <WinButton className="w-[75px] h-[35px] ![border-style:groove] !border-[4px] !rounded-[5px] !text-[14px]">화상F6</WinButton>
          <WinButton className="w-[75px] h-[35px] ![border-style:groove] !border-[4px] !rounded-[5px] !text-[14px]" onClick={() => setIsNewPatientModalOpen(true)}>접수F7</WinButton>
          <WinButton className="w-[75px] h-[35px] ![border-style:groove] !border-[4px] !rounded-[5px] !text-[14px]">백신F8</WinButton>
          <div 
            className="bg-teal-700 text-white px-3 py-1 font-bold text-[14px] border-[4px] border-[#808080] [border-style:groove] shadow-md cursor-pointer active:translate-y-[1px] w-[75px] h-[35px] flex items-center justify-center"
            onClick={handleOrder}
          >
            지 시
          </div>
          <WinButton className="w-[75px] h-[35px] ![border-style:groove] !border-[4px] !rounded-[5px] !text-[13px]" onClick={() => setTopTab('기초검사')}>검사F10</WinButton>
          <WinButton className="w-[75px] h-[35px] ![border-style:groove] !border-[4px] !rounded-[5px] !text-[14px]" onClick={() => alert('입원 기능이 수행되었습니다.')}>입원F11</WinButton>
          <WinButton className="w-[75px] h-[35px] ![border-style:groove] !border-[4px] !rounded-[5px] !text-[14px]" onClick={() => setRightTab('퇴원')}>퇴원</WinButton>
          <WinButton className="w-[75px] h-[35px] ![border-style:groove] !border-[4px] !rounded-[5px] !text-[14px]" onClick={() => setRightTab('진료')}>진료</WinButton>
          <WinButton className="w-[75px] h-[35px] ![border-style:groove] !border-[4px] !rounded-[5px] !text-[14px]" onClick={() => window.close()}>종료Esc</WinButton>
        </div>
        <div className="ml-auto font-mono text-[10px] flex gap-3 text-gray-800 font-bold bg-white/50 px-2 border border-gray-400 items-center">
           <span className="text-blue-800 border-r border-gray-400 pr-3 mr-1">ID: {currentUser?.id} / 명칭: {currentUser?.name}</span>
           <span className="text-red-600">진료중</span>
        </div>
      </footer>
    </div>
  </>
);
}
