'use strict';
(()=>{
 const el=id=>document.getElementById(id);
 const money=n=>n.toLocaleString('ko-KR')+'원';
 const year=Number(new Intl.DateTimeFormat('en',{year:'numeric',timeZone:'Asia/Seoul'}).format(new Date()));
 const output=(heading,msg,line='',math='')=>{
  el('kicker').textContent=heading;el('value').textContent=msg;
  el('explain').textContent=line;el('math').textContent=math;
 };
 function clear(){
  el('error').textContent='';
  output('월 변제금 미리보기','내 월급에서 얼마나 남을까요?', '입력하면 생계비를 뺀 금액과 계산 과정을 여기에서 확인할 수 있어요.');
 }
 function reset(){
  for(const id of ['income','debt']){el(id).value='';el(id+'-help').textContent='';}
  el('people').value='1';el('year').value=[2026,2027].includes(year)?String(year):'';clear();
 }
 function fail(id,text){el('error').textContent=text;el(id).focus({preventScroll:true});}
 function run(){
  clear();
  const a=HaeramMoney.parse(el('income').value,'income'),b=HaeramMoney.parse(el('debt').value,'debt');
  if(!a||a.won>100000000)return fail('income','월평균 세후 소득을 확인해 주세요. 월 1억 원까지 계산합니다.');
  if(!b||!b.won||b.won>10000000000)return fail('debt','남은 무담보 원금을 확인해 주세요. 0원보다 큰 금액을 입력해 주세요.');
  const basis=Number(el('year').value);
  if(![2026,2027].includes(basis))return fail('year','계산할 기준 연도를 선택해 주세요.');
  const value=HaeramRepayment.preview({monthlyNet:a.won,debt:b.won,people:Number(el('people').value)},basis);
  if(value.status==='scope-review')return fail('debt','무담보 잔액 10억 원까지의 간이 계산입니다. 채무의 종류와 금액을 따로 확인해 주세요.');
  if(!('living' in value))return fail('income','입력한 금액과 기준 연도를 확인해 주세요.');
  const math='세후 월소득  '+money(a.won)+'\n기본 생계비  − '+money(value.living)+'\n무담보 원금  '+money(b.won);
  if(value.status==='estimate')output(basis+'년 기준 · 36개월 가정','월 '+money(value.monthly),'단순 합계는 '+money(value.total)+'입니다. 재산이나 추가 생계비 등에 따라 법원에서 정하는 금액은 달라질 수 있어요.',math);
  else if(value.status==='living-review')output('소득과 생활비 확인','기본 생계비를 빼면 남는 금액이 없어요.','월 변제금이 0원으로 정해지는 것은 아닙니다. 소득이 일정한지, 몇 명의 생계비가 인정되는지 확인해 주세요.',math);
  else output('원금과 기간 확인','월 여력 '+money(value.available),'이 금액을 36개월 동안 내면 입력한 원금 이상이 됩니다. 실제 월 변제금은 기간과 이자 등을 함께 검토해야 합니다.',math);
  window.HaeramAnalytics?.repaymentPreview();
  const pane=document.querySelector('.out');
  if(matchMedia('(max-width:760px)').matches&&pane.getBoundingClientRect().bottom>innerHeight){
   pane.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
 }
 for(const id of ['income','debt']){
  el(id).addEventListener('input',()=>{clear();const v=HaeramMoney.parse(el(id).value,id);el(id+'-help').textContent=v?money(v.won)+'으로 계산합니다.':'';});
  el(id).addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)run();});
 }
 for(const id of ['year','people'])el(id).addEventListener('change',clear);
 el('reset').addEventListener('click',reset);el('run').addEventListener('click',run);reset();
})();
