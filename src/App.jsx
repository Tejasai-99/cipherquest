import React, { useEffect, useState, useRef } from 'react'
import { supabase } from './supabaseClient'

const CONFIG = { passMark: 6, totalQuestions: 10, toastDuration: 3000 }

const questions = [
  {
    id: 1,
    question: "Sequence: 2, 5, 10, 17, ___",
    options: ["24", "25", "26", "27"],
    answer: "26"
  },
  {
    id: 2,
    question: "A student scores 45 marks out of 75. What is the percentage?",
    options: ["50%", "55%", "60%", "65%"],
    answer: "60%"
  },
  {
    id: 3,
    question: "A car travels 120 km in 4 hours. How much distance will it cover in 6 hours at the same speed?",
    options: ["150 km", "160 km", "180 km", "200 km"],
    answer: "180 km"
  },
  {
    id: 4,
    question: "Synonym of Rapid:",
    options: ["Slow", "Quick", "Weak", "Late"],
    answer: "Quick"
  },
  {
    id: 5,
    question: "Antonym of Increase:",
    options: ["Grow", "Raise", "Reduce", "Expand"],
    answer: "Reduce"
  },
  {
    id: 6,
    question: "Choose the correct sentence:",
    options: [
      "She don’t like coffee.",
      "She doesn’t likes coffee.",
      "She doesn’t like coffee.",
      "She don’t likes coffee."
    ],
    answer: "She doesn’t like coffee."
  },
  {
    id: 7,
    question: "C: int x = 5; printf(\"%d\", x--);",
    options: ["4", "5", "6", "Error"],
    answer: "5"
  },
  {
    id: 8,
    question: "Loop Output:\nfor(int i = 0; i < 3; i++)\n    printf(\"%d \", i);",
    options: ["1 2 3", "0 1 2", "0 1", "1 2"],
    answer: "0 1 2"
  },
  {
    id: 9,
    question: "Condition: int x = 10; if(x > 5) printf(\"Yes\"); else printf(\"No\");",
    options: ["Yes", "No", "Error", "No output"],
    answer: "Yes"
  },
  {
    id: 10,
    question: "Array Index: int arr[4] = {5, 10, 15, 20}; printf(\"%d\", arr[1]);",
    options: ["5", "10", "15", "20"],
    answer: "10"
  }
];


const debugData = {
  python: [
    {
      broken: `x = int(input("Enter x: "))\ny = int(input("Enter y: "))\nresult = x * Y\nprint("Result:", result)`,
      fixed: `x = int(input("Enter x: "))\ny = int(input("Enter y: "))\nresult = x * y\nprint("Result:", result)`
    },
    {
      broken: `num = int(input())\nif num > 0\n    print("Positive")\nelse:\n    print("Negative")`,
      fixed: `num = int(input())\nif num > 0:\n    print("Positive")\nelse:\n    print("Negative")`
    }
  ],

  java: [
    {
      broken: `class Main {\n    public static void main(String[] args) {\n        int n = 10;\n        System.out.println(n)\n    }\n}`,
      fixed: `class Main {\n    public static void main(String[] args) {\n        int n = 10;\n        System.out.println(n);\n    }\n}`
    },
    {
      broken: `class Main {\n    public static void main(String[] args) {\n        int age = 18;\n        if(age >= 18 || age <= 60)\n            System.out.println("Eligible");\n    }\n}`,
      fixed: `class Main {\n    public static void main(String[] args) {\n        int age = 18;\n        if(age >= 18 && age <= 60)\n            System.out.println("Eligible");\n    }\n}`
    }
  ],

  c: [
    {
      broken: `#include <stdio.h>\nint main() {\n    int y = 20;\n    printf("%d", y)\n    return 0;\n}`,
      fixed: `#include <stdio.h>\nint main() {\n    int y = 20;\n    printf("%d", y);\n    return 0;\n}`
    },
    {
      broken: `#include <stdio.h>\nint main() {\n    int n = 8;\n    if(n % 2 = 0)\n        printf("Even");\n    return 0;\n}`,
      fixed: `#include <stdio.h>\nint main() {\n    int n = 8;\n    if(n % 2 == 0)\n        printf("Even");\n    return 0;\n}`
    }
  ]
};


function formatTime(sec){ const m=Math.floor(sec/60); const s=sec%60; return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}` }

export default function App(){
  const [stage, setStage] = useState('login')
  const [name, setName] = useState('')
  const [roll, setRoll] = useState('')
  const [phone, setPhone] = useState('')
  const [userAnswers, setUserAnswers] = useState({})
  const [score, setScore] = useState(0)
  const [toasts, setToasts] = useState([])
  const [currentLang, setCurrentLang] = useState('')
  const [bugIndex, setBugIndex] = useState(0)
  const [codeEditor, setCodeEditor] = useState('')
  const [bugFeedback, setBugFeedback] = useState('')
  const [r3Input, setR3Input] = useState('')
  const [r3Feedback, setR3Feedback] = useState('')
  const [chances, setChances] = useState(5)

  const [dbId, setDbId] = useState(null)
  const [startR1, setStartR1] = useState(null)
  const [startR2, setStartR2] = useState(null)
  const [startR3, setStartR3] = useState(null)
  const [round1Score, setRound1Score] = useState(null)
  const [round2Score, setRound2Score] = useState(null)
  const [round3Score, setRound3Score] = useState(null)
  const [round1Time, setRound1Time] = useState(null)
  const [round2Time, setRound2Time] = useState(null)
  const [round3Time, setRound3Time] = useState(null)

  const r1Timer = useRef(null)
  const r2Timer = useRef(null)
  const r3Timer = useRef(null)
  const [timerText, setTimerText] = useState('')

  const headerForStage = () => {
    if (stage === 'login') return { title: 'Cipher Quest', subtitle: 'Decode the Future' }
    if (stage === 'r1') return { title: 'Round 1', subtitle: 'Decryption' }
    if (stage === 'result') return { title: 'System Audit', subtitle: 'Results' }
    if (stage === 'r2intro' || stage === 'r2game') return { title: 'Round 2', subtitle: 'Syntax Audit' }
    if (stage === 'r3') return { title: 'Round 3', subtitle: 'Treasure Vault' }
    if (stage === 'complete') return { title: 'Cipher Quest Completed', subtitle: 'System Integrity Restored' }
    return { title: 'Cipher Quest', subtitle: 'Decode the Future' }
  }

  useEffect(()=>{ hideTimer(); setTimeout(()=> requestFullscreen(),100); handleFullscreenChange() }, [])

  useEffect(()=>{
      function preventCopy(e){ e.preventDefault(); pushToast('Copying is disabled during the exam.','error') }
      function preventCut(e){ e.preventDefault(); pushToast('Cutting is disabled during the exam.','error') }
      function preventPaste(e){ e.preventDefault(); pushToast('Pasting is disabled during the exam.','error') }
      function preventContext(e){ e.preventDefault(); pushToast('Right-click is disabled during the exam.','error') }
      function preventKey(e){
        const key = e.key || ''
        if((e.ctrlKey || e.metaKey) && (key.toLowerCase()==='c' || key.toLowerCase()==='x' || key.toLowerCase()==='v' || key.toLowerCase()==='a')){
          e.preventDefault(); pushToast('Clipboard shortcuts are disabled during the exam.','error')
        }
        if(key === 'F12' || ((e.ctrlKey||e.metaKey) && e.shiftKey && (key.toLowerCase()==='i' || key.toLowerCase()==='c'))){
          e.preventDefault(); pushToast('Developer tools disabled.','error')
        }
      }

      document.addEventListener('copy', preventCopy)
      document.addEventListener('cut', preventCut)
      document.addEventListener('paste', preventPaste)
      document.addEventListener('keydown', preventKey)
      document.addEventListener('contextmenu', preventContext)

      return ()=>{
        document.removeEventListener('copy', preventCopy)
        document.removeEventListener('cut', preventCut)
        document.removeEventListener('paste', preventPaste)
        document.removeEventListener('keydown', preventKey)
        document.removeEventListener('contextmenu', preventContext)
      }
    }, [])

  function requestFullscreen(){ const elem = document.documentElement; try { if(elem.requestFullscreen){ elem.requestFullscreen({ navigationUI: 'hide' }).catch(()=>{}) } }catch(e){} }
  function handleFullscreenChange(){ const handleChange = () => { const isFs = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement; if(!isFs){ setChances(c=>{ const nc = Math.max(0,c-1); if(nc===0){ pushToast('All chances lost! Test terminated.','error'); setTimeout(()=> window.location.reload(),2000) } else pushToast(`Fullscreen exited. Chances remaining: ${nc}`,'error'); return nc }) ; setTimeout(()=> requestFullscreen(),300) } }; document.addEventListener('fullscreenchange', handleChange) }

  function pushToast(msg, type='success'){ const id = Date.now()+Math.random(); setToasts(t=>[...t, {id,msg,type}]); setTimeout(()=> setToasts(t=>t.filter(x=>x.id!==id)), CONFIG.toastDuration) }
  function hideTimer(){ setTimerText('') }

  async function handleLogin(e){
    e.preventDefault();
    if(!name.trim()||!roll.trim()||!phone.trim()){
      pushToast('Please provide Name, Roll Number and Phone.','error');
      return
    }
    try{
      const { data, error } = await supabase.from('exam_results').insert({ name: name.trim(), roll_number: roll.trim(), phone_number: phone.trim() }).select().single();
      if(error){
        console.error('DB insert error:', error);
        pushToast('Database error: ' + (error.message || 'Failed to register'), 'error');
        return
      }
      if(data){
        setDbId(data.id);
        setStage('r1');
        pushToast('Welcome '+name+'. Starting Round 1...', 'success');
        setTimeout(()=> startRound1(), 300)
      } else {
        pushToast('Registration failed. No response from database.', 'error');
      }
    }catch(err){
      console.error('Login error:', err);
      pushToast('Connection error. Check your internet and try again.', 'error')
    }
  }

  function startRound1(){ setUserAnswers({}); setStage('r1'); setScore(0); setTimerText(formatTime(360)); setStartR1(Date.now()); if(r1Timer.current){ clearInterval(r1Timer.current); r1Timer.current=null } let rem=360; setTimerText(formatTime(rem)); r1Timer.current = setInterval(()=>{ rem--; setTimerText(formatTime(rem)); if(rem<=0){ clearInterval(r1Timer.current); r1Timer.current=null; pushToast('Time up — Round 1 auto-submitted','error'); submitRound1(true) } },1000) }

  async function submitRound1(auto=false){
    if(r1Timer.current){ clearInterval(r1Timer.current); r1Timer.current=null }
    let sc=0;
    questions.forEach(q=>{ if(userAnswers[q.id]===q.answer) sc++ });
    setScore(sc);
    setRound1Score(sc);
    const timeSec = startR1 ? Math.max(0, Math.floor((Date.now() - startR1)/1000)) : null;
    setRound1Time(timeSec);
    setStage('result');
    if(sc>=CONFIG.passMark) pushToast('Qualification Confirmed!','success');
    else pushToast('Score below threshold.','error');
    try{
      if(dbId){
        const { error } = await supabase.from('exam_results').update({ round1_score: sc, time_taken_round1: timeSec }).eq('id', dbId);
        if(error) console.error('DB update r1 error:', error);
      } else {
        console.warn('No dbId for Round 1 update');
      }
    }catch(e){ console.error('DB update r1 exception:', e) }
  }

  function startRound2Intro(){ setStage('r2intro'); setTimerText('') }

  function loadBug(lang){ setCurrentLang(lang); setBugIndex(0); setCodeEditor(debugData[lang][0].broken); setBugFeedback(''); setStage('r2game'); setStartR2(Date.now()); if(r2Timer.current){ clearInterval(r2Timer.current); r2Timer.current = null } let rem = 420; setTimerText(formatTime(rem)); r2Timer.current = setInterval(()=>{ rem--; setTimerText(formatTime(rem)); if(rem<=0){ clearInterval(r2Timer.current); r2Timer.current=null; pushToast('Round 2 Time Over — Auto-fail','error') } },1000) }

  async function runPatch(){ const data = debugData[currentLang][bugIndex]; if(codeEditor.replace(/\s+/g,'')===data.fixed.replace(/\s+/g,'')){ setBugFeedback('✅ Patch Successful.'); pushToast('Bug fixed!','success'); setTimeout(async ()=>{ if(bugIndex+1 < debugData[currentLang].length){ const next = bugIndex+1; setBugIndex(next); setCodeEditor(debugData[currentLang][next].broken); setBugFeedback('') } else { if(r2Timer.current){ clearInterval(r2Timer.current); r2Timer.current=null } const r2score = debugData[currentLang].length; setRound2Score(r2score); const timeSec2 = startR2 ? Math.max(0, Math.floor((Date.now() - startR2)/1000)) : null; setRound2Time(timeSec2); pushToast('Round 2 Complete. Initializing Round 3...','success'); try{ if(dbId){ await supabase.from('exam_results').update({ round2_score: r2score, time_taken_round2: timeSec2 }).eq('id', dbId) } else if(roll){ await supabase.from('exam_results').update({ round2_score: r2score, time_taken_round2: timeSec2 }).eq('roll_number', roll) } }catch(e){ console.error('DB update r2', e) } setTimeout(()=> startRound3(), 1500) } },1500) } else { setBugFeedback('❌ Syntax Error Detected.'); pushToast(data.hint || 'Syntax error','error') } }

  function startRound3(){ setStage('r3'); setStartR3(Date.now()); if(r3Timer.current){ clearInterval(r3Timer.current); r3Timer.current=null } let rem=420; setTimerText(formatTime(rem)); r3Timer.current = setInterval(()=>{ rem--; setTimerText(formatTime(rem)); if(rem<=0){ clearInterval(r3Timer.current); r3Timer.current=null; setStage('r3'); pushToast('Round 3 Time Over','error') } },1000) }

  async function verifyR3(){
    if(r3Input.trim()==='34241'){
      if(r3Timer.current){ clearInterval(r3Timer.current); r3Timer.current=null }
      setR3Feedback('✅ ACCESS GRANTED.');
      pushToast('Decryption Successful.','success');
      const r3score = 1
      setRound3Score(r3score)
      const timeSec3 = startR3 ? Math.max(0, Math.floor((Date.now() - startR3)/1000)) : null
      setRound3Time(timeSec3)
      try{
        const total_score = (round1Score || 0) + (round2Score || 0) + r3score
        const total_time = (round1Time || 0) + (round2Time || 0) + (timeSec3 || 0)
        if(dbId){
          const { error } = await supabase.from('exam_results').update({ round3_score: r3score, time_taken_round3: timeSec3, total_score, total_time_seconds: total_time }).eq('id', dbId);
          if(error) console.error('DB update r3 error:', error);
        } else {
          console.warn('No dbId for Round 3 update');
        }
      }catch(e){ console.error('DB update r3 exception:', e) }
      setTimeout(()=>{ setStage('complete') }, 1000)
    } else {
      setR3Feedback('❌ ACCESS DENIED.');
      pushToast('Incorrect Value. Calculation Error.','error');
      setR3Input('')
    }
  }

  return (
    <div>
      <canvas id="confetti-canvas"></canvas>
      <div id="toast-container">{toasts.map(t=> <div key={t.id} className={`toast ${t.type}`}>{t.type==='success'? '✅':''} {t.msg}</div>)}</div>
      <div className="container">
        <header>
          <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
            <div>
              <h1>{headerForStage().title}</h1>
              <p className="subtitle">{headerForStage().subtitle}</p>
            </div>
            <div style={{display:'flex', alignItems:'center', gap:'2rem'}}>
              {stage !== 'complete' && <div style={{fontSize:'1.2rem', fontWeight:'bold', color:'var(--primary)'}}>Chances: {chances}/5</div>}
              <div id="timer" className={`timer ${!timerText?'hidden':''}`}>{timerText || '06:00'}</div>
            </div>
          </div>
        </header>

        {stage==='login' && (
          <div className="login-screen">
            <div className="card-glass login-card">
              <h2 style={{textAlign:'center'}}>Participant Login</h2>
              <p className="subtitle" style={{textAlign:'center'}}>Enter details to start the test</p>
              <form onSubmit={handleLogin}>
                <div style={{display:'flex', flexDirection:'column', gap:'0.5rem'}}>
                  <label className="cyber-label">Name</label>
                  <input value={name} onChange={e=>setName(e.target.value)} className="cyber-input" type="text" placeholder="Full name" required />
                  <label className="cyber-label">Roll Number</label>
                  <input value={roll} onChange={e=>setRoll(e.target.value)} className="cyber-input" type="text" placeholder="Roll number" required />
                  <label className="cyber-label">Phone Number</label>
                  <input value={phone} onChange={e=>setPhone(e.target.value)} className="cyber-input" type="tel" placeholder="Phone number" required />
                </div>
                <div className="controls" style={{justifyContent:'center', marginTop:'1rem'}}>
                  <button type="submit" className="submit-btn">Start Test</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {stage==='r1' && (
          <form onSubmit={e=>{ e.preventDefault(); submitRound1(false) }} id="quiz-form">
            <div className="progress-container"><div className="progress-bar" style={{width: `${(Object.keys(userAnswers).length/CONFIG.totalQuestions)*100}%`}} /></div>
            <div id="quiz-container" className="quiz-wrapper">
              {questions.map((q, idx)=> (
                <div key={q.id} className="card-glass question-card" style={{backgroundColor:'rgba(17,24,39,0.4)'}}>
                  <h3 className="question-text">{idx+1}. {q.question}</h3>
                  <div className="options-grid">
                    {q.options.map(opt=> (
                      <button key={opt} type="button" className={`option-btn ${userAnswers[q.id]===opt? 'selected':''}`} onClick={()=>{ setUserAnswers(a=> ({...a, [q.id]:opt})) }}>
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="controls"><button type="submit" className="submit-btn">Submit Round 1</button></div>
          </form>
        )}

        {stage==='result' && (
          <div className="card-glass result-container">
            <h2>System Audit Complete</h2>
            <div className="score-badge"><span id="score">{score}</span>/10</div>
            <p id="feedback-msg">{score>=CONFIG.passMark ? 'Performance: OPTIMAL. Proceeding to Round 2.' : 'Performance: SUBOPTIMAL. System reset required.'}</p>
            <div id="action-buttons">{score>=CONFIG.passMark ? <button className="submit-btn" onClick={()=> startRound2Intro()}>Initiate Round 2</button> : <button className="submit-btn" onClick={()=> window.location.reload()}>Reboot</button>}</div>
          </div>
        )}

        {stage==='r2intro' && (
          <div id="round2-intro" className="container" style={{textAlign:'center'}}>
            <header><h1>Round 2: Syntax Audit</h1><p className="subtitle">Select Protocol for Debugging</p></header>
            <div className="options-grid">
              {Object.keys(debugData).map(lang=> (
                <button key={lang} className="option-btn lang-btn" onClick={()=> loadBug(lang)}>{lang.toUpperCase()}</button>
              ))}
            </div>
          </div>
        )}

        {stage==='r2game' && (
          <div id="round2-game" className="container">
            <header><h2 id="lang-title">Debugging Protocol: {currentLang.toUpperCase()}</h2><div style={{color:'var(--primary)'}}>Bug {bugIndex+1}/{debugData[currentLang].length} Detected</div></header>
            <div className="card-glass question-card">
              <p className="question-text">Identify and rectify the syntax anomaly:</p>
              <textarea id="code-editor" value={codeEditor} onChange={e=>setCodeEditor(e.target.value)} spellCheck={false} />
              <div id="bug-feedback" style={{marginTop:'1rem', minHeight:'1.5rem', fontWeight:600}}>{bugFeedback}</div>
            </div>
            <div className="controls"><button id="run-code-btn" className="submit-btn" onClick={runPatch}>Execute Patch ▶</button></div>
          </div>
        )}

        {stage==='r3' && (
          <div id="round3-game" className="container">
            <header><h1>Round 3: Treasure Vault</h1><p className="subtitle">Decode the Vault Code</p></header>
            <div className="card-glass question-card">
              <p className="question-text" style={{whiteSpace:'pre-line'}}>{`🔐 Cipher Puzzle – Set 1

🔍 Step 1: Binary Count
Start with the number: 25
👉 Convert it to binary
👉 Count the number of 1s
✍️ This is your 1st digit

🔍 Step 2: Bit Shift
Take the number: 7
👉 Shift it left by 1 (<< 1)
👉 Take the last digit of the result
✍️ This is your 2nd digit

🔍 Step 3: Number Pattern
Sequence: 2, 4, 8, 16, ?
👉 Find the next number
👉 Count how many digits it has
✍️ This is your 3rd digit

🔍 Step 4: Letter Logic
Word: EMITRIX
👉 Count only the consonants
✍️ This is your 4th digit

🔍 Step 5: Binary Strength
Numbers: 9, 10, 11
👉 Convert each to binary
👉 Choose the number with maximum 1s
👉 Take the last digit
✍️ This is your 5th digit

🔐 Final Step
Combine all digits to unlock the code.`}</p>
              <input type="text" id="folder-input" className="cyber-input" value={r3Input} onChange={e=>setR3Input(e.target.value)} placeholder="Enter Vault Code" />
              <div id="r3-feedback" style={{marginTop:'1rem', minHeight:'1.5rem', fontWeight:600}}>{r3Feedback}</div>
            </div>
            <div className="controls"><button id="r3-verify-btn" className="submit-btn" onClick={verifyR3}>Verify Output</button></div>
          </div>
        )}

        {stage==='complete' && (
          <div className="card-glass" style={{textAlign:'center'}}>
            <h1 style={{fontSize:'3rem', marginBottom:'1rem'}}>Cipher Quest Completed</h1>
            <p className="subtitle">System Integrity Restored 100%</p>
            <div style={{fontSize:'5rem', margin:'2rem 0'}}>🏆</div>
            <button className="submit-btn" onClick={()=> window.location.reload()}>System Reboot</button>
          </div>
        )}

      </div>
    </div>
  )
}
