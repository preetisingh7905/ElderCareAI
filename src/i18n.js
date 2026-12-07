import React, { createContext, useContext, useState } from 'react';
import { Alert } from 'react-native';

let LANG = 'hi'; // 'hi' = Devanagari Hindi, 'en' = English

// Home ke liye
const D = {
  hi: { hello: 'नमस्ते', sos: '🚨  इमरजेंसी SOS', voice: 'बोलकर बताएं', med: 'दवाई', doc: 'डॉक्टर', fam: 'परिवार',
        ok: 'मैं ठीक हूँ', helper: 'अस्पताल सहायक', gov: 'सरकारी योजना', sathi: 'साथी नेटवर्क', profile: 'मेरी प्रोफ़ाइल', lang: 'English' },
  en: { hello: 'Hello', sos: '🚨  EMERGENCY SOS', voice: 'Speak', med: 'Medicine', doc: 'Doctor', fam: 'Family',
        ok: "I'm fine", helper: 'Hospital Helper', gov: 'Govt Schemes', sathi: 'Sathi Network', profile: 'My Profile', lang: 'हिंदी' },
};

// Baaki saari screens: "Hinglish|Hindi|English". Nayi line jodkar kuch bhi translate kar sakte hain.
// Lambi line pehle match hoti hai, isliye poora sentence aur chhota word dono rakh sakte hain.
const RAW = `
Aapka apna saathi. Dawai, doctor aur parivaar, sab ek jagah.|आपका अपना साथी। दवाई, डॉक्टर और परिवार, सब एक जगह।|Your own companion. Medicine, doctor and family, all in one place.
Phone number aur password bharein.|फ़ोन नंबर और पासवर्ड भरें।|Enter your phone number and password.
Naam, 10 anko ka phone aur kam se kam 4 akshar ka password bharein.|नाम, 10 अंकों का फ़ोन और कम से कम 4 अक्षर का पासवर्ड भरें।|Enter your name, a 10-digit phone and a password of at least 4 characters.
Phone number (badal nahi sakte)|फ़ोन नंबर (बदल नहीं सकते)|Phone number (cannot be changed)
Is number se account pehle se hai.|इस नंबर से अकाउंट पहले से है।|An account with this number already exists.
Phone number ya password galat hai.|फ़ोन नंबर या पासवर्ड गलत है।|Phone number or password is wrong.
Internet ya server se connection nahi ho paya. Dobara koshish karein.|इंटरनेट या सर्वर से कनेक्शन नहीं हो पाया। दोबारा कोशिश करें।|Could not connect to the internet or server. Please try again.
10 anko ka number|10 अंकों का नंबर|10-digit number
Phone number|फ़ोन नंबर|Phone number
Password|पासवर्ड|Password
Andar jayein|अंदर जाएं|Log in
Naya account banayein|नया अकाउंट बनाएं|Create new account
Account banayein|अकाउंट बनाएं|Create account
Account nahi bana|अकाउंट नहीं बना|Could not create account
Login nahi hua|लॉगिन नहीं हुआ|Login failed
Poora naam|पूरा नाम|Full name
Umar|उम्र|Age
Zaroori|ज़रूरी|Required
Check karein|जाँचें|Please check
Naya Account|नया अकाउंट|New Account
Bol kar batayein|बोलकर बताएं|Speak
Dawai Reminder|दवाई रिमाइंडर|Medicine Reminder
Parivaar Contacts|परिवार के संपर्क|Family Contacts
Hospital Sahayak|अस्पताल सहायक|Hospital Helper
Sarkari Yojana|सरकारी योजना|Government Schemes
Meri Profile|मेरी प्रोफ़ाइल|My Profile
Nayi dawai jodein|नई दवाई जोड़ें|Add new medicine
Abhi koi dawai nahi judi hai.|अभी कोई दवाई नहीं जुड़ी है।|No medicine added yet.
Dawai ka naam|दवाई का नाम|Medicine name
Kitni matra (jaise 1 goli)|कितनी मात्रा (जैसे 1 गोली)|Dose (e.g. 1 tablet)
Roz ka samay (24 ghante, jaise 08:00 ya 20:30)|रोज़ का समय (24 घंटे, जैसे 08:00 या 20:30)|Daily time (24-hour, e.g. 08:00 or 20:30)
Samay is tarah likhein: 08:00 ya 20:30|समय इस तरह लिखें: 08:00 या 20:30|Write time like: 08:00 or 20:30
 roz | रोज़ | daily 
 baje| बजे|
Naya appointment jodein|नया अपॉइंटमेंट जोड़ें|Add new appointment
Koi appointment nahi hai.|कोई अपॉइंटमेंट नहीं है।|No appointments yet.
Doctor / Hospital ka naam|डॉक्टर / अस्पताल का नाम|Doctor / Hospital name
Tareekh (jaise 05-12-2026)|तारीख़ (जैसे 05-12-2026)|Date (e.g. 05-12-2026)
Samay (24 ghante, jaise 10:30)|समय (24 घंटे, जैसे 10:30)|Time (24-hour, e.g. 10:30)
Tareekh 05-12-2026 aur samay 10:30 jaise likhein.|तारीख़ 05-12-2026 और समय 10:30 जैसे लिखें।|Write date like 05-12-2026 and time like 10:30.
(1 ghante pehle yaad dilayenge)|(1 घंटे पहले याद दिलाएंगे)|(reminder 1 hour before)
Parivaar ka sadasya jodein|परिवार का सदस्य जोड़ें|Add family member
Emergency ke liye kam se kam ek contact jodein.|इमरजेंसी के लिए कम से कम एक संपर्क जोड़ें।|Add at least one contact for emergencies.
Rishta (jaise beta)|रिश्ता (जैसे बेटा)|Relation (e.g. son)
Phone number 10 anko ka hona chahiye.|फ़ोन नंबर 10 अंकों का होना चाहिए।|Phone number must be 10 digits.
Naam|नाम|Name
Save karein|सेव करें|Save
Save ho raha hai...|सेव हो रहा है...|Saving...
Save nahi hua|सेव नहीं हुआ|Could not save
Hatayein?|हटाएं?|Delete?
Hatayein|हटाएं|Delete
Kya aap ise hatana chahte hain?|क्या आप इसे हटाना चाहते हैं?|Do you want to delete this?
Haan, hatayein|हाँ, हटाएं|Yes, delete
Nahi hata|नहीं हटा|Could not delete
Nahi|नहीं|No
Wapas|वापस|Back
Sab jaankari bharein.|सब जानकारी भरें।|Fill in all details.
Ek minute...|एक मिनट...|One moment...
Kuch gadbad ho gayi|कुछ गड़बड़ हो गई|Something went wrong
Dobara koshish karein|दोबारा कोशिश करें|Try again
Kya aap sach mein madad chahte hain?|क्या आप सच में मदद चाहते हैं?|Do you really need help?
Haan, bhejein|हाँ, भेजें|Yes, send
Contact nahi mila|संपर्क नहीं मिला|No contact found
Pehle Parivaar mein kam se kam ek contact jodein.|पहले परिवार में कम से कम एक संपर्क जोड़ें।|First add at least one contact in Family.
Sandesh nahi ja paya. Seedha 112 par call karein.|संदेश नहीं जा पाया। सीधे 112 पर कॉल करें।|Message could not be sent. Call 112 directly.
Sandesh aur aapki location tayyar hai.|संदेश और आपकी लोकेशन तैयार है।|Message and your location are ready.
Sandesh bheja gaya (location nahi mili).|संदेश भेजा गया (लोकेशन नहीं मिली)।|Message sent (location not found).
Dabane par aapke parivaar ko turant khabar jayegi.|दबाने पर आपके परिवार को तुरंत खबर जाएगी।|Your family will be told right away when you press this.
 ko SMS bhejein| को SMS भेजें|: send SMS
Ambulance 108 ko call karein|एम्बुलेंस 108 को कॉल करें|Call ambulance 108
Police / Emergency 112|पुलिस / इमरजेंसी 112|Police / Emergency 112
Emergency?|इमरजेंसी?|Emergency?
Emergency|इमरजेंसी|Emergency
Aaj aap kaisa mehsoos kar rahe hain?|आज आप कैसा महसूस कर रहे हैं?|How are you feeling today?
Main theek hoon|मैं ठीक हूँ|I'm fine
Thoda kamzor hoon|थोड़ा कमज़ोर हूँ|I feel a bit weak
Tabiyat kharab hai|तबीयत ख़राब है|I'm not feeling well
Theek hoon|ठीक हूँ|Fine
Thoda kamzor|थोड़ा कमज़ोर|A bit weak
Tabiyat kharab|तबीयत ख़राब|Unwell
Pichhle check-in|पिछले चेक-इन|Past check-ins
Abhi koi check-in nahi hai.|अभी कोई चेक-इन नहीं है।|No check-ins yet.
Kya parivaar ko SMS bhejna hai?|क्या परिवार को SMS भेजना है?|Send an SMS to your family?
Parivaar ko bhi batayein?|परिवार को भी बताएं?|Tell your family too?
Haan, SMS bhejein|हाँ, SMS भेजें|Yes, send SMS
Abhi nahi|अभी नहीं|Not now
Aapka haal darj ho gaya.|आपका हाल दर्ज हो गया।|Your status has been saved.
Darj ho gaya|दर्ज हो गया|Saved
Nahi gaya|नहीं गया|Could not save
Sahayak chunein|सहायक चुनें|Choose a helper
Anubhav: |अनुभव: |Experience: 
 saal| साल| years
Verification poora|वेरिफ़िकेशन पूरा|Verification complete
Verification baaki|वेरिफ़िकेशन बाकी|Verification pending
Book karein|बुक करें|Book
 ko book karein| को बुक करें|: book now
Meri bookings|मेरी बुकिंग|My bookings
Abhi koi booking nahi hai.|अभी कोई बुकिंग नहीं है।|No bookings yet.
Status: |स्टेटस: |Status: 
Pending|लंबित|Pending
Confirmed|पक्की|Confirmed
Cancelled|रद्द|Cancelled
Booking radd karein?|बुकिंग रद्द करें?|Cancel booking?
Booking radd karein|बुकिंग रद्द करें|Cancel booking
Haan, radd karein|हाँ, रद्द करें|Yes, cancel
Radd nahi hui|रद्द नहीं हुई|Could not cancel
Hospital ka naam likhein.|अस्पताल का नाम लिखें।|Enter the hospital name.
Hospital ka naam|अस्पताल का नाम|Hospital name
Koi zaroori baat (zaroori nahi)|कोई ज़रूरी बात (ज़रूरी नहीं)|Anything important (optional)
Booking bhejein|बुकिंग भेजें|Send booking
Bhej rahe hain...|भेज रहे हैं...|Sending...
Tareekh aur samay aage ka hona chahiye.|तारीख़ और समय आगे का होना चाहिए।|Date and time must be in the future.
Booking bhej di gayi|बुकिंग भेज दी गई|Booking sent
Sahayak ke confirm karne par status "Confirmed" ho jayega.|सहायक के पक्का करने पर स्टेटस "पक्की" हो जाएगा।|The status will change to "Confirmed" once the helper accepts.
Booking nahi hui|बुकिंग नहीं हुई|Booking failed
Yojana khojein|योजना खोजें|Search schemes
jaise pension|जैसे पेंशन|e.g. pension
Koi yojana nahi mili.|कोई योजना नहीं मिली।|No scheme found.
Kaun le sakta hai|कौन ले सकता है|Who can apply
Kaise aavedan karein|कैसे आवेदन करें|How to apply
Official website kholein|ऑफ़िशियल वेबसाइट खोलें|Open official website
Call karein|कॉल करें|Call
Pakki jaankari ke liye official site dekhein.|पक्की जानकारी के लिए ऑफ़िशियल साइट देखें।|Check the official site for confirmed details.
Band karein|बंद करें|Close
Poori jaankari|पूरी जानकारी|Full details
Nahi khul paya|नहीं खुल पाया|Could not open
Apne aas-paas ke sathi|अपने आस-पास के साथी|Companions near you
Aap judey hain (chhodein)|आप जुड़े हैं (छोड़ें)|You have joined (leave)
Judein|जुड़ें|Join
Meri jaankari|मेरी जानकारी|My details
Badlav save karein|बदलाव सेव करें|Save changes
Badlav karein|बदलाव करें|Edit
Save ho gaya|सेव हो गया|Saved
Aapki profile badal gayi.|आपकी प्रोफ़ाइल बदल गई।|Your profile has been updated.
Naam likhein.|नाम लिखें।|Enter your name.
Logout|लॉगआउट|Log out
Apni baat likhein ya bolein|अपनी बात लिखें या बोलें|Type or say what you need
jaise: meri dawai dikhao|जैसे: मेरी दवाई दिखाओ|e.g. show my medicine
Keyboard ke mic 🎤 se bolkar bhi likh sakte hain.|कीबोर्ड के माइक 🎤 से बोलकर भी लिख सकते हैं।|You can also speak using the keyboard mic 🎤.
Chalayein|चलाएं|Go
Aap kya karna chahte hain?|आप क्या करना चाहते हैं?|What would you like to do?
Samajh nahi aaya. Aise bolein: dawai, doctor, madad, parivaar, sahayak, yojana|समझ नहीं आया। ऐसे बोलें: दवाई, डॉक्टर, मदद, परिवार, सहायक, योजना|Not understood. Try: medicine, doctor, help, family, helper, scheme
Meri Seva Diary|मेरी सेवा डायरी|My Seva Diary
Recording shuru karein|रिकॉर्डिंग शुरू करें|Start recording
Recording band karein|रिकॉर्डिंग बंद करें|Stop recording
Recording chal rahi hai...|रिकॉर्डिंग चल रही है...|Recording...
Abhi koi recording nahi hai.|अभी कोई रिकॉर्डिंग नहीं है।|No recordings yet.
Recording|रिकॉर्डिंग|Recording
Sunein|सुनें|Play
Roken|रोकें|Pause
Permission chahiye|अनुमति चाहिए|Permission needed
Mic ki permission allow karein.|माइक की अनुमति दें।|Please allow the microphone.
Text mein badalna abhi prototype hai.|टेक्स्ट में बदलना अभी प्रोटोटाइप है।|Speech-to-text is still a prototype.
`;
const ENTRIES = RAW.split('\n').filter((l) => l.trim()).map((l) => l.split('|')).filter((a) => a.length === 3)
  .sort((a, b) => b[0].length - a[0].length);

export function tx(s) {
  if (typeof s !== 'string' || !s) return s;
  const i = LANG === 'hi' ? 1 : 2;
  let out = s;
  for (const e of ENTRIES) if (out.includes(e[0])) out = out.split(e[0]).join(e[i]);
  return out;
}

// Alert ke title, message aur buttons bhi apne aap translate honge.
const origAlert = Alert.alert.bind(Alert);
Alert.alert = (t, m, b, o) => origAlert(tx(t), tx(m), b && b.map((x) => ({ ...x, text: tx(x.text) })), o);

const Ctx = createContext(null);
export const useLang = () => useContext(Ctx);

export function LangProvider({ children }) {
  const [lang, setLang] = useState('hi');
  const t = (k) => D[lang][k];
  const toggle = () => { const n = lang === 'hi' ? 'en' : 'hi'; LANG = n; setLang(n); };
  return <Ctx.Provider value={{ t, toggle, lang }}>{children}</Ctx.Provider>;
}
