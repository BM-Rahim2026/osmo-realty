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
  consult.showModal();
}
document.querySelector('form').onsubmit=async event=>{
  event.preventDefault();
  const draft='Hello OSMO, I’d like a consultation. My goal is '+goal.value.toLowerCase()+'. '+message.value;
  if(whatsapp) location.href='https://wa.me/'+whatsapp+'?text='+encodeURIComponent(draft);
  else try {
    await navigator.clipboard.writeText(draft);
    statusText.textContent='Copied. Your request has not been sent.';
  } catch {statusText.textContent=draft}
};
