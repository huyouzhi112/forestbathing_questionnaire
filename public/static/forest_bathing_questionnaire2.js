let partNum = null;
let seNum = null;
let currentPageIndex = 0;
let shuffledPages = [];
let timeInterval;

function setState(state) {
  window.localStorage.setItem("__FOREST_BATHING_STATE", JSON.stringify(state));
}

function getState() {
  if (!window.localStorage.getItem("__FOREST_BATHING_STATE")) {
    const state = initState();
    setState(state);
  }
  return JSON.parse(window.localStorage.getItem("__FOREST_BATHING_STATE"));
}

function delState() {
  window.localStorage.removeItem("__FOREST_BATHING_STATE");
}

// Initialize data
function initState() {
  const state = {
    participant: null,
    session: null,
    phase:null,
    order: [],
    data: {},
    comments: null,
    startTime: null,
    endTime: null,
  };

  return state;
}

async function postData() {
  const state = getState();
  const response = await fetch(`${global.BACKEND_URL}/api/forest-bathing/questionnaire`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Cache-Control": "no-cache",
    },
    body: JSON.stringify(state)
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Form submission error');
  }
  setState(state);
  console.log('Form submitted successfully:', result);
}

async function putData() {
  const state = getState();
  state.endTime = new Date().toISOString();
  const response = await fetch(`${global.BACKEND_URL}/api/forest-bathing/questionnaire`, {
    method: "PUT",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Cache-Control": "no-cache",
    },
    body: JSON.stringify(state)
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Form submission error');
  }
  setState(state);
  console.log('Form submitted successfully:', result);
}

function saveInitData(phase){
  const state = getState();
  state.phase = phase;
  state.participant = document.getElementById(`s${phase}Part-show`).innerText;
  state.session = `${phase}`
  state.startTime = new Date().toISOString();
  setState(state);
  console.log('initial data updated', getState());
}

function savePageData(formId){
  const form = document.getElementById(formId);
  const state = getState();
  if (formId === 'preForm-SIAS') {
    state.order.push('SIAS');
    if (!state.data.SIAS) {
      state.data.SIAS = [];
    }
    for (let i = 1; i <= 6; i++) {
      state.data.SIAS.push(form.querySelector(`[id^='pre-SIAS-q${i}-']:checked`).value);
    }
  } else if (formId === 'preForm-SPS') {
    state.order.push('SPS');
    if (!state.data.SPS) {
      state.data.SPS = [];
    }
    for (let i = 1; i <= 6; i++) {
      state.data.SPS.push(form.querySelector(`[id^='pre-SPS-q${i}-']:checked`).value);
    }
  } else if (formId === 'preForm-SPIN') {
    state.order.push('SPIN');
    if (!state.data.SPIN) {
      state.data.SPIN = [];
    }
    for (let i = 1; i <= 17; i++) {
      state.data.SPIN.push(form.querySelector(`[id^='pre-SPIN-q${i}-']:checked`).value);
    }
  } else if (formId === 'preForm-SMSAD') {
    state.order.push('SMSAD');
    if (!state.data.SMSAD) {
      state.data.SMSAD = [];
    }
    for (let i = 1; i <= 10; i++) {
      state.data.SMSAD.push(form.querySelector(`[id^='pre-SMSAD-q${i}-']:checked`).value);
    }
  } else if (formId === 'preForm-ROS') {
    state.order.push('ROS');
    if (!state.data.ROS) {
      state.data.ROS = [];
    }
    for (let i = 1; i <= 6; i++) {
      state.data.ROS.push(form.querySelector(`[id^='pre-ROS-q${i}-']:checked`).value);
    }
  } else if (formId === 'preForm-STAI') {
    state.order.push('STAI');
    if (!state.data.STAI) {
      state.data.STAI = [];
    }
    for (let i = 1; i <= 20; i++) {
      state.data.STAI.push(form.querySelector(`[id^='pre-STAI-q${i}-']:checked`).value);
    }
  } else if (formId === 'postForm-VRISE') {
    state.order.push('VRISE');
    if (!state.data.VRISE) {
      state.data.VRISE = [];
    }
    for (let i = 1; i <= 5; i++) {
      state.data.VRISE.push(form.querySelector(`[id^='post-VRISE-q${i}-']:checked`).value);
    }
  } else if (formId === 'postForm-SIAS') {
    state.order.push('SIAS');
    if (!state.data.SIAS) {
      state.data.SIAS = [];
    }
    for (let i = 1; i <= 6; i++) {
      state.data.SIAS.push(form.querySelector(`[id^='post-SIAS-q${i}-']:checked`).value);
    }
  } else if (formId === 'postForm-SPS') {
    state.order.push('SPS');
    if (!state.data.SPS) {
      state.data.SPS = [];
    }
    for (let i = 1; i <= 6; i++) {
      state.data.SPS.push(form.querySelector(`[id^='post-SPS-q${i}-']:checked`).value);
    }
  } else if (formId === 'postForm-SPIN') {
    state.order.push('SPIN');
    if (!state.data.SPIN) {
      state.data.SPIN = [];
    }
    for (let i = 1; i <= 17; i++) {
      state.data.SPIN.push(form.querySelector(`[id^='post-SPIN-q${i}-']:checked`).value);
    }
  } else if (formId === 'postForm-SMSAD') {
    state.order.push('SMSAD');
    if (!state.data.SMSAD) {
      state.data.SMSAD = [];
    }
    for (let i = 1; i <= 10; i++) {
      state.data.SMSAD.push(form.querySelector(`[id^='post-SMSAD-q${i}-']:checked`).value);
    }
  } else if (formId === 'postForm-ROS') {
    state.order.push('ROS');
    if (!state.data.ROS) {
      state.data.ROS = [];
    }
    for (let i = 1; i <= 6; i++) {
      state.data.ROS.push(form.querySelector(`[id^='post-ROS-q${i}-']:checked`).value);
    }
  } else if (formId === 'postForm-STAI') {
    state.order.push('STAI');
    if (!state.data.STAI) {
      state.data.STAI = [];
    }
    for (let i = 1; i <= 20; i++) {
      state.data.STAI.push(form.querySelector(`[id^='post-STAI-q${i}-']:checked`).value);
    }
  } else if (formId === 'postForm-IEQ') {
    state.order.push('IEQ');
    if (!state.data.IEQ) {
      state.data.IEQ = [];
    }
    for (let i = 1; i <= 28; i++) {
      state.data.IEQ.push(form.querySelector(`[id^='post-IEQ-q${i}-']:checked`).value);
    }
  } else if (formId === 'postForm-comments') {
    state.comments = form.querySelector('#comments').value;
  }

  setState(state);
  console.log(`${formId} updated:`, getState());

  putData();
  // Submit data if reach the last page
  /* if (currentPageIndex === shuffledPages.length - 1) {
    postData();
  } */
}

const validateCellForm = (formId) => {
  const form = document.getElementById(formId);
  const questions = form.querySelectorAll(".form-question");
  let isValid = true;

  questions.forEach(question => {
    const inputs = question.querySelectorAll("input[type=radio]");
    const isQuestionValid = Array.from(inputs).some(input => input.checked);

    if (!isQuestionValid) {
      inputs.forEach(input => input.closest('ol').classList.add("error"));
      isValid = false;
    } else {
      inputs.forEach(input => input.closest('ol').classList.remove("error"));
    }
  });

  return isValid;
};

function handleNextPage(phase, formId){
  const form = document.getElementById(formId);
  console.log(formId);
  if (formId.includes('SUDS') || formId.includes('MSQ') || formId.includes('EQ')) {
    if (validateCellForm(formId)) {
      if (formId.includes('CEQ')) {
        if (form.checkValidity()) {
          // savePageData(formId);
          showNextPage();
        } else {
          form.reportValidity();
          form.querySelector('.form-submit-error').classList.add('active');
        }
      } else {
        // savePageData(formId);
        showNextPage();
      }
    } else {
      form.querySelector(".form-submit-error").classList.add("active");
    }
  } else {
    if(form.checkValidity()){
      // savePageData(formId);
      showNextPage();
    } else {
      form.reportValidity();
      form.querySelector('.form-submit-error').classList.add('active');
    }
  }

  
}

async function fetchAllRecords() {
  try {
    const response = await fetch(`${global.BACKEND_URL}/api/forest-bathing/questionnaire`);
    if (response.ok) {
      const result = await response.json();
      return result.records;
    } else {
      throw new Error('Failed to fetch records');
    }
  } catch (error) {
    console.error('Error fetching records:', error);
    return [];
  }
}

async function checkPrimaryKeyExists(participant, session, phase) {
  const records = await fetchAllRecords();
  console.log(records[0].participantNumber)
  const exists = records.some(record => 
    record.participantNumber === participant && record.sessionNumber === session && record.phase === phase
  );

  if (exists) {
    document.querySelector('.form-submit-error').classList.add('active');
    return false;
  } else {
    document.querySelector('.form-submit-error').classList.remove('active');
    return true;
  }
}

async function toConfrim(phase) {
  let partInput = document.getElementById('participant');

  // Chcek if participant number and session number already exsit in this phase
  const validInfo = await checkPrimaryKeyExists(partInput.value, phase, phase);
  console.log(validInfo)
  if(!partInput.checkValidity() || !validInfo){
    console.log('no')
    partInput.reportValidity();
    document.querySelector('.form-submit-error').classList.add('active');
  } else {
    // Display user input
    console.log('go')
    partNum = partInput.value;
    seNum = phase;
    document.getElementById('main-page').classList.remove('active');
    document.getElementById(`s${phase}-page`).classList.add('active');
    document.getElementById(`s${phase}Part-show`).innerText = `${partNum}`;
  
    // Initialize the progress bar
    /* document.querySelector(`#${phase}-page .${phase}-progress-bar`).setAttribute("data-progress", 0); */
  }
  
}

function backMain(phase) {
  document.getElementById(`s${phase}-page`).classList.remove('active');
  document.getElementById('main-page').classList.add('active');
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

async function s1Start() {
  delState();

  document.getElementById('s1-page').classList.remove('active');
  
  // Save initial info
  saveInitData('1');

  // Confirm shuffled pages
  const s1BaseShuffle = [document.getElementById('s1base-PSAS'), 
    document.getElementById('s1base-SPIN'),
    document.getElementById('s1base-ROS')
  ];
  shuffle(s1BaseShuffle);

  const s1PostShuffle = [document.getElementById('s1post-PSAS'),
    document.getElementById('s1post-SPIN')
  ]
  shuffle(s1PostShuffle)

  // Create a flat list of all pages in the shuffled order
  shuffledPages = [...s1BaseShuffle, 
    document.getElementById('s1base-condition'),
    document.getElementById('s1pre-recording'),
    document.getElementById('s1pre-SUDS'),
    document.getElementById('s1pre-PSAS'),
    document.getElementById('s1pre-end'),
    document.getElementById('s1ch1-MSQ'),
    document.getElementById('s1ch1-question'),
    document.getElementById('s1ch1-end'),
    document.getElementById('s1ch2-question'),
    document.getElementById('s1ch2-end'),
    document.getElementById('s1ch3-question'),
    document.getElementById('s1ch3-end'),
    document.getElementById('s1postVR-ROS'),
    document.getElementById('s1postVR-IEQ'),
    document.getElementById('s1postVR-end'),
    document.getElementById('s1post-recording'),
    document.getElementById('s1post-SUDS'),
    ...s1PostShuffle,
    document.getElementById('s1post-SEQ'),
    document.getElementById('s1post-end'),
    document.getElementById('s1-selfefficacy'),
    document.getElementById('s1-overall'),
    document.getElementById('s1-submit')
  ];

  //postData();

  // Display the first page
  showNextPage('s1');
}

async function s2Start() {
  delState();

  document.getElementById('s2-page').classList.remove('active');
  
  // Save initial info
  saveInitData('2');

  // Confirm shuffled pages
  const s2Shuffle = [document.getElementById('s2-SPIN'), 
    document.getElementById('s2-PSAS'),
    document.getElementById('s2-SEQ')
  ];
  shuffle(s2Shuffle);

  // Create a flat list of all pages in the shuffled order
  shuffledPages = [...s2Shuffle, 
    document.getElementById('s2pre-end'),
    document.getElementById('s2-selfefficacy'),
    document.getElementById('s2-submit'),
  ];

  //postData();

  // Display the first page
  showNextPage('s2');
}

function showNextPage() {
  console.log(currentPageIndex);
  console.log(shuffledPages);

  if (currentPageIndex > 0) {
    
    const previousPage = shuffledPages[currentPageIndex - 1];
    previousPage.classList.remove('active');
    // Get the progress bar of the previous page
    /* const previousProgressBar = previousPage.querySelector(`.${phase}-progress-bar`);
    previousProgress = parseInt(previousProgressBar.getAttribute("data-progress")) || 0; */
  }

  if (currentPageIndex < shuffledPages.length) {
    const currentPage = shuffledPages[currentPageIndex];
    currentPage.classList.add('active');
    displayProgressBar(currentPageIndex);
    if (shuffledPages[currentPageIndex].id === 's1base-condition') {
      const SPIN = [1,2,3,16];
      const avg = SPIN.reduce((acc, num) => acc + num, 0) / 14;
      if (avg <= 1.6) {
        document.getElementById('level').innerText = 'L';
      } else {
        document.getElementById('level').innerText = 'H';
      }
    }
    // Update progress bar
    /* const currentProgressBar = currentPage.querySelector(`.${phase}-progress-bar`);
    currentProgressBar.setAttribute("data-progress", previousProgress + 1); */

/*     // Save the current page index
    savePageProgress(currentPageIndex); */

    currentPageIndex++;
  }
}

function showPreviousPage() {
  if (currentPageIndex < 2) {
    if (shuffledPages[0].id.includes('s1')){
      const currentPage = shuffledPages[currentPageIndex - 1];
      currentPage.classList.remove('active');
      document.getElementById('s1-progress-bar').classList.add('hidden');
      document.getElementById('s1-page').classList.add('active');
      currentPageIndex--;
    } else {
      const currentPage = shuffledPages[currentPageIndex - 1];
      currentPage.classList.remove('active');
      document.getElementById('s2-progress-bar').classList.add('hidden');
      document.getElementById('s2-page').classList.add('active');
      currentPageIndex--;
    }
  } else {
    const currentPage = shuffledPages[currentPageIndex - 1];
    currentPage.classList.remove('active');
    const previousPage = shuffledPages[currentPageIndex - 2];
    previousPage.classList.add('active');
    displayProgressBar(currentPageIndex - 2);
    currentPageIndex--;
  }
  closePopUp();
}

function openPopUp(condition) {
  if (condition === 'con-forward') {
    const cond = document.getElementById('condition').value;
    const popup = document.getElementById('forwardPopUp');
    popup.classList.remove("hidden");
    //update condition to backend
  } else {
    const popup = document.getElementById(`${condition}PopUp`);
    popup.classList.remove("hidden");
  }
  
}

function closePopUp(condition) {
  const popup = document.getElementById(`${condition}PopUp`);
  popup.classList.add("hidden");
  const inputs = popup.querySelectorAll("input");
  inputs.forEach(input => {input.value="";});
}

function handlePopUp(condition) {
  let passcode = 0;

  if (condition ==='back') {
    passcode = document.getElementById('passcode1').value;
  } else {
    passcode = document.getElementById('passcode2').value;
  }
  
  if (passcode === '1357') {
    closePopUp(condition);
    if (condition === 'back') {
      showPreviousPage();
    } else {
      showNextPage();
    }
  }
}

function startRec(phase){
  // Start recording

  startCountdown(`s1${phase}-countdownTimer`);
  const btnStart = document.getElementById(`${phase}StartRec`);
  const btnStop = document.getElementById(`${phase}StopRec`);
  btnStart.innerText = "Restart";
  btnStart.classList.add("hidden");
  btnStop.classList.remove("hidden");
}

function stopRec(phase){
  // Stop recording

  clearInterval(timeInterval);
  const btnStop = document.getElementById(`${phase}StopRec`);
  const btnRes = document.getElementById(`${phase}StartRec`); 
  const btnDown = document.getElementById(`${phase}DownRec`);
  const btnNext = document.getElementById(`${phase}NextRec`);
  btnStop.classList.add('hidden');
  btnRes.classList.remove('hidden');
  btnDown.classList.remove('hidden');
  btnNext.classList.remove('hidden');
}

function downloadRec(){
  // Download recording
}

function startCountdown(timer) {
  const display = document.getElementById(timer);
  let timeRemaining = 300;

  function updateTimer() {
    const min = Math.floor(timeRemaining / 60);
    const sec = timeRemaining % 60;

    display.textContent = `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;

    if (timeRemaining <= 0) {
      clearInterval(timeInterval);
    } else {
      timeRemaining--;
    }
  }

  updateTimer();
  timeInterval = setInterval(updateTimer, 1000);
}

function displayProgressBar(pageIndex) {
  let data;
  if (shuffledPages[0].id.includes('s1')){
    if (pageIndex <= 3 && pageIndex >= 0){
      data = 0;
    } else if (pageIndex <= 7 && pageIndex > 3) {
      data = 1;
    } else if (pageIndex <= 10 && pageIndex > 7) {
      data = 2;
    } else if (pageIndex <= 12 && pageIndex > 10) {
      data = 3;
    } else if (pageIndex <= 14 && pageIndex > 12) {
      data = 4;
    } else if (pageIndex <= 17 && pageIndex > 14) {
      data = 5;
    } else if (pageIndex <= 25 && pageIndex > 17) {
      data = 6;
    } else if (pageIndex === 26) {
      data = 7;
    }
    document.getElementById('s1-progress-bar').classList.remove('hidden');
    document.getElementById('s1-progress-bar').setAttribute("data-progress", data);
  } else {
    document.getElementById('s2-progress-bar').classList.remove('hidden');
    document.getElementById('s2-progress-bar').setAttribute("data-progress", pageIndex);
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const formTableCells = document.querySelectorAll(".form-table tr td:not(:first-child)");
  const formQuestions = document.querySelectorAll(".form-questions .form-question ol li");

  formTableCells.forEach(cell => {
    cell.addEventListener("click", handleCellClick);
    cell.addEventListener("touchstart", handleCellClick);
  });

  formQuestions.forEach(question => {
    question.addEventListener("click", handleQuestionClick);
    question.addEventListener("touchstart", handleQuestionClick);
  });

  function handleCellClick(event) {
    const cell = event.currentTarget;
    const row = cell.closest("tr");
    const form = cell.closest("form");

    row.classList.remove("error");
    row.querySelectorAll("input[type=radio].error").forEach(input => {
      input.classList.remove("error");
    });
    cell.querySelector("input[type=radio]").checked = true;
    if (!form.querySelector("input[type=radio].error")) {
      form.querySelector(".form-submit-error").classList.remove("active");
    }
  }

  function handleQuestionClick(event) {
    const question = event.currentTarget;
    const listItem = question.closest("li");
    const list = question.closest("ol");
    const form = question.closest("form");

    list.querySelectorAll("li").forEach(li => {
      li.classList.remove("active");
    });
    list.classList.remove("error");
    list.querySelectorAll("input[type=radio].error").forEach(input => {
      input.classList.remove("error");
    });
    listItem.classList.add("active");
    question.querySelector("input[type=radio]").checked = true;
    if (!form.querySelector("input[type=radio].error")) {
      form.querySelector(".form-submit-error").classList.remove("active");
    }
  }
});