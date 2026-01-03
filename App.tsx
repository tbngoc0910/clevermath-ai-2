import React, { useState, useEffect } from 'react';
import { StudentGame } from './components/StudentGame';
import { TeacherDashboard } from './components/TeacherDashboard';
import { Question, StudentResult, AppView, ExamSession } from './types';
import { 
  X, Sparkles, Sun, Cat, ArrowRight, Timer, LogIn, 
  GraduationCap, LogOut, Link as LinkIcon, Copy, 
  Brain, Zap, MessageSquareQuote, 
  Calculator, Baby, ChevronRight
} from 'lucide-react';

export default function App() {
  const [view, setView] = useState<AppView>(AppView.ENTRANCE);
  const [userRole, setUserRole] = useState<'TEACHER' | 'STUDENT' | null>(null);
  const [studentName, setStudentName] = useState('');
  
  // Danh sách các bài tập đã làm trong phiên đăng nhập hiện tại
  const [completedExercisesSession, setCompletedExercisesSession] = useState<string[]>([]);

  const [results, setResults] = useState<StudentResult[]>(() => {
    const saved = localStorage.getItem('math_results');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [sessions, setSessions] = useState<ExamSession[]>(() => {
    const saved = localStorage.getItem('math_sessions');
    return saved ? JSON.parse(saved) : [];
  });
  
  useEffect(() => {
    localStorage.setItem('math_results', JSON.stringify(results));
  }, [results]);

  useEffect(() => {
    localStorage.setItem('math_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const [activeSession, setActiveSession] = useState<ExamSession | null>(null);
  const [roomIdInput, setRoomIdInput] = useState('');
  const [showRoomInput, setShowRoomInput] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomCode = params.get('room');
    if (roomCode) {
      const code = roomCode.toUpperCase().trim();
      const existingSession = sessions.find(s => s.id === code);
      const decodedSession = existingSession || decodeSmartCode(code);
      if (decodedSession) {
        setActiveSession(decodedSession);
        if (studentName) {
           setView(AppView.HOME);
        } else {
           setUserRole('STUDENT');
           setView(AppView.LOGIN);
        }
      }
    }
  }, [sessions]);

  const handleSelectRole = (role: 'TEACHER' | 'STUDENT') => {
    setUserRole(role);
    if (role === 'TEACHER') setView(AppView.TEACHER_DASHBOARD);
    else setView(AppView.LOGIN);
  };

  const handleLogin = (name: string) => {
    if (name.trim()) {
      setStudentName(name);
      setView(AppView.HOME);
    }
  };

  const handleLogout = () => {
    setStudentName('');
    setCompletedExercisesSession([]); 
    setActiveSession(null);
    setUserRole(null);
    setView(AppView.ENTRANCE);
  };

  const decodeSmartCode = (code: string): ExamSession | null => {
    const c = code.toUpperCase().trim();
    if (c.length !== 6) return null;
    const opCode = c[0]; 
    const tableNum = parseInt(c[1]);
    const duration = parseInt(c.substring(2, 4));
    if ((opCode === 'P' || opCode === 'M') && !isNaN(tableNum) && !isNaN(duration)) {
      return {
        id: c,
        name: `Phòng Học ${c}`,
        tableNumber: tableNum,
        operation: opCode === 'P' ? 'multiply' : 'divide',
        durationMinutes: duration,
        startTime: Date.now(),
        isActive: true
      };
    }
    return null;
  };

  const handleJoinRoom = (codeOverride?: string) => {
    const code = (codeOverride || roomIdInput).toUpperCase().trim();
    if (!code) return;
    const existingSession = sessions.find(s => s.id === code);
    const decodedSession = existingSession || decodeSmartCode(code);
    if (decodedSession) {
      setActiveSession(decodedSession);
      setRoomIdInput('');
      setShowRoomInput(false);
      if (studentName) setView(AppView.HOME);
    } else {
      alert("Mã phòng không đúng. Em hãy kiểm tra lại nhé!");
    }
  };

  const handleStartGame = (groupId: number, op: 'multiply' | 'divide', session?: ExamSession, exId?: 1 | 2 | 3) => {
    if (exId) {
      const taskId = `${op}-${groupId}-${exId}`;
      if (completedExercisesSession.includes(taskId)) {
        alert("Em đã hoàn thành bài này rồi. Nếu muốn làm lại, em hãy bấm nút THOÁT ở góc trên và đăng nhập lại nhé!");
        return;
      }
    }
    
    localStorage.setItem('temp_selected_group', groupId.toString());
    localStorage.setItem('temp_selected_op', op);
    localStorage.setItem('temp_initial_ex', exId?.toString() || "");
    setActiveSession(session || activeSession);
    setView(AppView.STUDENT_GAME);
  };

  const handleStudentComplete = (result: StudentResult, finishedExId: number) => {
    const op = localStorage.getItem('temp_selected_op') || (activeSession?.operation);
    const group = localStorage.getItem('temp_selected_group') || (activeSession?.tableNumber.toString());
    const taskId = `${op}-${group}-${finishedExId}`;
    
    if (finishedExId !== 0 && !completedExercisesSession.includes(taskId)) {
      setCompletedExercisesSession(prev => [...prev, taskId]);
    }

    setResults(prev => {
      const filtered = prev.filter(r => r.id !== result.id);
      return [...filtered, result];
    });
  };

  const handleUpdateResult = (result: StudentResult) => {
    setResults(prev => {
      const index = prev.findIndex(r => r.id === result.id);
      if (index !== -1) {
        const newResults = [...prev];
        newResults[index] = result;
        return newResults;
      }
      return [...prev, result];
    });
  };

  const renderEntrance = () => (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 font-nunito overflow-hidden bg-gradient-to-br from-orange-50 via-white to-orange-100">
      <div className="text-center mb-10 animate-pop-up">
         <div className="inline-block p-6 bg-white rounded-3xl mb-6 shadow-xl vivid-card"><Sun className="text-orange-400 w-16 h-16 animate-spin-slow" /></div>
         <h1 className="text-5xl md:text-7xl font-black text-orange-600 mb-4 tracking-tight drop-shadow-lg">Cùng Em Học Toán!</h1>
         <p className="text-xl md:text-2xl text-slate-600 font-bold bg-white/50 px-6 py-2 rounded-full backdrop-blur-sm inline-block">Luyện tập vui nhộn - Nâng bước tương lai</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl px-4">
         <button onClick={() => handleSelectRole('TEACHER')} className="bg-white/80 backdrop-blur-md p-10 rounded-[40px] shadow-2xl border-4 border-white hover:border-orange-400 hover:shadow-orange-100 hover:-translate-y-2 transition-all flex flex-col items-center group overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150"></div>
            <div className="w-24 h-24 bg-orange-100 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform relative z-10"><GraduationCap className="w-12 h-12 text-orange-600" /></div>
            <h2 className="text-3xl font-black text-slate-800 mb-2 relative z-10">Giáo Viên</h2>
            <p className="text-base text-slate-500 font-bold text-center relative z-10">Tạo phòng học và theo dõi bảng điểm</p>
         </button>
         <button onClick={() => handleSelectRole('STUDENT')} className="bg-white/80 backdrop-blur-md p-10 rounded-[40px] shadow-2xl border-4 border-white hover:border-orange-400 hover:shadow-orange-100 hover:-translate-y-2 transition-all flex flex-col items-center group overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150"></div>
            <div className="w-24 h-24 bg-orange-100 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform relative z-10"><Baby className="w-12 h-12 text-orange-600 animate-floating" /></div>
            <h2 className="text-3xl font-black text-slate-800 mb-2 relative z-10">Học Sinh</h2>
            <p className="text-base text-slate-500 font-bold text-center relative z-10">Vào phòng làm bài và nhận thưởng</p>
         </button>
      </div>
    </div>
  );

  const renderLogin = () => (
    <div className="min-h-screen flex items-center justify-center p-6 font-nunito bg-gradient-to-tr from-orange-100 to-white">
      <div className="bg-white/90 backdrop-blur-xl rounded-[50px] shadow-2xl p-10 md:p-14 max-w-md w-full border-4 border-white text-center animate-pop-up relative overflow-hidden">
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-orange-50 rounded-full opacity-50"></div>
        <div className="w-24 h-24 bg-orange-50 rounded-[30px] flex items-center justify-center mx-auto mb-8 relative z-10"><Cat className="w-14 h-14 text-orange-500" /></div>
        <h2 className="text-3xl font-black text-slate-800 mb-2 relative z-10">Chào Em!</h2>
        <p className="text-lg text-slate-400 font-bold mb-10 relative z-10">Cho cô biết tên của em nhé</p>
        <form onSubmit={(e) => { e.preventDefault(); handleLogin(studentName); }} className="space-y-8 relative z-10">
          <input type="text" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="w-full px-8 py-5 rounded-3xl border-4 border-slate-50 bg-slate-50 text-2xl text-center font-black focus:border-orange-400 focus:bg-white outline-none text-slate-700 transition-all shadow-inner" placeholder="Tên em..." autoFocus />
          <button type="submit" disabled={!studentName.trim()} className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xl font-black py-5 rounded-3xl shadow-xl shadow-orange-100 flex items-center justify-center gap-4 transition-all uppercase tracking-widest">VÀO HỌC <ArrowRight size={24} /></button>
        </form>
      </div>
    </div>
  );

  const renderHome = () => (
    <div className="min-h-screen bg-gradient-to-b from-white to-orange-50 flex flex-col items-center p-6 pt-12 font-nunito relative">
      <button onClick={handleLogout} className="absolute top-8 right-8 bg-white/80 backdrop-blur-sm px-6 py-3 rounded-2xl shadow-sm text-slate-400 hover:text-red-500 font-black flex items-center gap-2 transition-all uppercase text-sm tracking-widest border-2 border-white"><LogOut size={18} /> Thoát</button>
      
      <div className="w-full max-w-5xl">
        {activeSession ? (
          <div className="bg-white/90 backdrop-blur-md p-10 md:p-16 rounded-[60px] shadow-2xl border-4 border-white flex flex-col items-center gap-12 animate-pop-up mx-auto vivid-card">
             <div className="text-center">
                <div className="bg-orange-600 text-white px-8 py-2 rounded-full inline-block mb-6 font-black text-sm tracking-widest shadow-lg uppercase">PHÒNG: {activeSession.id}</div>
                <h3 className="text-4xl md:text-5xl font-black text-slate-800 mb-4 uppercase tracking-tight">NHIỆM VỤ CỦA {studentName.toUpperCase()}</h3>
                <div className="inline-block p-1 rounded-3xl bg-gradient-to-r from-orange-400 to-amber-400">
                    <p className="text-orange-700 font-black text-xl md:text-2xl uppercase bg-white px-10 py-4 rounded-[22px] border-2 border-transparent">
                      {activeSession.operation === 'multiply' 
                        ? (activeSession.tableNumber === 1 ? "9 cộng với một số" : activeSession.tableNumber === 2 ? "8 cộng với một số" : activeSession.tableNumber === 3 ? "7 cộng với một số" : activeSession.tableNumber === 4 ? "6, 5 cộng với một số" : "2, 3, 4 cộng với một số")
                        : (activeSession.tableNumber === 1 ? "11 trừ đi một số" : activeSession.tableNumber === 2 ? "12 trừ đi một số" : activeSession.tableNumber === 3 ? "13 trừ đi một số" : activeSession.tableNumber === 4 ? "14, 15 trừ đi một số" : "16, 17, 18 trừ đi một số")
                      }
                    </p>
                </div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
                {[1, 2, 3].map(exId => {
                  const taskId = `${activeSession.operation}-${activeSession.tableNumber}-${exId}`;
                  const isDone = completedExercisesSession.includes(taskId);
                  return (
                    <button 
                      key={exId} 
                      onClick={() => handleStartGame(activeSession.tableNumber, activeSession.operation, activeSession, exId as 1|2|3)} 
                      className={`${isDone ? 'bg-slate-100 opacity-60 grayscale' : exId === 1 ? 'bg-orange-50 hover:bg-orange-100 border-orange-200 shadow-orange-50' : exId === 2 ? 'bg-amber-50 hover:bg-amber-100 border-amber-200 shadow-amber-50' : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 shadow-emerald-50'} p-10 rounded-[45px] border-4 flex flex-col items-center gap-6 transition-all group shadow-xl hover:-translate-y-2`}
                    >
                      <div className="p-5 bg-white rounded-3xl shadow-inner">{exId === 1 ? <Zap className="text-orange-500 w-14 h-14" /> : exId === 2 ? <Brain className="text-amber-500 w-14 h-14" /> : <MessageSquareQuote className="text-emerald-500 w-14 h-14" />}</div>
                      <span className="font-black text-slate-800 text-2xl uppercase text-center leading-tight">
                        Bài {exId}: {exId === 1 ? 'Tính Nhẩm' : exId === 2 ? 'Tìm Số' : 'Toán Đố'}
                        {isDone && <div className="text-sm text-orange-600 mt-2 font-black bg-orange-50 px-3 py-1 rounded-full border border-orange-100">✓ Xong!</div>}
                      </span>
                    </button>
                  );
                })}
             </div>
             <button onClick={() => setActiveSession(null)} className="text-slate-400 font-black hover:text-red-500 transition-colors uppercase text-sm border-b-2 border-transparent hover:border-red-200 pb-1">Quay lại trang chính</button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-12">
            <h2 className="text-4xl md:text-6xl font-black text-slate-800 text-center animate-pop-up drop-shadow-sm">Chào Em <span className="text-orange-600 underline decoration-orange-200 underline-offset-8">{studentName}</span>! 👋</h2>
            
            <div className="w-full flex flex-col items-center">
               <button onClick={() => setShowRoomInput(true)} className="w-full md:w-auto bg-orange-600 text-white px-12 py-7 rounded-[35px] font-black text-2xl shadow-2xl shadow-orange-100 hover:shadow-orange-200 hover:-translate-y-2 transition-all flex items-center justify-center gap-6 group">
                 <LogIn size={32} className="group-hover:translate-x-1 transition-transform" /> NHẬP MÃ PHÒNG HỌC
               </button>
               
               {showRoomInput && (
                <div className="bg-white/95 backdrop-blur-xl p-10 rounded-[50px] shadow-2xl border-4 border-white animate-slide-up w-full max-w-md mt-10 vivid-card">
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="font-black text-slate-800 text-2xl uppercase tracking-tight">Mã phòng học</h3>
                    <button onClick={() => setShowRoomInput(false)} className="text-slate-400 hover:text-red-500 bg-slate-50 p-2.5 rounded-full transition-all border-2 border-white shadow-sm"><X size={24} /></button>
                  </div>
                  <div className="space-y-8">
                    <input type="text" value={roomIdInput} onChange={(e) => setRoomIdInput(e.target.value)} placeholder="MÃ" className="w-full p-6 rounded-3xl bg-slate-50 border-4 border-slate-50 font-black uppercase text-center text-5xl outline-none focus:border-orange-400 focus:bg-white text-orange-600 tracking-widest transition-all shadow-inner" autoFocus />
                    <button onClick={() => handleJoinRoom()} className="w-full bg-orange-500 text-white py-6 rounded-[30px] font-black text-2xl shadow-xl hover:bg-orange-600 transition-all uppercase tracking-widest">VÀO PHÒNG</button>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white/70 backdrop-blur-md rounded-[60px] p-10 md:p-14 w-full shadow-2xl border-4 border-white vivid-card">
               <div className="flex items-center gap-6 mb-12 border-b-4 border-orange-50 pb-8">
                  <div className="bg-gradient-to-br from-orange-400 to-orange-600 p-5 rounded-[25px] shadow-lg shadow-orange-100"><Calculator size={48} className="text-white" /></div>
                  <h3 className="text-3xl md:text-4xl font-black text-slate-800 uppercase tracking-tight">Luyện Tập Tự Do</h3>
               </div>
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                  <div className="bg-orange-50/70 p-10 rounded-[45px] border-4 border-white shadow-lg relative overflow-hidden group">
                     <div className="absolute top-0 right-0 w-24 h-24 bg-orange-100/50 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150"></div>
                     <span className="relative z-10 block text-orange-700 text-xl font-black uppercase mb-8 tracking-widest opacity-80 border-b-2 border-orange-100 pb-2 w-fit">BẢNG CỘNG</span>
                     <div className="space-y-4 relative z-10">
                        {[1,2,3,4,5].map(i => {
                          const isDone = completedExercisesSession.some(id => id.startsWith(`multiply-${i}-`));
                          return (
                            <button key={i} onClick={() => handleStartGame(i, 'multiply')} className={`w-full ${isDone ? 'bg-white/40 opacity-70' : 'bg-white hover:bg-orange-600 hover:text-white hover:-translate-x-2'} p-5 rounded-[25px] font-black text-lg text-slate-700 transition-all text-left shadow-sm flex justify-between items-center group/item border-2 border-transparent`}>
                              <span className="flex items-center gap-3">
                                {i===1?"9":i===2?"8":i===3?"7":i===4?"6, 5":"2, 3, 4"} cộng với một số 
                                {isDone && <span className="text-xs text-orange-500 font-black italic bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100">XONG</span>}
                              </span> 
                              <ChevronRight size={24} className="opacity-0 group-hover/item:opacity-100 transition-all -translate-x-2 group-hover/item:translate-x-0" />
                            </button>
                          );
                        })}
                     </div>
                  </div>
                  <div className="bg-amber-50/70 p-10 rounded-[45px] border-4 border-white shadow-lg relative overflow-hidden group">
                     <div className="absolute top-0 right-0 w-24 h-24 bg-amber-100/50 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150"></div>
                     <span className="relative z-10 block text-amber-700 text-xl font-black uppercase mb-8 tracking-widest opacity-80 border-b-2 border-amber-100 pb-2 w-fit">BẢNG TRỪ</span>
                     <div className="space-y-4 relative z-10">
                        {[1,2,3,4,5].map(i => {
                          const isDone = completedExercisesSession.some(id => id.startsWith(`divide-${i}-`));
                          return (
                            <button key={i} onClick={() => handleStartGame(i, 'divide')} className={`w-full ${isDone ? 'bg-white/40 opacity-70' : 'bg-white hover:bg-amber-600 hover:text-white hover:-translate-x-2'} p-5 rounded-[25px] font-black text-lg text-slate-700 transition-all text-left shadow-sm flex justify-between items-center group/item border-2 border-transparent`}>
                              <span className="flex items-center gap-3">
                                {i===1?"11":i===2?"12":i===3?"13":i===4?"14, 15":"16, 17, 18"} trừ đi một số 
                                {isDone && <span className="text-xs text-orange-500 font-black italic bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100">XONG</span>}
                              </span> 
                              <ChevronRight size={24} className="opacity-0 group-hover/item:opacity-100 transition-all -translate-x-2 group-hover/item:translate-x-0" />
                            </button>
                          );
                        })}
                     </div>
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen selection:bg-orange-200">
      {view === AppView.ENTRANCE && renderEntrance()}
      {view === AppView.LOGIN && renderLogin()}
      {view === AppView.HOME && renderHome()}
      {view === AppView.STUDENT_GAME && (
        <StudentGame
          questions={[]} 
          tableNumber={Number(localStorage.getItem('temp_selected_group') || 1)}
          operation={localStorage.getItem('temp_selected_op') as any || 'multiply'}
          studentName={studentName}
          sessionId={activeSession?.id}
          durationMinutes={activeSession?.durationMinutes}
          initialExerciseId={Number(localStorage.getItem('temp_initial_ex')) as any || null}
          completedTasksInSession={completedExercisesSession}
          onComplete={(res, exId) => handleStudentComplete(res, exId)}
          onUpdateProgress={handleUpdateResult}
          onExit={() => setView(AppView.HOME)}
        />
      )}
      {view === AppView.TEACHER_DASHBOARD && (
        <TeacherDashboard
          results={results}
          sessions={sessions}
          onExit={() => setView(AppView.ENTRANCE)}
          onAddQuestions={() => {}} 
          onCreateSession={(s) => setSessions(prev => [...prev, s])}
          onDeleteSession={(id) => setSessions(prev => prev.filter(s => s.id !== id))}
          onAddResultManually={(r) => setResults(prev => [...prev, r])}
        />
      )}
    </div>
  );
}