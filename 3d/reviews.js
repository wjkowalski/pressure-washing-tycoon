// Each customer's first perfect review reflects the actual work at their site.
const praise=[
 "That gum outside my door had been here longer than my cashier. Every last piece is gone.",
 "I can see the joints between the garden stones again. Even the little bend by the flowers is perfect.",
 "I thought those tyre tracks were there for good. The whole drive looks freshly poured.",
 "There was oil in that alley from three different owners. I went looking for it and came up empty.",
 "I walked all the way around the corner looking for a missed patch. Beautiful work.",
 "A laundromat ought to have a clean sidewalk. Now ours finally lives up to the sign.",
 "They went all the way around the house. The back path looks just as good as the front.",
 "Even the chain grease came up. I took the long way around the lake just to admire it.",
 "Salsa, frying oil, gum. All gone before we rolled the truck back into place.",
 "Every step is spotless, right up to the edges. My first client noticed on the way in.",
 "The kennel walk was immaculate. We enjoyed it for a full minute before letting the dogs out.",
 "The courtyard looks lovely again. They even got the tomato stains beside the planters.",
 "The crossing stripes stand out again. We had forgotten just how bright they were.",
 "Those parking bays have seen a lot of leaking engines. You would never know it now.",
 "Even the gum on the cinema steps is gone. A five-star performance.",
 "The lanes look wonderful under the lights. Every single scuff came up.",
 "We had algae all along the pool edge. The whole surround is spotless now.",
 "I stood at centre court and could see the finish right out to the sidelines.",
 "The bus loop has taken years of diesel soot. It looks like the first day of school.",
 "The walk through the nursery is lovely again, even between the busiest rows.",
 "Every trace of transmission fluid is gone. The crew thought we got a new floor.",
 "You got the marks off the apron right where the engines turn. Terrific work.",
 "The berry stains came off and the painted games are bright again. The kids noticed straight away.",
 "We wash things for a living and even we were impressed with that drain apron.",
 "The whole square is spotless. I have never seen it this clean after market day.",
 "All those crushed apples had left their mark. I can finally see the deck underneath.",
 "Anyone who has cleaned a stable aisle knows what a feat this was. Absolutely immaculate.",
 "The old wine stains are gone. I can tell which tiles are actually red again.",
 "The fish oil is gone and so is that white crust of salt. Excellent work from end to end.",
 "I walked down the launch ramp and back up. Every stubborn patch came clean.",
 "The gulls owe you an apology. The dock looks beautiful.",
 "The unloading slab looks better than the day we opened. Every shell mark is gone.",
 "Those damp steps have been a headache for years. They look wonderful again.",
 "They got every last drift of sand off the terrace. It looks ready for the brochure.",
 "I had forgotten the stone was that colour under all the winter salt.",
 "Every tier is clean, and somehow even the oldest gum has vanished.",
 "The staircase belongs in the gallery now. Such care on every step.",
 "What a difference on the campus paths. The last of the leaves and gum are gone.",
 "We can follow every court line without losing it under a shoe mark. Excellent finish.",
 "Those scuffs were older than some of our players. The whole concourse looks new.",
 "Every trace of sticky cotton candy is gone. That platform has never looked better.",
 "The lift landing is spotless right down to the last bit of winter grit.",
 "You cleared years of brake dust off the platform. I had to check the old photographs.",
 "The boarding stand looks ready for its first flight. Beautifully even work.",
 "Every streak of salt came off the ramp. You made a hard job look easy.",
 "That red dust gets everywhere. The whole ring is clean, even along the inside curve.",
 "The hydraulic stains are finally off the yard. Our crew is delighted.",
 "The boards look gorgeous all the way around the banking.",
 "No burnt rubber left in the pit lane. The team came out to take pictures.",
 "Clay and old oil, both gone. Nobody in the yard thought you could do it.",
 "That mix of sawdust and resin sticks like glue. You got the whole deck clean.",
 "The grease is gone from the loading apron. Excellent work right across the bay.",
 "We store road salt here. Getting the whole surface free of brine is quite an achievement.",
 "The foundations look bright again. All that pollen and mud is gone.",
 "The brewery floor is spotless. I would happily have you back after the next big brew.",
 "The grain dust gets into every corner. You found them all.",
 "I thought the mineral scale was part of the catwalk. It came up beautifully.",
 "The soot is gone and the apron is an even colour again. Outstanding.",
 "We can see the metal again under all that rust and seaweed. Fine work.",
 "Every mineral streak came off the crest. The view down the spillway is extraordinary.",
 "The haul road looks as if nobody has driven a truck over it yet.",
 "I know what it takes to lift heavy oil. This deck is immaculate.",
 "The helipad looks sharp again. You handled the crude oil and salt beautifully.",
 "You made our test stand look like it has never had an engine on it.",
 "The staircase is ready for opening night. Even the gum in the busiest spots is gone.",
 "The lantern walk looks serene again. Thank you for such careful work.",
 "The calcium deposits have vanished. We can see the fountain terrace in all its detail.",
 "The glaze on the courtyard tiles catches the light again. A remarkable finish.",
 "Our visitors can see the path through the glasshouse again. Every patch of algae is gone.",
 "After that monsoon we could barely see the sandstone. It looks magnificent.",
 "The passengers noticed the difference on the lido deck before we even announced it.",
 "The whole terrace looks fresh again. It is quite a sight with the city behind it.",
 "The cargo ramp is clear of exhaust stains. That was a very big job done very well.",
 "Salt and tyre marks came off the entire span. A superb result.",
 "The fountain walk looks as good as the gardens again. Every fruit stain came up.",
 "Those steps are clear of river silt from one end to the other. Lovely work.",
 "The forecourt is sparkling again. Even the gulls looked impressed.",
 "You brought out the stone beneath those copper streaks. Beautifully done.",
 "The esplanade looks magnificent from the tower. It looks even better up close.",
 "You lifted the grease and rust from the deck. I wish you could see the before pictures.",
 "You got the salt off the full length of the walkway. That is quite a walk.",
 "The terraces are beautiful again. That fine limestone dust was everywhere.",
 "The processional path is clear of moss. What a pleasure to walk it again.",
 "The upper concourse is spotless. We have never had a cleanup like this after a full house.",
 "Every footmark came off the marble. The whole approach looks luminous.",
 "The reflecting pool is ready to fill again. The basin looks immaculate.",
 "All the pine resin came off the viewing terrace. Our grounds crew wants your number.",
 "You got the landing marks off that enormous deck. The flight crew sends its compliments.",
 "The platform looks bright again. Even the worst streaks of brake dust came off.",
 "We followed the rampart looking for a patch of moss. We are still looking.",
 "The treasury courtyard is clear of red sand again. A beautiful job.",
 "The summit terraces look wonderful. There is no trace of that stubborn growth.",
 "The pad looks like we have never launched anything. We will fix that shortly.",
 "The whole avenue is free of desert dust. The effect at sunset is extraordinary.",
 "All the landing rubber is gone. The runway markings are clear from the air again.",
 "Every mineral streak is gone from the dam face. Our inspection crew was astonished.",
 "The bow is gleaming again. People on the quay stopped to watch the ship come in.",
 "Our booster came back from space. You made it look like it came out of the factory.",
 "Even the edges of the steps are spotless. What a welcome for our visitors.",
 "We asked you to remove centuries of dust. You left us a pyramid fit for a pharaoh."
];

const headlines=['','Needs another visit','Too many missed spots','A mixed result','Good work overall','Spotless'];
const repeatPraise=[
 'I booked you again because I was so pleased last time. Every bit as good this time around.',
 'Just had another look at the finish. Whatever you are doing, keep doing it. I will be calling again.',
 'We keep asking you back for a reason. Beautiful work, right to the edges.'
];

// Called once at invoice time. A receipt and its tip are never rerolled by the UI.
export function customerReview(job,receipt,missed,earlier){
 const perfect=receipt.streak>0;
 const stars=perfect?5:receipt.paid===0?1:missed>.10?2:receipt.customer||receipt.splashes||receipt.blowerHits?3:4;
 let title=headlines[stars],body;
 if(perfect){
  const repeat=earlier.find(r=>r.job===job.id&&r.stars===5);
  body=repeat?repeatPraise[(repeatPraise.indexOf(repeat.body)+1)%repeatPraise.length]:praise[job.id-1];
  title=repeat?'Just as good as last time':['Absolutely spotless','Worth every penny','I would hire you again','Beautiful work'][(job.id-1)%4];
 }else{
  const notes=[];
  if(receipt.customer){
   notes.push(receipt.customer.reason.slice(1,-1));
   notes.push(stars===1?'I cannot pay for this as it stands.':stars===2?'I expected a more thorough wash.':'Please give it another look before sending the bill next time.');
  }else if(receipt.change<job.points*100){
   notes.push('It looks much better. I found a few missed spots on the '+job.surface.toLowerCase()+'.');
  }else notes.push('The '+job.surface.toLowerCase()+' looks fantastic.');
  if(receipt.splashes)notes.push('Please watch out for people walking past. Someone got soaked.');
  if(receipt.blowerHits)notes.push('Please keep the leaf blower pointed away from passersby.');
  body=notes.join(' ');
 }
 const tip=perfect&&Math.random()<1/3?Math.round(receipt.paid/10):0;
 return {job:job.id,stars,title,body,tip};
}

const $=id=>document.getElementById(id);
function add(parent,tag,style,text){
 const el=document.createElement(tag);
 el.className=style;
 if(text!==undefined)el.textContent=text;
 parent.append(el);return el;
}
export function starText(n){return '★'.repeat(n)+'☆'.repeat(5-n)}
function reviewStars(parent,n){
 const stars=add(parent,'span','stars',starText(n));
 stars.setAttribute('role','img');stars.setAttribute('aria-label',n+' out of 5 stars');
}

function ownerReply(container,review,save){
 function show(){
  container.replaceChildren();
  if(review.reply){
   const answer=add(container,'div','ownerReply');
   add(answer,'strong','','Response from the owner');
   add(answer,'p','',review.reply);
  }
  const reply=add(container,'button','replyLink',review.reply?'Edit reply':'Reply as owner');
  reply.onclick=edit;
 }
 function edit(){
  container.replaceChildren();
  const form=add(container,'form','replyEditor');
  const label=add(form,'label','','Your response as business owner');
  const field=add(label,'textarea','');
  field.rows=3;field.required=true;field.value=review.reply||'';
  field.placeholder='Write your reply…';
  const message=add(form,'span','reviewError');
  message.setAttribute('role','alert');
  const actions=add(form,'div','reviewActions');
  const cancel=add(actions,'button','cancelReply','Cancel');
  cancel.type='button';cancel.onclick=show;
  const submit=add(actions,'button','',review.reply?'Save reply':'Post reply');
  submit.type='submit';
  field.oninput=()=>{submit.disabled=!field.value.trim()};
  field.oninput();
  form.onsubmit=e=>{
   e.preventDefault();
   const text=field.value.trim();
   if(!text)return;
   if(!save(text)){message.textContent='Could not save your reply in this browser.';return}
   review.reply=text;show();
   container.querySelector('button').focus({preventScroll:true});
  };
  field.focus();form.scrollIntoView({block:'nearest'});
 }
 show();
}

export function averageRating(reviews){
 return reviews.length?(reviews.reduce((sum,r)=>sum+r.stars,0)/reviews.length).toFixed(1):'—';
}

export function openReviews({reviews,tipsEarned},jobs,money,saveReply,startAt){
 const dialog=$('reviewBoard'),list=$('reviewList'),ratings=$('ratings');
 const counts=[0,0,0,0,0,0];
 let filter=0;
 for(const review of reviews)counts[review.stars]++;
 const n=reviews.length;
 $('meanScore').textContent=averageRating(reviews);
 $('reviewCount').textContent=n+' customer review'+(n===1?'':'s');
 $('tipsTotal').textContent=money(tipsEarned);
 ratings.replaceChildren();
 for(let stars=5;stars;stars--){
  const row=add(ratings,'button','ratingRow');
  row.disabled=!counts[stars];
  row.dataset.rating=stars;
  add(row,'span','',stars+' star');
  const bar=add(row,'span','ratingTrack');
  add(bar,'i','').style.width=(n?counts[stars]*100/n:0)+'%';
  add(row,'b','',counts[stars]);
  row.onclick=()=>{filter=filter===stars?0:stars;render()};
 }
 function render(){
  for(const row of ratings.children)row.setAttribute('aria-pressed',String(Number(row.dataset.rating)===filter));
  $('reviewHeading').textContent=filter?filter+'-star reviews':'Latest reviews';
  $('allReviews').hidden=!filter;
  list.replaceChildren();
  if(!n)add(list,'p','emptyReviews','Send your first invoice to hear from a customer.');
  for(let i=n-1;i>=0;i--){
   const review=reviews[i];
   if(filter&&review.stars!==filter)continue;
   const job=jobs[review.job-1];
   const card=add(list,'article','reviewCard');
   card.dataset.review=i;
   const header=add(card,'div','reviewBy');
   const initials=job.client.split(' ').slice(0,2).map(w=>w[0]).join('');
   add(header,'span','reviewAvatar',initials).setAttribute('aria-hidden','true');
   const author=add(header,'div','');
   add(author,'strong','',job.client);
   add(author,'span','reviewSite',job.name+' · '+job.surface);
   if(review.tip)add(header,'span','tipTag','Tipped '+money(review.tip));
   const headline=add(card,'h4','');
   reviewStars(headline,review.stars);
   add(headline,'span','',review.title);
   add(card,'p','',review.body);
   ownerReply(add(card,'div','replyBox'),review,text=>saveReply(i,review,text));
  }
  list.scrollTop=0;
 }
 $('allReviews').onclick=()=>{filter=0;render()};
 $('closeReviews').onclick=()=>dialog.close();
 render();dialog.showModal();dialog.scrollTop=0;
 if(startAt!==undefined){
  const card=list.querySelector('[data-review="'+startAt+'"]');
  card?.scrollIntoView({block:'nearest'});
 }
}
