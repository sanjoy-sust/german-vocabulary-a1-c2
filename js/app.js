
import { vocabulary } from "../data/vocabulary.js";
import { writtenPrompts } from "../data/written-prompts.js";

const levels = ["A1","A2","B1","B2","C1","C2"];
const levelInfo = {
 A1:"Beginner · everyday words and simple communication", A2:"Elementary · familiar situations and routine tasks",
 B1:"Intermediate · independent communication", B2:"Upper intermediate · complex topics and clear argumentation",
 C1:"Advanced · flexible, precise and nuanced language", C2:"Proficient · subtle meaning and highly complex expression"
};
const $ = s => document.querySelector(s);
const state = { level: localStorage.getItem("germanLevel") || "A1", vocabMode:"list", exam:null, writtenPrompt:null };
const history = () => JSON.parse(localStorage.getItem("germanExamHistory") || "[]");
const saveHistory = item => { const h=history(); h.unshift(item); localStorage.setItem("germanExamHistory",JSON.stringify(h.slice(0,50))); };
const escapeHtml = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const allWords = level => vocabulary[level] || [];
function go(section){
 document.querySelectorAll(".section").forEach(x=>x.classList.toggle("active",x.id===section));
 document.querySelectorAll("[data-nav]").forEach(x=>x.classList.toggle("active",x.dataset.nav===section));
 window.scrollTo({top:0,behavior:"smooth"});
 if(section==="levels") renderLevels();
 if(section==="vocabulary") renderVocabulary();
 if(section==="results") renderHistory();
}
document.querySelectorAll("[data-nav]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.nav)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
function setLevel(l){state.level=l;localStorage.setItem("germanLevel",l);renderLevels();renderVocabulary();}

function renderLevels(){
 $("#levelGrid").innerHTML=levels.map(l=>`<article class="level-card" data-level="${l}" tabindex="0" role="button" aria-label="Open ${l} vocabulary"><div class="level-top"><span class="level-code">${l}</span><span class="level-badge">${allWords(l).length} words</span></div><p>${levelInfo[l]}</p><div class="progress"><span style="width:${Math.min(100,(allWords(l).length/30)*100)}%"></span></div></article>`).join("");
 $("#levelGrid").querySelectorAll("[data-level]").forEach(card=>{const choose=()=>{setLevel(card.dataset.level);go("vocabulary")};card.addEventListener("click",choose);card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose()}})});
}
function renderVocabulary(){
 $("#vocabLevel").value=state.level;
 const q=$("#wordSearch").value.trim().toLowerCase(), pos=$("#posFilter").value;
 let words=allWords(state.level).filter(w=>(!pos||w.pos===pos)&&(!q||[w.word,w.english,w.article,w.exampleDe].join(" ").toLowerCase().includes(q)));
 $("#wordCount").textContent=`${words.length} of ${allWords(state.level).length} words`;
 $("#wordGrid").innerHTML=words.map(w=>`<article class="word-card" tabindex="0" data-word="${w.id}"><div class="word-front"><div class="word-main"><span class="article">${escapeHtml(w.article)}</span> ${escapeHtml(w.word)}</div><div class="word-meta">${escapeHtml(w.pos)}${w.plural&&w.plural!=="—"?" · Plural: "+escapeHtml(w.plural):""}${w.reviewLevel?" · Review from "+escapeHtml(w.reviewLevel):""}</div><div class="word-translation">${escapeHtml(w.english)}</div><div class="example">${escapeHtml(w.exampleDe)}<br><span>${escapeHtml(w.exampleEn)}</span></div><div class="flash-hint">Click to flip · ${escapeHtml(w.id)}</div></div></article>`).join("") || `<div class="panel">No words match your search.</div>`;
 $("#wordGrid").querySelectorAll(".word-card").forEach(card=>{const flip=()=>{const w=words.find(x=>x.id===card.dataset.word);card.classList.toggle("flipped");const front=card.querySelector(".word-front");if(card.classList.contains("flipped"))front.innerHTML=`<div class="eyebrow">English → German</div><div class="word-main">${escapeHtml(w.english)}</div><p><strong>${escapeHtml(w.article)} ${escapeHtml(w.word)}</strong></p><p class="muted">Plural: ${escapeHtml(w.plural||"—")} · ${escapeHtml(w.pos)}${w.reviewLevel?" · Review from "+escapeHtml(w.reviewLevel):""}</p><div class="example">${escapeHtml(w.exampleDe)}<br>${escapeHtml(w.exampleEn)}</div><div class="flash-hint">Click to flip back</div>`;else renderVocabulary()};card.addEventListener("click",flip);card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();flip()}})});
}
$("#vocabLevel").addEventListener("change",e=>setLevel(e.target.value));
$("#wordSearch").addEventListener("input",renderVocabulary);
$("#posFilter").addEventListener("change",renderVocabulary);
$("#flashMode").addEventListener("click",()=>{toast("Tap any vocabulary card to reveal the reverse side.")});

function shuffle(a){return [...a].sort(()=>Math.random()-.5)}
function makeQuestions(level,count){
 const words=shuffle(allWords(level)); const chosen=Array.from({length:count},(_,i)=>words[i%words.length]);
 return chosen.map((w,i)=>{
  const kind=["meaning","reverse","article","cloze"][i%4], pool=allWords(level).filter(x=>x.id!==w.id);
  let question,correct,opts;
  if(kind==="meaning"){question=`What does “${w.article? w.article+" ":""}${w.word}” mean?`;correct=w.english;opts=[correct,...shuffle(pool).slice(0,3).map(x=>x.english)];}
  else if(kind==="reverse"){question=`Which German word means “${w.english}”?`;correct=`${w.article?w.article+" ":""}${w.word}`;opts=[correct,...shuffle(pool).slice(0,3).map(x=>`${x.article?x.article+" ":""}${x.word}`)];}
  else if(kind==="article" && w.article){question=`Choose the correct article: ___ ${w.word}`;correct=w.article;opts=[correct,...shuffle(["der","die","das"].filter(x=>x!==correct)).slice(0,3)];}
  else {question=`Complete the sentence: “${w.exampleDe.replace(new RegExp(w.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),"i"),"_____")}”`;correct=w.word;opts=[correct,...shuffle(pool).slice(0,3).map(x=>x.word)];}
  return {id:i+1,word:w,kind,question,correct,options:shuffle([...new Set(opts)]).slice(0,4)};
 });
}
function startExam(){
 const level=$("#examLevel").value,count=Number($("#examLength").value);
 state.level=level;localStorage.setItem("germanLevel",level);
 state.exam={level,questions:makeQuestions(level,count),answers:{},submitted:false,started:Date.now()};
 renderExam();go("exam");
}
$("#startExam").addEventListener("click",startExam);
function renderExam(){
 const ex=state.exam;if(!ex)return;
 $("#examSetup").hidden=true;$("#examArea").hidden=false;
 $("#examMeta").textContent=`${ex.level} · ${ex.questions.length} questions`;
 $("#examQuestions").innerHTML=ex.questions.map((q,i)=>`<article class="question-card" style="margin-bottom:14px"><div class="question-number">QUESTION ${i+1} / ${ex.questions.length}</div><h3>${escapeHtml(q.question)}</h3><div class="options">${q.options.map((o,j)=>{let cls="";if(ex.submitted){if(o===q.correct)cls="correct";else if(ex.answers[q.id]===o)cls="wrong"}return `<label class="option ${cls}"><input type="radio" name="q${q.id}" value="${escapeHtml(o)}" ${ex.answers[q.id]===o?"checked":""} ${ex.submitted?"disabled":""}>${escapeHtml(o)} ${ex.submitted&&o===q.correct?"✓":""}</label>`}).join("")}</div>${ex.submitted?`<div class="feedback">${ex.answers[q.id]===q.correct?"Correct!":"Correct answer: "+escapeHtml(q.correct)} · ${escapeHtml(q.word.exampleDe)} — ${escapeHtml(q.word.exampleEn)}</div>`:""}</article>`).join("");
 if(!ex.submitted){$("#examQuestions").querySelectorAll("input").forEach(inp=>inp.addEventListener("change",e=>{const id=Number(e.target.name.slice(1));ex.answers[id]=e.target.value;$("#answeredCount").textContent=Object.keys(ex.answers).length;}));$("#answeredCount").textContent=Object.keys(ex.answers).length;}
 $("#submitExam").hidden=ex.submitted;$("#submitExam").disabled=ex.submitted;
 $("#examResult").hidden=!ex.submitted;
 if(ex.submitted){
  const correct=ex.questions.filter(q=>ex.answers[q.id]===q.correct).length,pct=Math.round(correct/ex.questions.length*100),passed=pct>=60;
  $("#examResult").innerHTML=`<div class="result-card panel"><div class="eyebrow">Exam result</div><div class="score-big ${passed?"pass":"fail"}">${pct}%</div><h2>${correct} / ${ex.questions.length} correct · ${passed?"Passed":"Keep practising"}</h2><p class="muted">${passed?"Well done. Review the questions below to reinforce your vocabulary.":"A score of 60% is the practice pass mark. Review the answers and try again."}</p><div class="toolbar"><button class="btn red" id="retake">Retake exam</button><button class="btn light" id="backLevels">Back to levels</button></div></div>`;
  $("#retake").addEventListener("click",()=>{state.exam=null;$("#examSetup").hidden=false;$("#examArea").hidden=true;});
  $("#backLevels").addEventListener("click",()=>go("levels"));
 }
}
$("#submitExam").addEventListener("click",()=>{
 const ex=state.exam;if(!ex)return;
 ex.submitted=true;const correct=ex.questions.filter(q=>ex.answers[q.id]===q.correct).length,pct=Math.round(correct/ex.questions.length*100);
 saveHistory({date:new Date().toISOString(),level:ex.level,total:ex.questions.length,correct,percentage:pct});
 renderExam();$("#examResult").scrollIntoView({behavior:"smooth",block:"start"});
});
$("#resetExam").addEventListener("click",()=>{state.exam=null;$("#examArea").hidden=true;$("#examSetup").hidden=false;});

function startWritten(){
 const level=$("#writtenLevel").value;state.level=level;localStorage.setItem("germanLevel",level);
 const arr=writtenPrompts[level];state.writtenPrompt=arr[Math.floor(Math.random()*arr.length)];
 $("#writtenPrompt").textContent=state.writtenPrompt.prompt;$("#writtenAnswer").value="";$("#writtenResults").hidden=true;$("#modelAnswer").hidden=true;go("written");
}
$("#newPrompt").addEventListener("click",startWritten);
$("#writtenLevel").addEventListener("change",startWritten);
$("#checkWriting").addEventListener("click",checkWriting);
$("#showModel").addEventListener("click",()=>{$("#modelAnswer").hidden=!$("#modelAnswer").hidden;$("#modelText").textContent=state.writtenPrompt.model;});
function checkWriting(){
 const text=$("#writtenAnswer").value.trim(), words=text.match(/\b[\p{L}äöüÄÖÜß'-]+\b/gu)||[], sentences=text.split(/[.!?]+/).map(x=>x.trim()).filter(Boolean), issues=[];
 if(!text)issues.push(["Start writing","Enter a few sentences before checking your text."]);
 if(text&&!/^[A-ZÄÖÜ]/.test(text))issues.push(["Capital letter","Start your text with a capital letter (for example, “Ich …”)."]);
 if(text&&!/[.!?]["'»)]?$/.test(text))issues.push(["Punctuation","Finish your text with a full stop, question mark or exclamation mark."]);
 if(sentences.length<3)issues.push(["Sentence count",`This prompt works best with at least 3 sentences. You have ${sentences.length}.`]);
 const lower=text.toLowerCase();
 const mistakes=[
  [/\bich habe gegangen\b/gi,"“ich habe gegangen”","For movement from one place to another, German commonly uses “ich bin gegangen”. Check the auxiliary verb."],
  [/\bich habe gefahren\b/gi,"“ich habe gefahren”","For a journey, “ich bin gefahren” is commonly used when describing movement."],
  [/\bich bin gegessen\b/gi,"“ich bin gegessen”","“Essen” normally forms the perfect tense with “haben”: “ich habe gegessen”."],
  [/\bich bin gemacht\b/gi,"“ich bin gemacht”","“Machen” normally forms the perfect tense with “haben”: “ich habe gemacht”."],
  [/\bweil ich bin\b/gi,"“weil ich bin …”","In a subordinate clause with “weil”, the conjugated verb usually goes to the end: “weil ich … bin”."],
  [/\bdass ich kann\b/gi,"“dass ich kann …”","In a “dass” clause, the conjugated verb usually goes to the end: “dass ich … kann”."]
 ];
 mistakes.forEach(([re,phrase,msg])=>{if(re.test(text))issues.push(["Possible grammar issue",`${phrase}: ${msg}`])});
 const tokens=(text.toLowerCase().match(/\b[\p{L}äöüÄÖÜß'-]{3,}\b/gu)||[]);
 const counts={};tokens.forEach(w=>counts[w]=(counts[w]||0)+1);
 const repeats=Object.entries(counts).filter(([w,n])=>n>=3&&!["und","ich","der","die","das","ist","ein","eine","nicht","mit"].includes(w));
 if(repeats.length)issues.push(["Repeated vocabulary",`These words appear several times: ${repeats.map(x=>`${x[0]} (${x[1]}×)`).join(", ")}. Consider using synonyms or pronouns.`]);
 // Heuristic noun-capitalization scan: compare lowercase tokens against common German nouns in this learning dataset.
 const nounSet=new Set(Object.values(vocabulary).flat().filter(w=>w.pos==="noun").map(w=>w.word.toLowerCase()));
 const lowerNouns=[...new Set((text.match(/\b[a-zäöüß]{3,}\b/g)||[]).filter(w=>nounSet.has(w.toLowerCase())&&w===w.toLowerCase()))];
 if(lowerNouns.length)issues.push(["Possible noun capitalization",`German nouns are capitalized. Check: ${lowerNouns.join(", ")}. This dictionary-based check is only a heuristic.`]);
 if(text&&!/^(Ich|Heute|Morgen|Gestern|Am|In|Mein|Meine|Letzten|Meiner|Obwohl|Wenn|Da|Es|Wir|Die|Der|Das|Viele|Zwar|Einer|Andererseits)\b/.test(text))issues.push(["Sentence opening","Check that each sentence begins with a capital letter. This simple checker only inspects the first word of the whole text."]);
 const v2Hints=[/\bHeute ich\b/i,/\bMorgen ich\b/i,/\bDanach ich\b/i,/\bDeshalb ich\b/i];
 if(v2Hints.some(re=>re.test(text)))issues.push(["Word order hint","After an initial time or linking adverb such as “Heute”, the conjugated verb usually comes second: “Heute gehe ich …”."]);
 $("#writtenStats").innerHTML=`<span class="stat">${words.length} words</span><span class="stat">${sentences.length} sentences</span><span class="stat">${issues.length} suggestions</span>`;
 $("#issueList").innerHTML=issues.length?issues.map(([t,m])=>`<div class="issue"><strong>${escapeHtml(t)}</strong>${escapeHtml(m)}</div>`).join(""):`<div class="issue"><strong>No rule-based flags found</strong>Your text passed the checks included here. This does not guarantee grammatical correctness.</div>`;
 $("#writtenResults").hidden=false;$("#modelAnswer").hidden=true;
}
function renderHistory(){
 const h=history();$("#historyBody").innerHTML=h.length?h.map(x=>`<tr><td>${new Date(x.date).toLocaleString()}</td><td>${escapeHtml(x.level)}</td><td>${x.correct}/${x.total}</td><td><strong>${x.percentage}%</strong></td><td class="${x.percentage>=60?"pass":"fail"}">${x.percentage>=60?"Pass":"Retry"}</td></tr>`).join(""):`<tr><td colspan="5" class="muted">No exams completed yet. Your results will appear here.</td></tr>`;
}
$("#clearHistory").addEventListener("click",()=>{if(confirm("Clear all saved exam results from this browser?")){localStorage.removeItem("germanExamHistory");renderHistory();}});
function toast(msg){const t=$("#toast");t.textContent=msg;t.style.display="block";setTimeout(()=>t.style.display="none",2200)}
$("#writtenLevel").value=state.level;$("#examLevel").value=state.level;
renderLevels();renderVocabulary();renderHistory();
