// Service worker لإشعارات FCM. انسخ نفس بيانات firebase من config.js هنا.
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
firebase.initializeApp({apiKey:"",authDomain:"",projectId:"",messagingSenderId:"",appId:""});
if(firebase.app().options.apiKey){
    const m=firebase.messaging();
    m.onBackgroundMessage(p=>{const n=p.notification||{};self.registration.showNotification(n.title||'مساعد HR',{body:n.body||'',icon:'icon.svg'});});
}
