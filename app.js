const $ = (id) => document.getElementById(id);
const today = new Intl.DateTimeFormat(undefined,{weekday:"long",month:"long",day:"numeric"}).format(new Date());
$("today").textContent = today;

// Persist small personal preferences and notes in this browser.
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem("medstudy-"+key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => localStorage.setItem("medstudy-"+key, JSON.stringify(value));

let mode="focus", durations={focus:25,short:5,long:15}, remaining=1500, interval=null, running=false, focusMinutes=read("focusMinutes",0), goal=read("goal",120);
$("focusLength").value=durations.focus; $("breakLength").value=durations.short;
function renderTimer(){
  const m=Math.floor(remaining/60),s=remaining%60;
  $("timer").textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  const total=durations[mode]*60, progress=total?((total-remaining)/total):0;
  $("timerRing").style.background=`conic-gradient(var(--teal) ${progress*360}deg,#e8efeb 0deg)`;
  $("sessionLabel").textContent=mode==="focus"?"FOCUS":mode==="short"?"SHORT BREAK":"LONG BREAK";
  $("timerHint").textContent=running?"Stay with it":remaining===0?"Session complete":"Ready when you are";
  $("startPause").textContent=running?"Pause":remaining===0?"Restart":mode==="focus"?"Start focus":"Start break";
}
function stopTimer(){clearInterval(interval);interval=null;running=false;}
function chooseMode(next){stopTimer();mode=next;remaining=durations[mode]*60;document.querySelectorAll(".mode").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));renderTimer();}
function tick(){if(remaining>0){remaining--;if(mode==="focus"){focusMinutes+=1/60;save("focusMinutes",focusMinutes);renderGoal();}}else{stopTimer();if("Notification"in window&&Notification.permission==="granted")new Notification("MedStudy",{body:"Your session is complete. Take a moment before the next one."});}renderTimer();}
$("startPause").onclick=()=>{if(running){stopTimer();}else{if(remaining===0)remaining=durations[mode]*60;running=true;interval=setInterval(tick,1000);}renderTimer();};
$("resetTimer").onclick=()=>chooseMode(mode);
document.querySelectorAll(".mode").forEach(b=>b.onclick=()=>chooseMode(b.dataset.mode));
$("applySettings").onclick=()=>{const f=Math.max(1,Math.min(180,Number($("focusLength").value)||25));const b=Math.max(1,Math.min(60,Number($("breakLength").value)||5));durations.focus=f;durations.short=b;durations.long=b*3;chooseMode(mode);document.querySelector('[data-mode="focus"]').textContent=`Focus · ${f}m`;document.querySelector('[data-mode="short"]').textContent=`Short break · ${b}m`;document.querySelector('[data-mode="long"]').textContent=`Long break · ${b*3}m`;};
function renderGoal(){$("goalDone").textContent=Math.floor(focusMinutes);$("goalTarget").textContent=goal;$("goalBar").style.width=Math.min(100,focusMinutes/goal*100)+"%";}
$("editGoal").onclick=()=>{const n=Number(prompt("Daily focus goal in minutes:",goal));if(Number.isFinite(n)&&n>0){goal=Math.round(n);save("goal",goal);renderGoal();}};
renderGoal();

// Checklist
let tasks=read("tasks",[]);
function renderTasks(){
  $("taskList").innerHTML="";
  if(!tasks.length){$("taskList").innerHTML='<li class="empty">Add your first study task.</li>';}
  tasks.forEach((task,i)=>{const li=document.createElement("li");li.className=task.done?"done":"";const cb=document.createElement("input");cb.type="checkbox";cb.checked=task.done;cb.setAttribute("aria-label","Mark task complete");cb.onchange=()=>{tasks[i].done=cb.checked;save("tasks",tasks);renderTasks();};const span=document.createElement("span");span.textContent=task.text;const del=document.createElement("button");del.textContent="×";del.setAttribute("aria-label","Delete task");del.onclick=()=>{tasks.splice(i,1);save("tasks",tasks);renderTasks();};li.append(cb,span,del);$("taskList").append(li);});
  const done=tasks.filter(t=>t.done).length;$("taskCount").textContent=`${tasks.length} task${tasks.length===1?"":"s"}`;$("taskProgress").textContent=`${done} completed`;
}
$("taskForm").onsubmit=e=>{e.preventDefault();const value=$("taskInput").value.trim();if(value){tasks.push({text:value,done:false});save("tasks",tasks);$("taskInput").value="";renderTasks();}};
$("clearDone").onclick=()=>{tasks=tasks.filter(t=>!t.done);save("tasks",tasks);renderTasks();};renderTasks();

// Stopwatch
let swElapsed=0,swStarted=0,swInterval=null;
function swDisplay(){const t=swElapsed+(swInterval?Date.now()-swStarted:0);const sec=Math.floor(t/1000);$("stopwatch").textContent=[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(v=>String(v).padStart(2,"0")).join(":");}
$("swStart").onclick=()=>{if(swInterval){swElapsed+=Date.now()-swStarted;clearInterval(swInterval);swInterval=null;$("swStart").textContent="Start";}else{swStarted=Date.now();swInterval=setInterval(swDisplay,250);$("swStart").textContent="Pause";}swDisplay();};
$("swLap").onclick=()=>{if(!swInterval)return;const li=document.createElement("li");li.textContent=$("stopwatch").textContent;$("laps").prepend(li);};
$("swReset").onclick=()=>{clearInterval(swInterval);swInterval=null;swElapsed=0;$("swStart").textContent="Start";$("laps").innerHTML="";swDisplay();};swDisplay();

// Unit conversions
const units={kg:["lb"],lb:["kg"],cm:["in"],in:["cm"],c:["f"],f:["c"]};
function fillTo(){const from=$("fromUnit").value; $("toUnit").innerHTML=units[from].map(u=>`<option value="${u}">${({kg:"kg",lb:"lb",cm:"cm",in:"in",c:"°C",f:"°F"})[u]}</option>`).join("");convert();}
function convert(){const v=Number($("convertValue").value),from=$("fromUnit").value,to=$("toUnit").value;if($("convertValue").value===""){ $("convertResult").textContent="Enter a value to convert";return;}let out;if(from==="kg")out=v*2.20462262;if(from==="lb")out=v/2.20462262;if(from==="cm")out=v/2.54;if(from==="in")out=v*2.54;if(from==="c")out=v*9/5+32;if(from==="f")out=(v-32)*5/9;$("convertResult").textContent=`${out.toLocaleString(undefined,{maximumFractionDigits:2})} ${({kg:"lb",lb:"kg",cm:"in",in:"cm",c:"°F",f:"°C"})[from]}`;}
$("fromUnit").onchange=fillTo;$("toUnit").onchange=convert;$("convertValue").oninput=convert;fillTo();

// Notes autosave
$("notes").value=read("notes","");let noteDelay;
$("notes").oninput=()=>{$("saveStatus").textContent="Saving…";clearTimeout(noteDelay);noteDelay=setTimeout(()=>{save("notes",$("notes").value);$("saveStatus").textContent="Saved locally";},300);};
if("Notification"in window&&Notification.permission==="default"){ /* Notifications are optional; no permission prompt on load. */ }
