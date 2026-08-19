const $=id=>document.getElementById(id);
const status=$("status");

$("themeBtn").onclick=()=>document.body.classList.toggle("light");

function getLocation(){
 status.textContent="Obteniendo ubicación...";
 if(!navigator.geolocation){status.textContent="Tu navegador no permite ubicación.";return}
 navigator.geolocation.getCurrentPosition(pos=>{
   const {latitude,longitude}=pos.coords;
   $("locationText").textContent=`Latitud: ${latitude.toFixed(6)} | Longitud: ${longitude.toFixed(6)}`;
   const link=`https://www.google.com/maps?q=${latitude},${longitude}`;
   $("mapLink").href=link;$("mapLink").hidden=false;
   status.textContent="Ubicación obtenida correctamente.";
 },()=>{status.textContent="No se pudo obtener la ubicación. Revisa los permisos.";});
}
$("locationBtn").onclick=getLocation;

$("saveContact").onclick=()=>{
 const name=$("contactName").value.trim(), phone=$("contactPhone").value.trim();
 if(!name||!phone){$("contactSaved").textContent="Completa nombre y teléfono.";return}
 localStorage.setItem("safe_contact",JSON.stringify({name,phone}));
 $("contactSaved").textContent=`Guardado: ${name} — ${phone}`;
};
const saved=JSON.parse(localStorage.getItem("safe_contact")||"null");
if(saved){$("contactName").value=saved.name;$("contactPhone").value=saved.phone;$("contactSaved").textContent=`Guardado: ${saved.name} — ${saved.phone}`}

$("callBtn").onclick=()=>{
 const saved=JSON.parse(localStorage.getItem("safe_contact")||"null");
 if(saved) location.href="tel:"+saved.phone;
 else alert("Primero guarda un contacto de emergencia.");
};

let alarm;
$("alarmBtn").onclick=()=>{
 if(alarm){clearInterval(alarm);alarm=null;status.textContent="Alarma desactivada.";return}
 try{alarm=new AudioContext();const osc=alarm.createOscillator(),gain=alarm.createGain();osc.connect(gain);gain.connect(alarm.destination);osc.frequency.value=880;gain.gain.value=.08;osc.start();$("alarmBtn").querySelector("b").textContent="Alarma activa";setTimeout(()=>{osc.stop();alarm=null},3000);status.textContent="Alarma activada durante 3 segundos."}catch(e){alert("El dispositivo bloqueó el sonido.");}
};

let pressTimer;
$("sosBtn").addEventListener("pointerdown",()=>{
 status.textContent="SOS preparado...";
 pressTimer=setTimeout(()=>{
   navigator.vibrate?.([300,100,300]);
   const saved=JSON.parse(localStorage.getItem("safe_contact")||"null");
   if(saved){
     const msg=encodeURIComponent("🚨 SOS. Necesito ayuda. Estoy activando SafeSegurity.");
     location.href=`sms:${saved.phone}?body=${msg}`;
   }else alert("SOS activado. Guarda primero un contacto de emergencia para enviar el aviso.");
 },1200);
});
["pointerup","pointerleave","pointercancel"].forEach(e=>$("sosBtn").addEventListener(e,()=>clearTimeout(pressTimer)));

$("contactsBtn").onclick=()=>document.querySelector(".panel:last-of-type").scrollIntoView({behavior:"smooth"});

if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
