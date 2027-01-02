// Only send a public nickname and ranking values when the player submits.
const endpoint='https://pressure-washing-tycoon-scores.trimchalk32.chatgpt.site/scores/3d';
const $=id=>document.getElementById(id);
const dialog=$('leaderboard'),rows=$('scoreRows'),state=$('scoreState'),message=$('scoreMessage');
const submit=$('submitScore'),refresh=$('refreshScores'),nickname=$('publicName');
let requestId=0;
$('closeScores').onclick=()=>dialog.close();

export function openScores(ledger,points){
 const prestige=ledger.prestige,jobs=ledger.completed.length;
 $('myScore').textContent=jobs?'Your score · '+points(prestige)+' prestige · '+jobs+(jobs===1?' paid job':' paid jobs'):
  'Finish a paid job to post your first score.';
 $('scoreForm').hidden=!jobs;
 rows.replaceChildren();
 dialog.showModal();dialog.scrollTop=0;
 refresh.onclick=()=>update();
 $('scoreForm').onsubmit=e=>{
  e.preventDefault();
  if(!jobs||submit.disabled)return;
  const name=nickname.value.trim().normalize('NFC');
  if(!name||name.length>24||/[\p{Cc}\p{Cf}<>]/u.test(name)){
   message.textContent='Choose a nickname of up to 24 characters without angle brackets.';return;
  }
  update({name,prestige,jobs});
 };
 async function update(entry){
  const id=++requestId;
  refresh.disabled=submit.disabled=!!entry;
  message.textContent=entry?'Posting score…':'';
  state.textContent=entry?'':'Loading scores…';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try{
   const response=await fetch(endpoint,{
    method:entry?'POST':'GET',body:entry?JSON.stringify(entry):undefined,
    credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal
   });
   if(!response.ok)throw Error();
   const {scores,improved}=await response.json();
   if(id!==requestId)return;
   rows.replaceChildren();
   let rank=0;
   for(const [i,score] of scores.entries()){
    const row=rows.insertRow();
    for(const value of [i+1,score.name,points(score.prestige),score.jobs])row.insertCell().textContent=value;
    if(entry&&score.name.toLowerCase()===entry.name.toLowerCase()){
     rank=i+1;row.className='mine';
    }
   }
   $('scoreTable').scrollTop=0;
   state.textContent=scores.length?'':'No scores yet. Be the first to post one.';
   if(entry){
    message.textContent=!rank?'Your score is outside the top 100.':improved?'Score posted. You rank #'+rank+'.':
     'This nickname already has an equal or higher score at #'+rank+'.';
    rows.querySelector('.mine')?.scrollIntoView({block:'nearest'});
   }
  }catch{
   if(id!==requestId)return;
   state.textContent='';
   message.textContent=entry?'Could not confirm your score. Refresh to check or try again.':'Could not load scores. Select Refresh to retry.';
  }finally{
   clearTimeout(timer);
   if(id===requestId)refresh.disabled=submit.disabled=false;
  }
 }
 update();
}
