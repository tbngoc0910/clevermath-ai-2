import React, { useState } from 'react';
import { StudentResult, Question, ExamSession } from '../types';
import { 
  LayoutDashboard, Users, Brain, Timer, DownloadCloud, Copy, Trash2, Eye, X, 
  FileDown, Lock, CheckCircle, AlertCircle, ClipboardList, Check, Download, 
  FileText, Plus, Calendar, Link as LinkIcon, Printer, FileCheck 
} from 'lucide-react';

interface TeacherDashboardProps {
  results: StudentResult[];
  sessions: ExamSession[];
  onExit: () => void;
  onAddQuestions: (newQuestions: Question[]) => void;
  onCreateSession: (session: ExamSession) => void;
  onDeleteSession: (id: string) => void;
  onAddResultManually?: (result: StudentResult) => void;
}

const topicOptions = [
  { label: "9 cộng với một số", table: 1, op: 'multiply' as const },
  { label: "8 cộng với một số", table: 2, op: 'multiply' as const },
  { label: "7 cộng với một số", table: 3, op: 'multiply' as const },
  { label: "6, 5 cộng với một số", table: 4, op: 'multiply' as const },
  { label: "2, 3, 4 cộng với một số", table: 5, op: 'multiply' as const },
  { label: "11 trừ đi một số", table: 1, op: 'divide' as const },
  { label: "12 trừ đi một số", table: 2, op: 'divide' as const },
  { label: "13 trừ đi một số", table: 3, op: 'divide' as const },
  { label: "14, 15 trừ đi một số", table: 4, op: 'divide' as const },
  { label: "16, 17, 18 trừ đi một số", table: 5, op: 'divide' as const },
];

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ results, sessions, onExit, onAddQuestions, onCreateSession, onDeleteSession, onAddResultManually }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'sessions' | 'history'>('overview');
  const [selectedResult, setSelectedResult] = useState<StudentResult | null>(null);
  const [importToken, setImportToken] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const [authorizedSessionId, setAuthorizedSessionId] = useState<string | null>(null);
  const [sessionInput, setSessionInput] = useState('');
  const [newSessionName, setNewSessionName] = useState('');
  const [selectedTopicIndex, setSelectedTopicIndex] = useState(0);
  const [newSessionDur, setNewSessionDur] = useState(15);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const collectedResults = results.filter(r => 
    r.sessionId && sessions.some(s => s.id === r.sessionId)
  );

  const correctCount = collectedResults.reduce((acc, curr) => acc + curr.score, 0);
  const totalAttempts = collectedResults.reduce((acc, curr) => acc + curr.totalQuestions, 0);
  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 0;

  const handleCreateSession = () => {
    if (!newSessionName.trim()) return alert("Nhập tên phòng");
    const selectedTopic = topicOptions[selectedTopicIndex];
    const smartId = `M${selectedTopic.table}${newSessionDur}${Math.random().toString(36).substring(2, 4).toUpperCase()}`;
    onCreateSession({ id: smartId, name: newSessionName, tableNumber: selectedTopic.table, operation: selectedTopic.op, durationMinutes: newSessionDur, startTime: Date.now(), isActive: true });
    setNewSessionName('');
    setActiveTab('sessions');
  };

  const copyToClipboard = (text: string, type: 'code' | 'link') => {
    navigator.clipboard.writeText(text);
    setCopyFeedback(type);
    setTimeout(() => setCopyFeedback(null), 2000);
  };

  const handleImportResult = () => {
    try {
      const match = importToken.match(/Mã kết quả: (.*)/);
      const tokenRaw = match ? match[1] : importToken;
      const decodedData = decodeURIComponent(escape(atob(tokenRaw.trim())));
      const resultData = JSON.parse(decodedData) as StudentResult;
      
      if (onAddResultManually) {
        onAddResultManually(resultData);
        setImportSuccess(true);
        setImportToken('');
        
        setTimeout(() => { 
          setImportSuccess(false); 
          setShowImportBox(false); 
          setActiveTab('history'); 
          setAuthorizedSessionId(resultData.sessionId || "TẤT CẢ");
        }, 800);
      }
    } catch (e) { alert("Mã không đúng! Em hãy kiểm tra lại mã kết quả nhé."); }
  };

  const handleExportExcel = () => {
    let dataToExport = (authorizedSessionId === "TẤT CẢ" || !authorizedSessionId) ? results : results.filter(r => r.sessionId === authorizedSessionId);
    let csvContent = "\uFEFFTên,Chủ đề,Điểm,Thời gian\n";
    dataToExport.forEach(r => { csvContent += `"${r.studentName}","${r.topic}",${r.score}/${r.totalQuestions},"${new Date(r.timestamp).toLocaleString()}"\n`; });
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `KetQua_Phong_${authorizedSessionId || 'Chung'}.csv`;
    link.click();
  };

  const handleExportPDF = (result: StudentResult) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const html = `
      <html>
        <head>
          <title>Bao_Cao_${result.studentName.replace(/\s+/g, '_')}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800&display=swap');
            body { font-family: 'Nunito', sans-serif; padding: 40px; color: #1e293b; background: #fff; line-height: 1.5; }
            .report-card { max-width: 800px; margin: 0 auto; border: 4px solid #f97316; padding: 40px; border-radius: 24px; position: relative; }
            .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 80px; color: rgba(249, 115, 22, 0.05); font-weight: 900; pointer-events: none; white-space: nowrap; z-index: 0; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; position: relative; z-index: 1; }
            .title { color: #f97316; font-size: 28px; font-weight: 800; text-transform: uppercase; margin: 0; }
            .subtitle { color: #94a3b8; font-size: 14px; font-weight: 700; margin-top: 5px; }
            .score-badge { display: flex; align-items: center; justify-content: center; background: #fff7ed; border: 2px solid #ffedd5; padding: 20px; border-radius: 20px; margin: 20px 0 30px; position: relative; z-index: 1; }
            .score-num { font-size: 54px; font-weight: 900; color: #f97316; margin-right: 15px; }
            .score-text { text-align: left; }
            .score-label { font-size: 10px; font-weight: 800; color: #fb923c; text-transform: uppercase; letter-spacing: 1px; }
            .score-accuracy { font-size: 18px; font-weight: 800; color: #1e293b; }
            .student-info { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; margin-bottom: 30px; position: relative; z-index: 1; }
            .info-box { background: #fff7ed; padding: 15px; border-radius: 12px; border: 1px solid #f1f5f9; }
            .info-label { font-size: 10px; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-bottom: 4px; }
            .info-value { font-size: 16px; font-weight: 700; color: #334155; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; position: relative; z-index: 1; }
            th { text-align: left; padding: 12px; background: #fff7ed; color: #475569; font-size: 11px; font-weight: 800; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 13px; font-weight: 600; }
            .status { font-weight: 800; font-size: 11px; padding: 4px 8px; border-radius: 6px; display: inline-block; }
            .status-ok { color: #f97316; background: #fff7ed; }
            .status-no { color: #dc2626; background: #fef2f2; }
            .footer { margin-top: 40px; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 10px; color: #94a3b8; font-weight: 700; position: relative; z-index: 1; }
            @media print {
              body { padding: 0; }
              .report-card { border: 2px solid #f97316; box-shadow: none; border-radius: 0; width: 100%; max-width: none; }
              @page { margin: 1cm; }
            }
          </style>
        </head>
        <body>
          <div class="report-card">
            <div class="watermark">CÙNG EM HỌC TOÁN</div>
            <div class="header">
              <h1 class="title">Báo Cáo Kết Quả Chi Tiết</h1>
              <div class="subtitle">Hệ thống Luyện tập Toán Tiểu học Tương tác</div>
            </div>
            
            <div class="score-badge">
              <div class="score-num">${result.score}/${result.totalQuestions}</div>
              <div class="score-text">
                <div class="score-label">Độ chính xác</div>
                <div class="score-accuracy">${Math.round((result.score/result.totalQuestions)*100)}% Hoàn thành</div>
              </div>
            </div>
            
            <div class="student-info">
              <div class="info-box"><div class="info-label">Học sinh</div><div class="info-value">${result.studentName}</div></div>
              <div class="info-box"><div class="info-label">Chủ đề</div><div class="info-value">${result.topic}</div></div>
              <div class="info-box"><div class="info-label">Mã phòng</div><div class="info-value">${result.sessionId || 'Luyện tập tự do'}</div></div>
              <div class="info-box"><div class="info-label">Thời gian nộp</div><div class="info-value">${new Date(result.timestamp).toLocaleString('vi-VN')}</div></div>
            </div>
            
            <table>
              <thead>
                <tr><th width="40">STT</th><th>Câu hỏi</th><th width="120">Kết quả</th></tr>
              </thead>
              <tbody>
                ${result.details.map((d, i) => `
                  <tr>
                    <td>${i+1}</td>
                    <td>${d.questionText}</td>
                    <td><span class="status ${d.isCorrect ? 'status-ok' : 'status-no'}">${d.isCorrect ? '✓ ĐÚNG' : '✗ SAI'}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            
            <div class="footer">
              Báo cáo được trích xuất từ Cùng Em Học Toán. Giáo viên vui lòng chọn "Lưu dưới dạng PDF" khi hộp thoại in hiện lên để tải file về máy.
            </div>
          </div>
          <script>
            window.onload = () => {
              window.print();
            };
          </script>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <div className="max-w-6xl mx-auto p-6 font-nunito bg-transparent min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <h1 className="text-3xl font-black text-slate-800 flex items-center gap-4">
          <div className="bg-orange-600 p-3 rounded-2xl shadow-lg shadow-orange-100"><LayoutDashboard className="text-white w-8 h-8" /></div>
          Bảng Điều Khiển Giáo Viên
        </h1>
        <div className="flex bg-white/80 backdrop-blur-md p-1.5 rounded-[25px] shadow-xl border-4 border-white w-full md:w-auto">
           <button onClick={() => setActiveTab('overview')} className={`flex-1 md:flex-none px-6 py-3 rounded-2xl font-black text-sm whitespace-nowrap transition-all ${activeTab === 'overview' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-400'}`}>TỔNG QUAN</button>
           <button onClick={() => setActiveTab('sessions')} className={`flex-1 md:flex-none px-6 py-3 rounded-2xl font-black text-sm whitespace-nowrap transition-all ${activeTab === 'sessions' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-400'}`}>PHÒNG HỌC</button>
           <button onClick={() => setActiveTab('history')} className={`flex-1 md:flex-none px-6 py-3 rounded-2xl font-black text-sm whitespace-nowrap transition-all ${activeTab === 'history' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-400'}`}>BẢNG ĐIỂM</button>
           <button onClick={onExit} className="px-6 py-3 text-red-500 font-black text-sm ml-2 hover:bg-red-50 rounded-2xl transition-all uppercase tracking-widest">THOÁT</button>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-8 animate-pop-up">
           <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              <div className="bg-white/90 backdrop-blur-sm p-8 rounded-[40px] border-4 border-white shadow-xl flex items-center gap-6 group hover:shadow-2xl transition-all vivid-card">
                 <div className="bg-orange-100 p-5 rounded-3xl group-hover:bg-orange-200 transition-colors"><Users className="w-10 h-10 text-orange-600" /></div>
                 <div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Bài nộp (Phòng)</p>
                    <p className="text-4xl font-black text-slate-800 tracking-tighter">{collectedResults.length}</p>
                 </div>
              </div>
              <div className="bg-white/90 backdrop-blur-sm p-8 rounded-[40px] border-4 border-white shadow-xl flex items-center gap-6 group hover:shadow-2xl transition-all vivid-card">
                 <div className="bg-amber-100 p-5 rounded-3xl group-hover:bg-amber-200 transition-colors"><Brain className="w-10 h-10 text-amber-600" /></div>
                 <div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Độ chính xác tb</p>
                    <p className="text-4xl font-black text-slate-800 tracking-tighter">{accuracy}%</p>
                 </div>
              </div>
              <div className="bg-white/90 backdrop-blur-sm p-8 rounded-[40px] border-4 border-white shadow-xl flex items-center gap-6 group hover:shadow-2xl transition-all vivid-card">
                 <div className="bg-purple-100 p-5 rounded-3xl group-hover:bg-purple-200 transition-colors"><Timer className="w-10 h-10 text-purple-600" /></div>
                 <div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Phòng đang mở</p>
                    <p className="text-4xl font-black text-slate-800 tracking-tighter">{sessions.length}</p>
                 </div>
              </div>
           </div>

           <div className="bg-white/90 backdrop-blur-md p-10 rounded-[50px] shadow-2xl border-4 border-white relative overflow-hidden group vivid-card">
              <div className="absolute top-0 right-0 w-48 h-48 bg-orange-50 rounded-full -mr-24 -mt-24 opacity-50 group-hover:scale-150 transition-transform duration-700"></div>
              <div className="flex justify-between items-center mb-8 relative z-10">
                 <h3 className="text-2xl font-black text-slate-800 flex items-center gap-4"><DownloadCloud className="text-orange-600 w-8 h-8"/> Thu bài từ học sinh</h3>
                 <button onClick={() => setShowImportBox(!showImportBox)} className="text-orange-600 font-black text-sm bg-orange-50 px-6 py-2 rounded-full hover:bg-orange-100 transition-all border-2 border-white shadow-sm">{showImportBox ? "ĐÓNG LẠI" : "NHẬP MÃ KẾT QUẢ"}</button>
              </div>
              {showImportBox && (
                <div className="space-y-6 animate-slide-down relative z-10">
                   <textarea value={importToken} onChange={e => setImportToken(e.target.value)} placeholder="Dán mã kết quả học sinh gửi vào đây..." className="w-full h-40 p-6 rounded-3xl border-4 border-slate-50 bg-slate-50 outline-none font-bold text-lg focus:bg-white focus:border-orange-300 transition-all shadow-inner"></textarea>
                   <button onClick={handleImportResult} className={`w-full text-white py-5 rounded-[30px] font-black text-xl flex items-center justify-center gap-4 shadow-xl transition-all ${importSuccess ? 'bg-orange-500 scale-95' : 'bg-orange-600 hover:bg-orange-700 hover:shadow-orange-100'}`}>
                     {importSuccess ? <Check size={28} /> : <Download size={28} />} XÁC NHẬN NHẬN BÀI
                   </button>
                </div>
              )}
           </div>
        </div>
      )}

      {activeTab === 'sessions' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-pop-up">
           <div className="bg-white/90 backdrop-blur-md p-8 rounded-[45px] shadow-2xl border-4 border-white h-fit sticky top-10 vivid-card">
              <h3 className="text-2xl font-black mb-8 text-slate-800 uppercase tracking-tight">Mở phòng mới</h3>
              <div className="space-y-6">
                 <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2 mb-3 block">Tên bài tập</label>
                    <input type="text" value={newSessionName} onChange={e => setNewSessionName(e.target.value)} placeholder="VD: Bài tập cuối tuần..." className="w-full p-5 rounded-2xl border-4 border-slate-50 bg-slate-50 outline-none font-bold text-lg focus:bg-white focus:border-orange-300 transition-all shadow-inner" />
                 </div>
                 <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2 mb-3 block">Chủ đề bài học</label>
                    <select value={selectedTopicIndex} onChange={e => setSelectedTopicIndex(Number(e.target.value))} className="w-full p-5 rounded-2xl border-4 border-slate-50 bg-slate-50 font-bold text-lg outline-none focus:bg-white appearance-none shadow-inner cursor-pointer">
                       {topicOptions.map((opt, idx) => <option key={idx} value={idx}>{opt.label}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2 mb-3 block">Thời gian làm bài</label>
                    <div className="flex gap-4">
                       {[15, 30, 45].map(m => <button key={m} onClick={() => setNewSessionDur(m)} className={`flex-1 py-4 rounded-2xl font-black text-lg transition-all border-4 shadow-sm ${newSessionDur === m ? 'bg-orange-600 text-white border-orange-600' : 'bg-white text-slate-400 border-white hover:border-orange-100'}`}>{m}p</button>)}
                    </div>
                 </div>
                 <button onClick={handleCreateSession} className="w-full bg-orange-600 text-white font-black py-5 rounded-[30px] shadow-xl hover:bg-orange-700 hover:shadow-orange-100 transition-all uppercase tracking-widest text-lg mt-4 border-4 border-white">TẠO PHÒNG NGAY</button>
              </div>
           </div>
           <div className="lg:col-span-2 space-y-6">
              <h3 className="font-black text-slate-400 text-xs uppercase tracking-widest px-4">Danh sách phòng đang mở ({sessions.length})</h3>
              {sessions.slice().reverse().map(s => (
                <div key={s.id} className="bg-white/90 backdrop-blur-sm p-8 rounded-[45px] shadow-xl border-4 border-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 group hover:shadow-2xl transition-all vivid-card">
                   <div className="flex items-center gap-6">
                      <div className="bg-gradient-to-br from-orange-500 to-amber-700 text-white w-20 h-20 rounded-3xl flex items-center justify-center font-black text-2xl shadow-xl shadow-orange-50 rotate-3 group-hover:rotate-0 transition-transform">{s.id}</div>
                      <div>
                         <h4 className="font-black text-slate-800 text-2xl mb-1">{s.name}</h4>
                         <p className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                           <Timer size={16}/> {s.durationMinutes} phút • {topicOptions.find(o => o.table === s.tableNumber && o.op === s.operation)?.label}
                         </p>
                      </div>
                   </div>
                   <div className="flex items-center gap-3 w-full sm:w-auto">
                      <button onClick={() => copyToClipboard(s.id, 'code')} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-50 text-slate-500 px-5 py-3 rounded-2xl font-black text-xs border-2 border-slate-100 transition-all hover:bg-white hover:border-orange-200">
                        {copyFeedback === 'code' ? <Check size={18}/> : <Copy size={18}/>} MÃ
                      </button>
                      <button onClick={() => copyToClipboard(`${window.location.origin}${window.location.pathname}?room=${s.id}`, 'link')} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-orange-50 text-orange-600 px-5 py-3 rounded-2xl font-black text-xs border-2 border-orange-100 transition-all hover:bg-white hover:border-orange-300">
                        {copyFeedback === 'link' ? <Check size={18}/> : <LinkIcon size={18}/>} LINK
                      </button>
                      <button onClick={() => onDeleteSession(s.id)} className="p-4 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all border-2 border-transparent hover:border-red-100"><Trash2 size={24} /></button>
                   </div>
                </div>
              ))}
              {sessions.length === 0 && <div className="text-center py-28 text-slate-300 font-black uppercase text-base tracking-[0.2em] border-8 border-dashed border-white rounded-[60px] bg-white/20">Chưa có phòng học nào</div>}
           </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-8 animate-pop-up">
           {!authorizedSessionId ? (
              <div className="flex flex-col items-center justify-center py-20">
                  <div className="bg-white/90 backdrop-blur-xl p-12 rounded-[60px] shadow-2xl border-4 border-white max-w-md w-full text-center vivid-card">
                      <div className="w-24 h-24 bg-slate-50 rounded-[40px] flex items-center justify-center mx-auto mb-10 border-4 border-white shadow-inner"><Lock size={40} className="text-slate-300" /></div>
                      <h3 className="text-2xl font-black text-slate-800 mb-6 uppercase tracking-tight">Truy cập bảng điểm</h3>
                      <input type="text" value={sessionInput} onChange={e => setSessionInput(e.target.value)} placeholder="MÃ PHÒNG" className="w-full p-6 rounded-[30px] border-4 border-slate-50 bg-slate-50 font-black uppercase text-4xl text-center outline-none mb-8 focus:border-orange-300 focus:bg-white transition-all shadow-inner tracking-[0.3em] text-orange-600" />
                      <button onClick={() => setAuthorizedSessionId(sessionInput.toUpperCase().trim() || "TẤT CẢ")} className="w-full bg-orange-600 text-white font-black py-6 rounded-[30px] shadow-xl hover:bg-orange-700 uppercase text-lg tracking-widest transition-all border-4 border-white">XEM ĐIỂM NGAY</button>
                      <button onClick={() => setAuthorizedSessionId("TẤT CẢ")} className="mt-6 text-slate-400 text-xs font-bold underline hover:text-orange-600 transition-colors uppercase tracking-widest">Xem bài làm lẻ</button>
                  </div>
              </div>
           ) : (
              <div className="bg-white/90 backdrop-blur-md rounded-[55px] shadow-2xl overflow-hidden border-4 border-white vivid-card">
                <div className="p-10 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center border-b-4 border-slate-50 gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                           <div className="w-4 h-4 bg-orange-500 rounded-full animate-pulse shadow-lg shadow-orange-100"></div>
                           <h3 className="font-black text-slate-800 text-2xl uppercase tracking-tight">BẢNG ĐIỂM {authorizedSessionId === "TẤT CẢ" ? "BÀI LẺ" : `PHÒNG ${authorizedSessionId}`}</h3>
                        </div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-7">Cập nhật: {new Date().toLocaleTimeString()}</p>
                    </div>
                    <div className="flex gap-4 w-full sm:w-auto">
                        <button onClick={() => setAuthorizedSessionId(null)} className="flex-1 sm:flex-none bg-white text-slate-400 px-6 py-3 rounded-2xl font-black text-xs border-2 border-slate-200 hover:bg-slate-50 transition-all uppercase tracking-widest">ĐỔI PHÒNG</button>
                        <button onClick={handleExportExcel} className="flex-1 sm:flex-none bg-orange-600 text-white px-8 py-3 rounded-2xl font-black flex items-center justify-center gap-3 text-xs shadow-lg hover:bg-orange-700 transition-all uppercase tracking-widest border-2 border-white"><FileDown size={20} /> XUẤT CSV</button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50/30 text-xs font-black text-slate-400 uppercase tracking-widest border-b-4 border-slate-50">
                          <th className="p-8">Tên học sinh</th>
                          <th className="p-8">Chủ đề bài làm</th>
                          <th className="p-8">Điểm số</th>
                          <th className="p-8 text-right">Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {results.filter(r => authorizedSessionId === "TẤT CẢ" ? !r.sessionId : r.sessionId === authorizedSessionId).length === 0 ? (
                        <tr><td colSpan={4} className="p-24 text-center text-slate-300 font-black uppercase text-lg tracking-[0.2em]">Chưa có bài nộp nào</td></tr>
                      ) : (
                        results.filter(r => authorizedSessionId === "TẤT CẢ" ? !r.sessionId : r.sessionId === authorizedSessionId).map(r => (
                          <tr key={r.id} className="hover:bg-slate-50 transition-all group">
                            <td className="p-8 font-black text-slate-700 text-xl">{r.studentName}</td>
                            <td className="p-8 font-bold text-slate-400 text-sm">{r.topic}</td>
                            <td className="p-8 font-black text-orange-600 text-3xl tracking-tighter">{r.score}<span className="text-base text-slate-200 ml-1.5 font-bold">/{r.totalQuestions}</span></td>
                            <td className="p-8 text-right">
                              <button 
                                onClick={() => setSelectedResult(r)} 
                                className="p-4 bg-slate-100 text-slate-400 hover:text-white hover:bg-orange-500 rounded-2xl transition-all shadow-sm flex items-center gap-3 group/btn border-2 border-transparent hover:border-white"
                                title="Xem và tải báo cáo chi tiết"
                              >
                                <Eye size={24} />
                                <span className="hidden md:inline font-black text-xs uppercase tracking-widest">XEM & TẢI PDF</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
           )}
        </div>
      )}
      
      {selectedResult && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-[100] flex items-center justify-center p-4 md:p-10" onClick={() => setSelectedResult(null)}>
           <div className="bg-white rounded-[60px] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.25)] w-full max-w-5xl max-h-[90vh] overflow-hidden animate-pop-up flex flex-col border-8 border-white" onClick={e => e.stopPropagation()}>
              
              <div className="bg-orange-600 p-8 flex justify-between items-center text-white flex-shrink-0">
                 <div className="flex items-center gap-5">
                    <div className="bg-white/20 p-4 rounded-3xl backdrop-blur-md border border-white/30"><FileCheck className="w-10 h-10" /></div>
                    <div>
                      <h2 className="text-3xl font-black tracking-tight uppercase">BÁO CÁO CHI TIẾT</h2>
                      <p className="text-xs font-bold uppercase tracking-widest opacity-80">Kết quả học tập của {selectedResult.studentName}</p>
                    </div>
                 </div>
                 <button onClick={() => setSelectedResult(null)} className="p-3 bg-white/20 hover:bg-white/40 rounded-full transition-all border border-white/30"><X size={30} /></button>
              </div>

              <div className="flex-grow overflow-y-auto p-8 md:p-12 bg-slate-50 custom-scrollbar">
                <div className="bg-white border-4 border-orange-600 rounded-[45px] shadow-2xl p-10 md:p-16 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-orange-500 to-amber-500"></div>
                  
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12 pb-10 border-b-4 border-slate-50">
                    <div>
                      <h3 className="text-4xl font-black text-slate-800 uppercase tracking-tight mb-3">CÙNG EM HỌC TOÁN</h3>
                      <p className="text-base font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-4 py-1 rounded-full w-fit">HỆ THỐNG LUYỆN TẬP TƯƠNG TÁC</p>
                    </div>
                    <div className="bg-orange-50 p-8 rounded-[35px] border-4 border-orange-100 text-center min-w-[180px] shadow-inner">
                      <div className="text-xs font-black text-orange-400 uppercase tracking-[0.2em] mb-2">ĐIỂM SỐ</div>
                      <div className="text-6xl font-black text-orange-600">{selectedResult.score}/{selectedResult.totalQuestions}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                    <div className="bg-slate-50 p-6 rounded-3xl border-2 border-slate-100 shadow-sm">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Học sinh</p>
                      <p className="text-xl font-bold text-slate-800">{selectedResult.studentName}</p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-3xl border-2 border-slate-100 shadow-sm">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Chủ đề</p>
                      <p className="text-xl font-bold text-slate-800">{selectedResult.topic}</p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-3xl border-2 border-slate-100 shadow-sm">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Mã phòng / Session</p>
                      <p className="text-xl font-bold text-slate-800 font-mono">{selectedResult.sessionId || "Luyện tập tự do"}</p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-3xl border-2 border-slate-100 shadow-sm">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Thời gian nộp bài</p>
                      <p className="text-xl font-bold text-slate-800">{new Date(selectedResult.timestamp).toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-xl font-black text-slate-800 uppercase tracking-widest mb-6 flex items-center gap-3">
                      <ClipboardList className="w-8 h-8 text-orange-600" /> CHI TIẾT BÀI LÀM
                    </h4>
                    <div className="overflow-hidden rounded-[30px] border-4 border-slate-50 shadow-sm">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50 text-xs font-black text-slate-400 uppercase tracking-widest border-b-2 border-slate-100">
                            <th className="p-6">STT</th>
                            <th className="p-6">Câu hỏi</th>
                            <th className="p-6 text-center">Kết quả</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-slate-50">
                          {selectedResult.details.map((d, i) => (
                            <tr key={i} className="hover:bg-slate-50 transition-colors">
                              <td className="p-6 text-slate-400 font-black">{i + 1}</td>
                              <td className="p-6 text-slate-800 font-bold text-lg">{d.questionText}</td>
                              <td className="p-6 text-center">
                                <span className={`inline-flex items-center gap-2 px-6 py-2 rounded-full text-xs font-black uppercase shadow-sm ${d.isCorrect ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                                  {d.isCorrect ? <Check size={16}/> : <X size={16}/>}
                                  {d.isCorrect ? 'Đúng' : 'Sai'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-10 bg-white border-t-4 border-slate-50 flex flex-col md:flex-row gap-6 flex-shrink-0">
                 <button 
                  onClick={() => handleExportPDF(selectedResult)} 
                  className="flex-grow bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-6 rounded-[30px] font-black text-xl shadow-2xl shadow-orange-100 flex items-center justify-center gap-5 transition-all uppercase tracking-widest border-4 border-white"
                 >
                    <Printer size={30} /> TẢI FILE BÁO CÁO (PDF)
                 </button>
                 <button onClick={() => setSelectedResult(null)} className="md:w-40 bg-slate-100 hover:bg-slate-200 text-slate-400 py-6 rounded-[30px] font-black text-lg uppercase tracking-widest transition-all">ĐÓNG</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};