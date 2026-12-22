// Set to the verified OSMO WhatsApp number, including country code, digits only.
const whatsapp = '';
menu.onclick = () => menu.setAttribute('aria-expanded', links.classList.toggle('open'));
links.onclick = () => {links.classList.remove('open'); menu.setAttribute('aria-expanded','false')};
for (const modal of document.querySelectorAll('dialog')) {
  const close = document.createElement('button');
  close.className='close';
  close.textContent='×';
  close.setAttribute('aria-label','Close');
  close.onclick=()=>modal.close();
  modal.prepend(close);
}
for (const detail of document.querySelectorAll('details')) {
  const option=document.createElement('button');
  option.textContent=detail.querySelector('summary').textContent;
  option.onclick=()=>{
    answer.textContent=detail.querySelector('p').textContent;
    answer.dataset.topic=option.textContent;
  };
  topics.append(option);
}
function contact(topic='') {
  document.querySelector('dialog[open]')?.close();
  if(topic) message.value=topic;
  statusText.textContent='';
  notice.textContent=whatsapp?'Review and send your request in WhatsApp. Call times are subject to confirmation.':'Direct booking is coming soon. You can copy your draft. Nothing is sent or stored by OSMO.';
  send.textContent=whatsapp?'Continue to WhatsApp':'Copy inquiry';
  if(document.body.dataset.connected==="true"){fields.hidden=false;fields.querySelectorAll("input").forEach(i=>i.required=true);send.textContent="Send inquiry";notice.textContent="We’ll reply by email to confirm a time."}
  consult.showModal();
}
document.querySelector('form').onsubmit=async event=>{
  event.preventDefault();
  if(!fields.hidden) return submitLead(event.target);
  const draft='Hello OSMO, I’d like a consultation. My goal is '+goal.value.toLowerCase()+'. '+message.value;
  if(whatsapp) location.href='https://wa.me/'+whatsapp+'?text='+encodeURIComponent(draft);
  else try {
    await navigator.clipboard.writeText(draft);
    statusText.textContent='Copied. Your request has not been sent.';
  } catch {statusText.textContent=draft}
};
async function submitLead(form){
 const data=new FormData(form);
 send.disabled=true;
 statusText.textContent="Sending…";
 try {
  const response=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
   full_name:data.get('full_name'),email:data.get('email'),consent:data.has('consent'),
   purpose:['live_in','investment',null][goal.selectedIndex],message:goal.value+' — '+message.value
  })});
  const result=await response.json();
  if(response.ok && result.ok){form.reset();statusText.textContent='Request received. We’ll reply by email.'}
  else statusText.textContent=result.error || 'Could not send your request.';
 } catch {statusText.textContent='Delivery could not be confirmed. Please try again.'}
 finally {send.disabled=false}
}
