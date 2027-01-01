// Public leaderboard. Named game saves never leave this browser.
const scoresURL="https://pressure-washing-tycoon-scores.trimchalk32.chatgpt.site/scores";
async function scoreRequest(entry){
 const request={credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'};
 if(entry){
  request.method='POST';
  request.body=JSON.stringify(entry);
 }
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(scoresURL,{...request,signal:controller.signal});
  const body=await response.json();
  if(!response.ok||!Array.isArray(body.scores))throw Error('Scores unavailable');
  return body;
 }finally{clearTimeout(timer)}
}
