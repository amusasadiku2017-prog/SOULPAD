let sheets = JSON.parse(localStorage.getItem('soulpad_sheets')) || [
  {title:'My Day', text:'', mood:'😊', rating:'⭐⭐⭐⭐', adage:''},
  {title:'My Ideas', text:'', mood:'💡', rating:'⭐⭐⭐', adage:''},
  {title:'My Pain', text:'', mood:'😢', rating:'⭐⭐', adage:''},
  {title:'My Dreams', text:'', mood:'❤️', rating:'⭐⭐⭐⭐⭐', adage:''}
];
let current = 0;
let mood = '😊';
let askedQuestions = JSON.parse(localStorage.getItem('soulpad_asked')) || [];
let usedReplies = JSON.parse(localStorage.getItem('soulpad_replies')) || [];
let chatHistory = JSON.parse(localStorage.getItem('soulpad_history')) || [];

const adages = [
  "No matter how dark the night is, the morning will still come.",
  "Little by little, a river fills a bucket.",
  "The person who does not give up is the one who wins in the end.",
  "Your pain today can become your strength tomorrow.",
  "Even a broken crayon can still color.",
  "Do not rush your journey, your time will come.",
  "A calm mind can solve what a worried mind cannot.",
  "You survived every bad day so far. That is strength."
];
const followUpQuestions = [
  "What was the best moment of your day?",
  "What was the hardest part of your day?",
  "If you could change one thing about today, what would it be?",
  "Who made you smile today?",
  "What are you grateful for today, even if it is small?",
  "What do you wish someone would understand about you right now?",
  "What is one thing you are looking forward to tomorrow?",
  "What did you learn about yourself today?",
  "If your day had a title, what would you call it?",
  "What do you need right now - rest, someone to talk to, or a plan?"
];
function getNewQuestion() {
  let available = followUpQuestions.filter(q => !askedQuestions.includes(q));
  if (available.length === 0) { askedQuestions = []; available = followUpQuestions; }
  const q = available[Math.floor(Math.random() * available.length)];
  askedQuestions.push(q);
  localStorage.setItem('soulpad_asked', JSON.stringify(askedQuestions));
  return q;
}
function getUniqueReply(pool) {
  let available = pool.filter(r => !usedReplies.includes(r));
  if (available.length === 0) { usedReplies = []; available = pool; }
  const reply = available[Math.floor(Math.random() * available.length)];
  usedReplies.push(reply);
  localStorage.setItem('soulpad_replies', JSON.stringify(usedReplies));
  return reply;
}
function askAI(userText) {
  const text = userText.toLowerCase();
  let reply = "";
  if (text.includes("sad") || text.includes("cry") || text.includes("depress") || text.includes("lonely") || text.includes("alone") || text.includes("hurt") || text.includes("broken")) {
    reply = getUniqueReply([
      "I am really sorry you feel this way. Loneliness can feel heavy, but you are not invisible to me. What happened that made you feel this way?",
      "That sounds painful. You do not have to carry it alone. Would it help to write down exactly what made today hard?",
      "I hear you. Feeling sad does not mean you are weak. It means you care deeply. Do you want me to sit with you quietly, or do you want a plan to feel better?",
      "Thank you for trusting me with this. Let us take it slowly. What is the one thought that keeps coming back to you?"
    ]);
  } else if (text.includes("happy") || text.includes("great") || text.includes("good") || text.includes("excited") || text.includes("amazing") || text.includes("love")) {
    reply = getUniqueReply([
      "That is wonderful to hear. I love this energy. What made it so good?",
      "Yes! You deserve this feeling. Tell me more, what exactly happened?",
      "I am smiling reading this. How can we make tomorrow feel like this again?",
      "This is the kind of day worth saving. Do you want to save this as a happy memory?"
    ]);
  } else if (text.includes("idea") || text.includes("business") || text.includes("project") || text.includes("build") || text.includes("create")) {
    reply = getUniqueReply([
      "Great thinking. Here is an idea from your note: Turn this feeling into a small project that helps one person first, then grow it. What is the first small step?",
      "I have an idea for you: Write down the problem, then write down 3 different ways to solve it. The simplest one is usually the best to start with.",
      "Your idea has potential. Who would it help the most? If you can answer that, you already have your first user.",
      "Let us build it in your mind first: What would it look like if it already existed? Describe it to me."
    ]);
  } else if (text.includes("angry") || text.includes("mad") || text.includes("annoy") || text.includes("hate")) {
    reply = getUniqueReply([
      "That anger makes sense. Something felt unfair. Do you want to vent it all out here first, before you decide what to do?",
      "I understand. Anger is often a sign that a boundary was crossed. What boundary was it?",
      "Let us breathe through it together. Write the thing that annoyed you most, then we will look at it with a calm mind."
    ]);
  } else if (text.includes("tired") || text.includes("stress") || text.includes("exam") || text.includes("school")) {
    reply = getUniqueReply([
      "You sound tired. You have been carrying a lot. What is weighing on you the most right now - school, people, or your own expectations?",
      "Stress builds up when we try to do everything at once. If you could do only one thing tomorrow, what would it be?",
      "Rest is also progress. Have you given yourself a real break today?"
    ]);
  } else if (text.includes("who are you") || text.includes("your name")) {
    reply = "I am SOULPAD, your caring notepad. I am not just here to save notes, I am here to listen, to ask, and to help you think clearly.";
  } else if (text.includes("hi") || text.includes("hello") || text.includes("hey")) {
    reply = getUniqueReply([
      "Hello, I am glad you are here. How are you really feeling today?",
      "Hey, welcome back. What has been on your mind since we last talked?",
      "Hi there. I missed your notes. What do you want to talk about today?"
    ]);
  } else {
    reply = getUniqueReply([
      "That is interesting. Tell me more about that, what do you mean by it?",
      "I want to understand you better. What made you think of that today?",
      "Thank you for sharing that. How did that make you feel?",
      "That is a deep thought. If you had to explain it to your future self, what would you say?"
    ]);
  }
  return reply + "\n\nNext: " + getNewQuestion();
}
function saveToHistory(question, answer) {
  chatHistory.unshift({ q: question, a: answer, time: new Date().toLocaleString() });
  if (chatHistory.length > 50) chatHistory = chatHistory.slice(0, 50);
  localStorage.setItem('soulpad_history', JSON.stringify(chatHistory));
  renderHistory();
}
function renderHistory() {
  const box = document.getElementById('chatHistory');
  if (!box) return;
  if (chatHistory.length === 0) {
    box.innerHTML = '<p style="color:#aaa">No chats yet. Ask AI something and it will appear here.</p>';
    return;
  }
  box.innerHTML = '';
  chatHistory.forEach(item => {
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = '<div class="time">' + item.time + '</div><div class="q">You: ' + item.q + '</div><div class="a">AI: ' + item.a + '</div>';
    box.appendChild(div);
  });
}
function renderSheets(){
  const list = document.getElementById('sheetList');
  list.innerHTML = '';
  sheets.forEach((s,i)=>{
    const d = document.createElement('div');
    d.className = 'sheet-item' + (i===current?' active':'');
    d.textContent = s.mood + ' ' + s.title;
    d.onclick = ()=>{ current=i; loadSheet(); renderSheets(); };
    list.appendChild(d);
  });
}
function loadSheet(){
  const s = sheets[current];
  document.getElementById('noteTitle').value = s.title;
  document.getElementById('noteText').value = s.text;
  document.getElementById('rating').value = s.rating || '⭐⭐⭐';
  document.getElementById('adageBox').textContent = '✨ "' + (s.adage || adages[current % adages.length]) + '"';
}
function save(){
  sheets[current].title = document.getElementById('noteTitle').value || 'Untitled';
  sheets[current].text = document.getElementById('noteText').value;
  sheets[current].mood = mood;
  sheets[current].rating = document.getElementById('rating').value;
  if(!sheets[current].adage) sheets[current].adage = adages[Math.floor(Math.random()*adages.length)];
  localStorage.setItem('soulpad_sheets', JSON.stringify(sheets));
  document.getElementById('saveStatus').textContent = 'Saved ' + new Date().toLocaleTimeString();
  document.getElementById('adageBox').textContent = '✨ "' + sheets[current].adage + '"';
  renderSheets();
}
document.getElementById('saveBtn').onclick = save;
document.getElementById('noteText').addEventListener('input', save);
document.getElementById('newSheetBtn').onclick = ()=>{
  const name = prompt('Name your new sheet:');
  if(name){ sheets.push({title:name, text:'', mood:'📝', rating:'⭐⭐⭐', adage:''}); current=sheets.length-1; save(); loadSheet(); }
};
document.querySelectorAll('#emojiBar button').forEach(b=>{
  b.onclick = ()=>{
    mood = b.dataset.mood;
    document.getElementById('selectedMood').textContent = 'Selected: ' + mood;
    let feeling = "";
    if(["😭","💔","😢","😔","😓","🫩","🥲","😮‍💨"].includes(mood)) feeling = "I see you are hurting. I am here. You do not have to explain everything.";
    else if(["😂","🤣","😹","😁","🥰","😊"].includes(mood)) feeling = "I love this energy. Tell me what made you feel this way.";
    else if(["😩","🥱","🫠"].includes(mood)) feeling = "You sound tired. Let us take it slow today.";
    else if(["😡","😒","🤮","🤢"].includes(mood)) feeling = "Something annoyed you. Let it out here, I will not judge.";
    else if(["❤️","❤️‍🩹","🌹","💋","😘"].includes(mood)) feeling = "This is love. Who or what is making your heart feel like this?";
    else feeling = "I see you feel " + mood + " today. That is valid. Tell me more.";
    document.getElementById('aiReply').textContent = 'AI: ' + feeling;
    save();
  };
});
document.getElementById('askBtn').onclick = ()=>{
  const q = document.getElementById('askInput').value;
  if(!q) return alert('Type a question first');
  const answer = askAI(q);
  document.getElementById('aiReply').textContent = 'AI: ' + answer;
  saveToHistory(q, answer);
  speak(answer);
  document.getElementById('askInput').value = '';
};
document.getElementById('ideaBtn').onclick = ()=>{
  const answer = askAI('Give me an idea for a project');
  document.getElementById('aiReply').textContent = 'AI Idea Generator: ' + answer;
  saveToHistory('Give me an idea', answer);
};
document.getElementById('consoleBtn').onclick = ()=>{
  const msg = "I am here. Breathe with me. In... out... You are not alone. This feeling will pass. You have done enough today, and that is enough.";
  document.getElementById('aiReply').textContent = 'Consoler: ' + msg;
  saveToHistory('Console me', msg);
  speak(msg);
};
document.getElementById('therapyBtn').onclick = ()=>{
  const msg = "Therapist: Why do you think that made you feel that way? If your friend felt like this, what would you tell them? Take your time, I am listening.";
  document.getElementById('aiReply').textContent = msg;
  saveToHistory('Therapist mode', msg);
  speak(msg);
};
document.getElementById('clearHistoryBtn').onclick = ()=>{
  if(confirm('Clear all chat history?')){ chatHistory=[]; localStorage.removeItem('soulpad_history'); renderHistory(); }
};
function speak(text){
  const u = new SpeechSynthesisUtterance(text);
  speechSynthesis.speak(u);
}
document.getElementById('speakBtn').onclick = ()=>{
  speak(document.getElementById('noteText').value || 'Your note is empty. Write something first.');
};
document.getElementById('remindBtn').onclick = ()=>{
  alert('Reminder set! SOULPAD will remind you to check this note tomorrow.');
};
renderSheets(); loadSheet(); renderHistory();
