import React, { useState, useEffect, useRef } from 'react';
import { Question, StudentResult, Option } from '../types';
import { Star, CheckCircle, Trophy, ArrowRight, Home, Lightbulb, PartyPopper, ThumbsUp, Timer, Send, Zap, Brain, MessageSquareQuote, Copy, X, Rainbow, Check } from 'lucide-react';
import { generateExercise1, generateExercise2, generateExercise3 } from '../services/mathHelper';

interface StudentGameProps {
  questions: Question[]; 
  tableNumber: number;
  operation: 'multiply' | 'divide';
  studentName: string;
  sessionId?: string;
  durationMinutes?: number;
  initialExerciseId?: 1 | 2 | 3 | null;
  completedTasksInSession: string[]; // List of already done tasks
  onComplete: (result: StudentResult, finishedExerciseId: number) => void;
  onUpdateProgress?: (result: StudentResult) => void;
  onExit: () => void;
}

const VICTORY_ASSETS = [
  { icon: <Star size={100} />, color: 'text-yellow-400', label: 'Tuyệt vời!' },
  { icon: <ThumbsUp size={100} />, color: 'text-orange-500', label: 'Rất tốt!' },
  { icon: <PartyPopper size={100} />, color: 'text-orange-600', label: 'Chúc mừng!' },
  { icon: <Rainbow size={100} />, color: 'text-orange-400', label: 'Quá siêu!' },
  { icon: <Trophy size={100} />, color: 'text-amber-500', label: 'Vô địch!' },
];

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const playSound = (type: 'correct' | 'wrong') => {
  const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContext) return;
  const ctx = new AudioContext();
  const now = ctx.currentTime;
  const createOsc = (freq: number, type: OscillatorType, start: number, dur: number, vol = 0.1) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.start(start);
    osc.stop(start + dur);
  };

  if (type === 'correct') {
    // Âm thanh sinh động hơn: Một chuỗi nốt nhạc vui nhộn tăng dần (Arpeggio)
    const notes = [523.25, 659.25, 783.99, 1046.50]; // Đô5, Mi5, Sol5, Đô6
    notes.forEach((f, i) => {
      createOsc(f, 'triangle', now + (i * 0.07), 0.6, 0.15);
    });
    // Thêm một lớp âm thanh "lấp lánh" ở cao độ cao
    createOsc(1500, 'sine', now + 0.2, 0.3, 0.05);
  } else {
    // Âm thanh sai trầm hơn
    createOsc(110, 'sawtooth', now, 0.4, 0.2);
    createOsc(80, 'sine', now + 0.1, 0.3, 0.2);
  }
};

export const StudentGame: React.FC<StudentGameProps> = ({ tableNumber, operation, studentName, sessionId, durationMinutes, initialExerciseId, completedTasksInSession, onComplete, onUpdateProgress, onExit }) => {
  const [view, setView] = useState<'menu' | 'playing' | 'exercise_complete' | 'end_session'>('menu');
  const [timeLeft, setTimeLeft] = useState(durationMinutes ? durationMinutes * 60 : 0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionRecordId = useRef(Math.random().toString(36).substr(2, 9).toUpperCase());
  const [copyStatus, setCopyStatus] = useState(false);

  const [exercises, setExercises] = useState<{
    1: { questions: Question[], status: 'unlocked' | 'completed', score: number },
    2: { questions: Question[], status: 'unlocked' | 'completed', score: number },
    3: { questions: Question[], status: 'unlocked' | 'completed', score: number },
  }>({
    1: { questions: [], status: 'unlocked', score: 0 },
    2: { questions: [], status: 'unlocked', score: 0 },
    3: { questions: [], status: 'unlocked', score: 0 }
  });

  const [currentExerciseId, setCurrentExerciseId] = useState<1 | 2 | 3 | null>(null);
  const [sessionHistory, setSessionHistory] = useState<{questionText: string, isCorrect: boolean}[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [attempts, setAttempts] = useState(0); 
  const [showNext, setShowNext] = useState(false);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [feedbackAnim, setFeedbackAnim] = useState<'fireworks' | 'sad' | null>(null);
  const [victoryAsset, setVictoryAsset] = useState<any>(null);
  const [hintVisible, setHintVisible] = useState(false);
  const [wrongSelections, setWrongSelections] = useState<string[]>([]);

  const startExercise = (id: 1|2|3) => {
    const taskId = `${operation}-${tableNumber}-${id}`;
    if (completedTasksInSession.includes(taskId)) {
      alert("Bài này em đã làm rồi. Muốn làm lại em hãy thoát ra và đăng nhập lại nhé!");
      return;
    }

    setCurrentExerciseId(id);
    setView('playing');
    setQIndex(0);
    setAttempts(0);
    setWrongSelections([]);
    setShowNext(false);
    setFeedback('none');
  };

  const getTopicName = () => {
    if (operation === 'divide') {
      const subTitles = ["", "11 trừ đi một số", "12 trừ đi một số", "13 trừ đi một số", "14, 15 trừ đi một số", "16, 17, 18 trừ đi một số"];
      return subTitles[tableNumber] || "Bảng Trừ Có Nhớ";
    }
    const titles = ["", "9 cộng với một số", "8 cộng với một số", "7 cộng với một số", "6, 5 cộng với một số", "2, 3, 4 cộng với một số"];
    return titles[tableNumber] || "Bảng Cộng Có Nhớ";
  };

  const createResultObject = () => {
    const totalPossible = (exercises[1].status === 'completed' ? 10 : 0) + 
                          (exercises[2].status === 'completed' ? 10 : 0) + 
                          (exercises[3].status === 'completed' ? 10 : 0);
    
    return {
      id: sessionRecordId.current,
      studentName,
      topic: getTopicName(),
      sessionId,
      score: exercises[1].score + exercises[2].score + exercises[3].score,
      totalQuestions: totalPossible || 10,
      timestamp: Date.now(),
      exerciseScores: { ex1: exercises[1].score, ex2: exercises[2].score, ex3: exercises[3].score },
      details: sessionHistory
    } as StudentResult;
  };

  const finishSession = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const result = createResultObject();
    if (exercises[1].status === 'completed') onComplete(result, 1);
    if (exercises[2].status === 'completed') onComplete(result, 2);
    if (exercises[3].status === 'completed') onComplete(result, 3);
    if (exercises[1].status !== 'completed' && exercises[2].status !== 'completed' && exercises[3].status !== 'completed') {
        onComplete(result, 0); 
    }
    setView('end_session');
  };

  const finishExercise = () => {
    if (!currentExerciseId) return;
    setExercises(prev => ({
      ...prev,
      [currentExerciseId]: { ...prev[currentExerciseId], status: 'completed' as const }
    }));
    setView('exercise_complete');
  };

  useEffect(() => {
    setExercises({
      1: { questions: generateExercise1(tableNumber, operation), status: 'unlocked', score: 0 },
      2: { questions: generateExercise2(tableNumber, operation), status: 'unlocked', score: 0 },
      3: { questions: generateExercise3(tableNumber, operation), status: 'unlocked', score: 0 },
    });
    if (initialExerciseId) {
      setTimeout(() => startExercise(initialExerciseId), 500);
    }
  }, [tableNumber, operation, initialExerciseId]);

  useEffect(() => {
    if (durationMinutes && view === 'playing') {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) { finishSession(); return 0; }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [view, durationMinutes]);

  const handleAnswer = (option: Option) => {
    if (showNext || !currentExerciseId) return;
    const currentList = exercises[currentExerciseId].questions;
    const q = currentList[qIndex];
    if (attempts === 0) setSessionHistory(p => [...p, { questionText: q.text, isCorrect: option.isCorrect }]);
    
    if (option.isCorrect) {
      playSound('correct');
      const questionNumber = qIndex + 1;
      let assetIndex = questionNumber % 5; 
      setVictoryAsset(VICTORY_ASSETS[assetIndex]);
      
      if (attempts === 0) {
        // Bài 3: 5 câu, mỗi câu 2 điểm = 10 điểm. Bài 1, 2: 10 câu, mỗi câu 1 điểm = 10 điểm.
        const pointPerQuestion = currentExerciseId === 3 ? 2 : 1;
        setExercises(p => ({ 
          ...p, 
          [currentExerciseId]: { 
            ...p[currentExerciseId], 
            score: p[currentExerciseId].score + pointPerQuestion 
          } 
        }));
      }
      
      setFeedback('correct');
      setShowNext(true);
      setTimeout(() => setVictoryAsset(null), 1500);
    } else {
      playSound('wrong');
      setAttempts(a => a + 1);
      setFeedback('wrong'); 
      setHintVisible(true);
      setWrongSelections(p => [...p, option.id]);
    }
  };

  const nextQuestion = () => {
    if (!currentExerciseId) return;
    setFeedback('none');
    setHintVisible(false);
    setShowNext(false);
    setAttempts(0);
    setWrongSelections([]);
    const currentList = exercises[currentExerciseId].questions;
    if (qIndex < currentList.length - 1) setQIndex(i => i + 1);
    else finishExercise();
  };

  const getGeneratedToken = () => {
    const result = createResultObject();
    return btoa(unescape(encodeURIComponent(JSON.stringify(result))));
  };

  if (view === 'menu') {
    const totalCurrent = exercises[1].score + exercises[2].score + exercises[3].score;
    const maxPossibleSoFar = (exercises[1].status === 'completed' ? 10 : 0) + 
                             (exercises[2].status === 'completed' ? 10 : 0) + 
                             (exercises[3].status === 'completed' ? 10 : 0);
    const anyDone = exercises[1].status === 'completed' || exercises[2].status === 'completed' || exercises[3].status === 'completed';

    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-100 via-white to-amber-100 p-6 font-nunito flex flex-col items-center">
        <div className="w-full max-w-4xl">
           <div className="flex justify-between items-center mb-10">
              <button onClick={onExit} className="bg-white p-4 rounded-3xl shadow-xl text-slate-400 hover:text-orange-500 transition-all border-2 border-white"><Home size={30} /></button>
              <div className="text-center">
                 <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight drop-shadow-sm">{getTopicName()}</h1>
                 <p className="text-orange-500 font-black text-sm uppercase tracking-widest mt-1 bg-white/50 px-4 py-1 rounded-full border border-white inline-block">Học sinh: {studentName}</p>
              </div>
              <div className="w-12"></div>
           </div>

           <div className="mb-10 p-12 rounded-[50px] bg-white/80 backdrop-blur-md border-4 border-white shadow-2xl flex flex-col items-center vivid-card overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-400 via-amber-400 to-orange-400"></div>
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 opacity-70">Điểm hiện tại của em</span>
              <div className="text-8xl md:text-9xl font-black text-orange-600 tracking-tighter flex items-end">
                {totalCurrent}<span className="text-2xl md:text-4xl text-slate-300 ml-4 mb-3">/{maxPossibleSoFar || "..."}</span>
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((id) => {
                const taskId = `${operation}-${tableNumber}-${id}`;
                const isAlreadyCompleted = completedTasksInSession.includes(taskId) || exercises[id as 1|2|3].status === 'completed';
                
                return (
                  <button 
                    key={id} 
                    onClick={() => startExercise(id as 1|2|3)} 
                    disabled={isAlreadyCompleted}
                    className={`bg-white/90 backdrop-blur-sm rounded-[45px] p-10 shadow-xl border-4 border-white transition-all text-left group relative overflow-hidden flex flex-col ${isAlreadyCompleted ? 'bg-slate-50 opacity-60 grayscale cursor-not-allowed' : 'hover:-translate-y-2 hover:shadow-2xl hover:border-orange-300 cursor-pointer'}`}
                  >
                    <div className="flex justify-between items-center mb-8 relative z-10">
                        <span className={`px-5 py-2 rounded-2xl font-black text-xs uppercase tracking-widest ${id === 1 ? 'bg-orange-50 text-orange-600' : id === 2 ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>Bài {id}</span>
                        {isAlreadyCompleted && <CheckCircle className="text-orange-500 w-8 h-8" />}
                    </div>
                    <div className="flex items-center gap-4 mb-6 relative z-10">
                      <div className="p-4 bg-slate-50 rounded-2xl group-hover:bg-white transition-colors">{id === 1 ? <Zap size={32} className="text-orange-500" /> : id === 2 ? <Brain size={32} className="text-amber-500" /> : <MessageSquareQuote size={32} className="text-emerald-500" />}</div>
                      <h3 className="text-2xl font-black text-slate-800 leading-tight">{id === 1 ? 'Tính nhẩm' : id === 2 ? 'Tìm Số' : 'Toán đố'}</h3>
                    </div>
                    <div className="mt-auto relative z-10">
                        <p className="text-3xl font-black text-slate-700">{exercises[id as 1|2|3].score}<span className="text-base text-slate-300 ml-2">/10</span></p>
                        {isAlreadyCompleted && <div className="text-[10px] font-black text-orange-600 uppercase mt-2 bg-orange-50 px-3 py-1 rounded-full border border-orange-100 w-fit">Hoàn thành</div>}
                    </div>
                  </button>
                );
              })}
           </div>

           {anyDone && (
              <div className="mt-14">
                <button onClick={finishSession} className="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-white text-2xl font-black py-7 rounded-[35px] shadow-2xl shadow-orange-100 transition-all flex items-center justify-center gap-6 uppercase tracking-widest border-4 border-white">NỘP BÀI CHO CÔ <Send size={32} /></button>
              </div>
           )}
        </div>
      </div>
    );
  }

  if (view === 'exercise_complete') {
    return (
      <div className="min-h-screen bg-gradient-to-tr from-orange-200 to-white flex items-center justify-center p-6 font-nunito">
        <div className="bg-white/90 backdrop-blur-xl rounded-[60px] shadow-2xl p-12 md:p-16 max-w-md w-full text-center border-4 border-white animate-pop-up vivid-card">
          <div className="w-28 h-28 bg-orange-50 rounded-[40px] flex items-center justify-center mx-auto mb-10 shadow-inner"><PartyPopper size={60} className="text-orange-600 animate-bounce" /></div>
          <h2 className="text-3xl md:text-4xl font-black text-slate-800 mb-4">Hoàn Thành!</h2>
          <p className="text-lg text-slate-400 font-bold mb-12">Em đã làm xong bài tập này rồi đó!</p>
          <div className="space-y-6">
            <button onClick={() => setView('menu')} className="w-full bg-orange-600 hover:bg-orange-700 text-white py-5 rounded-3xl text-xl font-black shadow-lg shadow-orange-100 transition-all flex items-center justify-center gap-4">XEM BÀI KHÁC <ArrowRight size={24} /></button>
            <button onClick={finishSession} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 py-5 rounded-3xl text-xl font-black transition-all">NỘP BÀI LUÔN</button>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'playing' && currentExerciseId) {
    const qList = exercises[currentExerciseId].questions;
    const q = qList[qIndex];
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-orange-50 font-nunito flex flex-col items-center p-6">
         {victoryAsset && (
            <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center pointer-events-none text-center bg-white/20 backdrop-blur-sm">
               <div className={`${victoryAsset.color} animate-pop-up drop-shadow-2xl`}>{victoryAsset.icon}</div>
               <div className={`text-3xl md:text-5xl font-black ${victoryAsset.color} bg-white px-12 py-5 rounded-[35px] border-4 border-white shadow-2xl mt-10 uppercase italic tracking-wider`}>{victoryAsset.label}</div>
            </div>
         )}
         <div className="w-full max-w-4xl z-10">
            <div className="flex justify-between items-center mb-10">
               <div className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-2xl border-2 border-white font-black text-orange-600 text-base shadow-xl">{sessionId ? formatTime(timeLeft) : "Tự luyện"}</div>
               <div className="bg-white/80 backdrop-blur-sm px-6 py-3 rounded-2xl border-2 border-white font-black text-amber-600 text-base shadow-xl">Câu {qIndex+1}/{qList.length}</div>
            </div>
            <div className={`bg-white/95 backdrop-blur-md rounded-[60px] shadow-2xl p-12 md:p-16 border-8 transition-all relative overflow-hidden vivid-card ${feedback === 'correct' ? 'border-orange-200' : feedback === 'wrong' ? 'border-red-100' : 'border-white'}`}>
               <h2 className={`font-black text-slate-800 mb-14 leading-tight relative z-10 ${currentExerciseId === 3 ? 'text-2xl md:text-3xl text-left bg-slate-50/70 p-10 rounded-[40px] border-2 border-white shadow-inner' : 'text-6xl md:text-8xl tracking-tighter'}`}>{q.text}</h2>
               <div className="grid grid-cols-2 gap-6 md:gap-10 relative z-10">
                  {q.options.map(opt => (
                    <button key={opt.id} onClick={() => handleAnswer(opt)} disabled={showNext || wrongSelections.includes(opt.id)} className={`p-8 rounded-[40px] text-5xl font-black transition-all border-4 shadow-xl ${showNext ? (opt.isCorrect ? 'bg-orange-500 text-white border-white scale-105' : 'opacity-20 border-transparent') : (wrongSelections.includes(opt.id) ? 'bg-red-50 text-red-200 border-red-100' : 'bg-white text-slate-600 border-slate-50 hover:border-orange-200 hover:shadow-orange-50 active:scale-95')}`}>{opt.text}</button>
                  ))}
               </div>
               {hintVisible && !showNext && <div className="mt-12 p-6 bg-yellow-50 rounded-3xl border-2 border-yellow-200 text-yellow-800 font-bold text-lg flex items-center justify-center gap-3 animate-slide-up shadow-sm"><Lightbulb size={30} className="text-yellow-600"/> <span>Cô gợi ý: {q.hint}</span></div>}
               {showNext && <button onClick={nextQuestion} className="mt-14 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-700 text-white text-2xl font-black py-6 px-14 rounded-full shadow-2xl shadow-orange-100 flex items-center gap-6 mx-auto animate-bounce uppercase border-4 border-white tracking-widest">TIẾP THEO <ArrowRight size={32} /></button>}
            </div>
         </div>
      </div>
    );
  }

  if (view === 'end_session') {
    const total = exercises[1].score + exercises[2].score + exercises[3].score;
    const finalDenominator = (exercises[1].status === 'completed' ? 10 : 0) + 
                             (exercises[2].status === 'completed' ? 10 : 0) + 
                             (exercises[3].status === 'completed' ? 10 : 0) || 10;
    const token = getGeneratedToken();

    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-100 via-amber-50 to-orange-100 flex items-center justify-center p-6 font-nunito">
         <div className="bg-white/90 backdrop-blur-xl rounded-[70px] shadow-[0_40px_60px_-15px_rgba(0,0,0,0.1)] p-12 md:p-16 max-w-lg w-full text-center border-8 border-white animate-pop-up vivid-card relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-orange-400 via-amber-400 to-orange-400"></div>
            <div className="bg-orange-50 w-32 h-32 rounded-[45px] flex items-center justify-center mx-auto mb-10 shadow-inner border-2 border-white"><Trophy className="w-20 h-20 text-orange-500" /></div>
            <h1 className="text-4xl font-black text-slate-800 mb-3">Thật Tuyệt Vời!</h1>
            <p className="text-lg text-slate-400 font-bold mb-12 uppercase tracking-[0.2em] italic underline decoration-orange-100 underline-offset-8">{studentName} đã hoàn thành!</p>
            <div className="text-9xl font-black text-orange-600 mb-14 tracking-tighter flex items-end justify-center drop-shadow-xl">{total}<span className="text-3xl text-slate-200 ml-4 mb-5">/{finalDenominator}</span></div>
            
            <div className="bg-orange-50/50 p-8 rounded-[45px] border-4 border-orange-100 mb-12 shadow-inner">
              <p className="text-orange-600 font-black mb-6 uppercase tracking-widest text-xs">Mã kết quả để gửi cô:</p>
              <div className="bg-white p-5 rounded-2xl border-2 border-orange-100 mb-8 flex items-center justify-center overflow-hidden shadow-sm">
                 <p className="text-xs text-orange-300 truncate font-mono tracking-tighter">{token}</p>
              </div>
              <button onClick={() => { 
                  navigator.clipboard.writeText(`Mã kết quả: ${token}`);
                  setCopyStatus(true);
                  setTimeout(() => setCopyStatus(false), 2000);
              }} className={`w-full py-5 rounded-[30px] font-black text-2xl shadow-xl flex items-center justify-center gap-4 transition-all border-4 border-white ${copyStatus ? 'bg-orange-500 text-white scale-95 shadow-none' : 'bg-orange-600 text-white hover:bg-orange-700 hover:shadow-orange-100'}`}>
                  {copyStatus ? <Check size={32}/> : <Copy size={32}/>} 
                  {copyStatus ? 'ĐÃ CHÉP!' : 'CHÉP MÃ KẾT QUẢ'}
              </button>
            </div>
            <button onClick={onExit} className="text-slate-400 font-black hover:text-red-500 transition-colors uppercase text-sm tracking-widest border-b-2 border-transparent hover:border-red-100 pb-1">Quay về trang chủ</button>
         </div>
      </div>
    );
  }
  return null;
};