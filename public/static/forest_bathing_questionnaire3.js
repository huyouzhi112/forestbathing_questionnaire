// Test mode flag - set to true to disable backend API calls
// Set to false when you want to send real data to the backend
const TEST_MODE = false;

// Local test mode flag - set to true to use localhost:3001 instead of global.BACKEND_URL
// Set to false when you want to use the production backend URL
const LOCAL_TEST_MODE = false;

let timeInterval;
let mediaRecorder;
let audioChunks = [];
let recordingTime = 300;
let fileName = '';
let audioBlob = null;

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

// Initialize local state
function initState() {
  const state = {
    exists: false,
    order: [],
    progress: 0,
    dataForm: {
      baseline: {
        participant_number: null,
        session_number: '1',
        phase: 'Baseline',
        condition: null,
        anxiety_group: null,
        SPIN: [],
        PSAS: [],
        ROS: [],
        SUDS: null,
        MSQ: [],
        // MSQSum: null,
        CEQ: [],
        IEQ: [],
        SEQ: [],
        SPIN_order: null,
        PSAS_order: null,
        ROS_order: null
        // SEQ_order: null
      },
      pre: {
        participant_number: null,
        session_number: '1',
        phase: 'Pre',
        sequence: 0,
        condition: null,
        anxiety_group: null,
        SPIN: [],
        PSAS: [],
        ROS: [],
        SUDS: null,
        MSQ: [],
        // MSQSum: null,
        CEQ: [],
        IEQ: [],
        SEQ: [],
        SPIN_order: null,
        PSAS_order: null,
        ROS_order: null
        // SEQ_order: null
      },
      ch1: {
        participant_number: null,
        session_number: '1',
        phase: 'Ch1',
        condition: null,
        anxiety_group: null,
        SPIN: [],
        PSAS: [],
        ROS: [],
        SUDS: null,
        MSQ: [],
        // MSQSum: null,
        CEQ: [],
        IEQ: [],
        SEQ: [],
        SPIN_order: null,
        PSAS_order: null,
        ROS_order: null
        // SEQ_order: null
      },
      ch2: {
        participant_number: null,
        session_number: '1',
        phase: 'Ch2',
        condition: null,
        anxiety_group: null,
        SPIN: [],
        PSAS: [],
        ROS: [],
        SUDS: null,
        MSQ: [],
        // MSQSum: null,
        CEQ: [],
        IEQ: [],
        SEQ: [],
        SPIN_order: null,
        PSAS_order: null,
        ROS_order: null
        // SEQ_order: null
      },
      ch3: {
        participant_number: null,
        session_number: '2',
        phase: 'Ch3',
        condition: null,
        anxiety_group: null,
        SPIN: [],
        PSAS: [],
        ROS: [],
        SUDS: null,
        MSQ: [],
        // MSQSum: null,
        CEQ: [],
        IEQ: [],
        SEQ: [],
        SPIN_order: null,
        PSAS_order: null,
        ROS_order: null
        // SEQ_order: null
      },
      post: {
        participant_number: null,
        session_number: '1',
        phase: 'Post',
        sequence: 0,
        condition: null,
        anxiety_group: null,
        SPIN: [],
        PSAS: [],
        ROS: [],
        SUDS: null,
        MSQ: [],
        // MSQSum: null,
        CEQ: [],
        IEQ: [],
        SEQ: [],
        SPIN_order: null,
        PSAS_order: null,
        ROS_order: null
        // SEQ_order: null
      },
      s2baseline: {
        participant_number: null,
        session_number: '2',
        phase: 'S2Baseline',
        condition: null,
        anxiety_group: null,
        SPIN: [],
        PSAS: [],
        ROS: [],
        SUDS: null,
        MSQ: [],
        // MSQSum: null,
        CEQ: [],
        IEQ: [],
        SEQ: [],
        SPIN_order: null,
        PSAS_order: null,
        ROS_order: null
        // SEQ_order: null
      },
      s2post: {
        participant_number: null,
        session_number: '2',
        phase: 'S2Post',
        sequence: 0,
        condition: null,
        anxiety_group: null,
        SPIN: [],
        PSAS: [],
        ROS: [],
        SUDS: null,
        MSQ: [],
        // MSQSum: null,
        CEQ: [],
        IEQ: [],
        SEQ: [],
        SPIN_order: null,
        PSAS_order: null,
        ROS_order: null
        // SEQ_order: null
      }
    },
    dataComment: {
      ch1: {
        participant_number: null,
        session_number: '1',
        phase: 'Ch1',
        condition: null,
        anxiety_group: null,
        checkpoint: null
        // self_efficacy: null,
        // overall: null
      },
      ch2: {
        participant_number: null,
        session_number: '1',
        phase: 'Ch2',
        condition: null,
        anxiety_group: null,
        checkpoint: null
        // self_efficacy: null,
        // overall: null
      },
      ch3: {
        participant_number: null,
        session_number: '2',
        phase: 'Ch3',
        condition: null,
        anxiety_group: null,
        checkpoint: null
        // self_efficacy: null,
        // overall: null
      },
      post: {
        participant_number: null,
        session_number: '1',
        phase: 'Post',
        condition: null,
        anxiety_group: null,
        checkpoint: null
        // self_efficacy: null,
        // overall: null
      },
      s2post: {
        participant_number: null,
        session_number: '2',
        phase: 'S2Post',
        condition: null,
        anxiety_group: null,
        checkpoint: null
        // self_efficacy: null,
        // overall: null
      }
    }
  };

  return state;
}

// Post data
async function postData(data, type) {
  if (TEST_MODE) {
    console.log('TEST MODE: POST data would be sent:', { data, type });
    return Promise.resolve({ success: true, message: 'Test mode - data not sent' });
  }

  // Updated API endpoint for Japan deployment
  const baseUrl = LOCAL_TEST_MODE ? 'http://localhost:3001' : global.BACKEND_URL;
  const response = await fetch(`${baseUrl}/api/forest-bathing/newquestionnaire/${type}/japan`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Cache-Control": "no-cache",
    },
    body: JSON.stringify(data)
  });

  // Original API endpoint (commented out for Japan deployment)
  // const response = await fetch(`${global.BACKEND_URL}/api/forest-bathing/newquestionnaire/${type}`, {
  //   method: "POST",
  //   headers: {
  //     Accept: "application/json",
  //     "Content-Type": "application/json",
  //     "Cache-Control": "no-cache",
  //   },
  //   body: JSON.stringify(data)
  // });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Form submission error');
  }
  console.log('Form submitted successfully:', result);
}

// Put data
async function putData(data, type) {
  if (TEST_MODE) {
    console.log('TEST MODE: PUT data would be sent:', { data, type });
    return Promise.resolve({ success: true, message: 'Test mode - data not sent' });
  }

  // Updated API endpoint for Japan deployment
  const baseUrl = LOCAL_TEST_MODE ? 'http://localhost:3001' : global.BACKEND_URL;
  const response = await fetch(`${baseUrl}/api/forest-bathing/newquestionnaire/${type}/japan`, {
    method: "PUT",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Cache-Control": "no-cache",
    },
    body: JSON.stringify(data)
  });

  // Original API endpoint (commented out for Japan deployment)
  // const response = await fetch(`${global.BACKEND_URL}/api/forest-bathing/newquestionnaire/${type}`, {
  //   method: "PUT",
  //   headers: {
  //     Accept: "application/json",
  //     "Content-Type": "application/json",
  //     "Cache-Control": "no-cache",
  //   },
  //   body: JSON.stringify(data)
  // });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Form submission error');
  }
  console.log('Form submitted successfully:', result);
}

// Save data of one page and put to database
function savePageData(formId) {
  const form = document.getElementById(formId);
  const state = getState();

  if (formId === 's1baseForm-SPIN') {
    state.dataForm.baseline.SPIN = [];
    for (let i = 1; i <= 17; i++) {
      state.dataForm.baseline.SPIN.push(form.querySelector(`[id^='s1base-SPIN-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.baseline, 'questionnaire');
  } else if (formId === 's1baseForm-PSAS') {
    state.dataForm.baseline.PSAS = [];
    for (let i = 1; i <= 17; i++) {
      state.dataForm.baseline.PSAS.push(form.querySelector(`[id^='s1base-PSAS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.baseline, 'questionnaire');
  } else if (formId === 's1baseForm-ROS') {
    state.dataForm.baseline.ROS = [];
    for (let i = 1; i <= 6; i++) {
      state.dataForm.baseline.ROS.push(form.querySelector(`[id^='s1base-ROS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.baseline, 'questionnaire');
  } else if (formId === 's1baseForm-condition') {
    const cond = document.getElementById('condition').value;
    for (const key in state.dataForm) {
      state.dataForm[key].condition = cond;
    }
    for (const key in state.dataComment) {
      state.dataComment[key].condition = cond;
    }
    for (const key in state.dataForm) {
      if (document.getElementById('level').innerText === 'L') {
        state.dataForm[key].anxiety_group = 'Low';
      } else if (document.getElementById('level').innerText === 'H') {
        state.dataForm[key].anxiety_group = 'High';
      } else {
        state.dataForm[key].anxiety_group = 'No';
      }
    }
    for (const key in state.dataComment) {
      if (document.getElementById('level').innerText === 'L') {
        state.dataComment[key].anxiety_group = 'Low';
      } else if (document.getElementById('level').innerText === 'H') {
        state.dataComment[key].anxiety_group = 'High';
      } else {
        state.dataForm[key].anxiety_group = 'No';
      }
    }
    putData(state.dataForm.baseline, 'questionnaire');
    setState(state);
  } else if (formId === 's1preForm-SUDS') {
    for (let i = 1; i <= 1; i++) {
      state.dataForm.pre.SUDS = (form.querySelector(`[id^='s1pre-SUDS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.pre, 'questionnaire');
  } else if (formId === 's1preForm-PSAS') {
    state.dataForm.pre.PSAS = [];
    for (let i = 1; i <= 17; i++) {
      state.dataForm.pre.PSAS.push(form.querySelector(`[id^='s1pre-PSAS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.pre, 'questionnaire');
  } else if (formId === 's1preForm-SPIN') {
    state.dataForm.pre.SPIN = [];
    for (let i = 1; i <= 17; i++) {
      state.dataForm.pre.SPIN.push(form.querySelector(`[id^='s1pre-SPIN-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.pre, 'questionnaire');
  } else if (formId === 's1ch1Form-MSQ') {
    state.dataForm.ch1.MSQ = [];
    for (let i = 1; i <= 5; i++) {
      state.dataForm.ch1.MSQ.push(form.querySelector(`[id^='s1ch1-MSQ-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.ch1, 'questionnaire');
  } else if (formId === 's1ch1Form-SUDS') {
    for (let i = 1; i <= 1; i++) {
      state.dataForm.ch1.SUDS = (form.querySelector(`[id^='s1ch1-SUDS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.ch1, 'questionnaire');
  } else if (formId === 's1ch1Form-ROS') {
    state.dataForm.ch1.ROS = [];
    for (let i = 1; i <= 6; i++) {
      state.dataForm.ch1.ROS.push(form.querySelector(`[id^='s1ch1-ROS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.ch1, 'questionnaire');
  } else if (formId === 's1ch1Form-CEQ') {
    state.dataForm.ch1.CEQ = [];
    for (let i = 1; i <= 10; i++) {
      state.dataForm.ch1.CEQ.push(form.querySelector(`[id^='s1ch1-CEQ-q${i}-']:checked`).value);
    }
    state.dataComment.ch1.checkpoint = (form.querySelector('#s1ch1-Checkpoint').value);
    setState(state);
    putData(state.dataForm.ch1, 'questionnaire');
    putData(state.dataComment.ch1, 'comment');
  } else if (formId === 's1ch2Form-SUDS') {
    for (let i = 1; i <= 1; i++) {
      state.dataForm.ch2.SUDS = (form.querySelector(`[id^='s1ch2-SUDS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.ch2, 'questionnaire');
  } else if (formId === 's1ch2Form-ROS') {
    state.dataForm.ch2.ROS = [];
    for (let i = 1; i <= 6; i++) {
      state.dataForm.ch2.ROS.push(form.querySelector(`[id^='s1ch2-ROS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.ch2, 'questionnaire');
  } else if (formId === 's1ch2Form-CEQ') {
    state.dataForm.ch2.CEQ = [];
    for (let i = 1; i <= 10; i++) {
      state.dataForm.ch2.CEQ.push(form.querySelector(`[id^='s1ch2-CEQ-q${i}-']:checked`).value);
    }
    state.dataComment.ch2.checkpoint = (form.querySelector('#s1ch2-Checkpoint').value);
    setState(state);
    putData(state.dataForm.ch2, 'questionnaire');
    putData(state.dataComment.ch2, 'comment');
  } else if (formId === 's2ch3Form-SUDS') {
    for (let i = 1; i <= 1; i++) {
      state.dataForm.ch3.SUDS = (form.querySelector(`[id^='s2ch3-SUDS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.ch3, 'questionnaire');
  } else if (formId === 's2ch3Form-ROS') {
    state.dataForm.ch3.ROS = [];
    for (let i = 1; i <= 6; i++) {
      state.dataForm.ch3.ROS.push(form.querySelector(`[id^='s2ch3-ROS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.ch3, 'questionnaire');
  } else if (formId === 's2ch3Form-CEQ') {
    state.dataForm.ch3.CEQ = [];
    for (let i = 1; i <= 10; i++) {
      state.dataForm.ch3.CEQ.push(form.querySelector(`[id^='s2ch3-CEQ-q${i}-']:checked`).value);
    }
    state.dataComment.ch3.checkpoint = (form.querySelector('#s2ch3-Checkpoint').value);
    setState(state);
    putData(state.dataForm.ch3, 'questionnaire');
    putData(state.dataComment.ch3, 'comment');
  } else if (formId === 's2ch3Form-IEQ') {
    state.dataForm.ch3.IEQ = [];
    for (let i = 1; i <= 21; i++) {
      state.dataForm.ch3.IEQ.push(form.querySelector(`[id^='s2ch3-IEQ-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.ch3, 'questionnaire');
  } else if (formId === 's1postVRForm-IEQ') {
    state.dataForm.post.IEQ = [];
    for (let i = 1; i <= 21; i++) {
      state.dataForm.post.IEQ.push(form.querySelector(`[id^='s1postVR-IEQ-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.post, 'questionnaire');
  } else if (formId === 's1postForm-PSAS') {
    state.dataForm.post.PSAS = [];
    for (let i = 1; i <= 17; i++) {
      state.dataForm.post.PSAS.push(form.querySelector(`[id^='s1post-PSAS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.post, 'questionnaire');
  } else if (formId === 's1postForm-SPIN') {
    state.dataForm.post.SPIN = [];
    for (let i = 1; i <= 17; i++) {
      state.dataForm.post.SPIN.push(form.querySelector(`[id^='s1post-SPIN-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.post, 'questionnaire');
  } else if (formId === 's1postForm-SEQ') {
    state.dataForm.post.SEQ = [];
    for (let i = 1; i <= 6; i++) {
      state.dataForm.post.SEQ.push(form.querySelector(`[id^='s1post-SEQ-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.post, 'questionnaire');
  // } else if (formId === 's1commentForm-selfefficacy') {
  //   state.dataComment.post.self_efficacy = (form.querySelector('#s1comment-selfefficacy').value);
  //   setState(state);
  //   putData(state.dataComment.post, 'comment');
  // } else if (formId === 's1commentForm-overall') {
  //   state.dataComment.post.overall = (form.querySelector('#s1comment-overall').value);
  //   setState(state);
  //   putData(state.dataComment.post, 'comment');
  } else if (formId === 's2Form-SPIN') {
    state.dataForm.s2baseline.SPIN = [];
    for (let i = 1; i <= 17; i++) {
      state.dataForm.s2baseline.SPIN.push(form.querySelector(`[id^='s2-SPIN-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.s2baseline, 'questionnaire');
  } else if (formId === 's2Form-PSAS') {
    state.dataForm.s2baseline.PSAS = [];
    for (let i = 1; i <= 17; i++) {
      state.dataForm.s2baseline.PSAS.push(form.querySelector(`[id^='s2-PSAS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.s2baseline, 'questionnaire');
  } else if (formId === 's2baselineForm-ROS') {
    state.dataForm.s2baseline.ROS = [];
    for (let i = 1; i <= 6; i++) {
      state.dataForm.s2baseline.ROS.push(form.querySelector(`[id^='s2baseline-ROS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.s2baseline, 'questionnaire');
  } else if (formId === 's2postForm-SUDS') {
    for (let i = 1; i <= 1; i++) {
      state.dataForm.s2post.SUDS = (form.querySelector(`[id^='s2post-SUDS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.s2post, 'questionnaire');
  } else if (formId === 's2postForm-SPIN') {
    state.dataForm.s2post.SPIN = [];
    for (let i = 1; i <= 17; i++) {
      state.dataForm.s2post.SPIN.push(form.querySelector(`[id^='s2post-SPIN-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.s2post, 'questionnaire');
  } else if (formId === 's2postForm-PSAS') {
    state.dataForm.s2post.PSAS = [];
    for (let i = 1; i <= 17; i++) {
      state.dataForm.s2post.PSAS.push(form.querySelector(`[id^='s2post-PSAS-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.s2post, 'questionnaire');
  } else if (formId === 's2Form-SEQ') {
    state.dataForm.s2post.SEQ = [];
    for (let i = 1; i <= 8; i++) {
      state.dataForm.s2post.SEQ.push(form.querySelector(`[id^='s2-SEQ-q${i}-']:checked`).value);
    }
    setState(state);
    putData(state.dataForm.s2post, 'questionnaire');
  // } else if (formId === 's2Form-selfefficacy') {
  //   state.dataComment.s2post.self_efficacy = (form.querySelector('#s2-selfefficacy').value);
  //   setState(state);
  //   putData(state.dataComment.s2post, 'comment');
  // } else if (formId === 's2commentForm-overall') {
  //   state.dataComment.s2post.overall = (form.querySelector('#s2comment-overall').value);
  //   setState(state);
  //   putData(state.dataComment.s2post, 'comment');
  }  else {
    console.log('Invalid form id.')
  }
  console.log(`${formId} updated:`);
}

// Checking validity of cell form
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

async function handleNextPage(session, formId) {
  const form = document.getElementById(formId);

  if (formId.includes('SUDS') || formId.includes('MSQ') || formId.includes('EQ')) {
    if (validateCellForm(formId)) {
      if (formId.includes('CEQ')) {
        if (form.checkValidity()) {
          await savePageData(formId);
          showNextPage();
        } else {
          form.reportValidity();
          form.querySelector('.form-submit-error').classList.add('active');
        }
      } else {
        await savePageData(formId);
        showNextPage();
      }
    } else {
      form.querySelector(".form-submit-error").classList.add("active");
    }
  } else {
    if (form.checkValidity()) {
      await savePageData(formId);
      showNextPage();
    } else {
      form.reportValidity();
      form.querySelector('.form-submit-error').classList.add('active');
    }
  }


}

async function fetchOneRecord(type, participant, session, phase) {
  if (TEST_MODE) {
    console.log('TEST MODE: fetchOneRecord would be called:', { type, participant, session, phase });
    return null; // Return null to simulate no existing data
  }

  try {
    // Updated API endpoint for Japan deployment
    const baseUrl = LOCAL_TEST_MODE ? 'http://localhost:3001' : global.BACKEND_URL;
    const response = await fetch(`${baseUrl}/api/forest-bathing/newquestionnaire/${type}/japan/${participant}/${session}/${phase}`);
    
    // Original API endpoint (commented out for Japan deployment)
    // const response = await fetch(`${global.BACKEND_URL}/api/forest-bathing/newquestionnaire/${type}/${participant}/${session}/${phase}`);
    
    if (response.ok) {
      const result = await response.json();
      return result.data;
    } else {
      throw new Error('Failed to fetch records');
    }
  } catch (error) {
    console.error('Error fetching Info:', error);
    return null;
  }
}

async function fetchLastRecord(participant, type, session) {
  if (TEST_MODE) {
    console.log('TEST MODE: fetchLastRecord would be called:', { participant, type, session });
    return null; // Return null to simulate no existing data
  }

  try {
    // Updated API endpoint for Japan deployment
    const baseUrl = LOCAL_TEST_MODE ? 'http://localhost:3001' : global.BACKEND_URL;
    const response = await fetch(`${baseUrl}/api/forest-bathing/newquestionnaire/${type}/japan/${participant}/${session}`);
    
    // Original API endpoint (commented out for Japan deployment)
    // const response = await fetch(`${global.BACKEND_URL}/api/forest-bathing/newquestionnaire/${type}/${participant}/${session}`);
    
    if (response.ok) {
      const result = await response.json();
      return result.data
    } else {
      throw new Error('Failed to fetch records');
    }
  } catch (error) {
    console.error('Error fetching Info:', error);
    return null;
  }
} 

// Check if the participant compeleted the questionnaire
async function checkComplete(participant, session) {
  let exists;

  if (session === '1') {
    const record = await fetchOneRecord('questionnaire', participant, session, 'Post');
    exists = record && record.participant_number === participant && record.session_number === session && record.SEQ && record.SEQ.length > 0;
  } else {
    const record = await fetchOneRecord('questionnaire', participant, session, 'S2Post');
    exists = record && record.participant_number === participant && record.session_number === session && record.SEQ && record.SEQ.length > 0;
  }

  if (exists) {
    document.querySelector('.form-submit-error').classList.add('active');
    return true;
  } else {
    document.querySelector('.form-submit-error').classList.remove('active');
    return false;
  }
}

// Helper function to check if a record has all empty data (just POSTed state)
function isAllEmpty(record) {
  // Check if all array data fields are empty
  const hasNoArrayData = (
    (!record.SPIN || record.SPIN.length === 0) &&
    (!record.PSAS || record.PSAS.length === 0) &&
    (!record.ROS || record.ROS.length === 0) &&
    (!record.MSQ || record.MSQ.length === 0) &&
    (!record.CEQ || record.CEQ.length === 0) &&
    (!record.IEQ || record.IEQ.length === 0) &&
    (!record.SEQ || record.SEQ.length === 0)
  );
  
  // Check if scalar data is null/undefined
  const hasNoScalarData = (record.SUDS === null || record.SUDS === undefined);
  
  return hasNoArrayData && hasNoScalarData;
}

// Check a participant's progress of questionnaire and navigate to corresbonding page
async function navigateTo(session) {
  // Get participant number
  let partInput = document.getElementById('participant');

  // Condition 1: the participant has completed a qeustionnaire of this session
  // Condition 2: the participant has not started a questionnaire of this session yet 
  // Condition 3: the participant has started a questionnaire of this session but not completed

  // Chcek if participant complete a qustionnaire
  const completed = await checkComplete(partInput.value, session);
  if (!partInput.checkValidity() || completed) {
    // Condition 1
    partInput.reportValidity();
    document.querySelector('.form-submit-error').classList.add('active');
  } else {
    let lastQuestionnaire = await fetchLastRecord(partInput.value, 'questionnaire', session);
    let lastComment = await fetchLastRecord(partInput.value, 'comment', session);
    
    if (!lastQuestionnaire || !lastComment) {
      // Condition 2
      // Navigate to session confirm page
      document.getElementById('main-page').classList.remove('active');
      document.getElementById(`s${session}-page`).classList.add('active');
      // Display user input
      document.getElementById(`s${session}Part-show`).innerText = `${partInput.value}`;
    } else {
      // Condition 3
      
      // Check if returned record is all empty (from initial POST with same timestamps)
      // This can happen if user closes browser between confirm and first form submission
      if (isAllEmpty(lastQuestionnaire)) {
        console.log('Detected empty record from initial POST, forcing to baseline phase');
        // Force to baseline phase to avoid incorrect progress restoration
        if (session === '1') {
          lastQuestionnaire = await fetchOneRecord('questionnaire', partInput.value, '1', 'Baseline');
          lastComment = await fetchOneRecord('comment', partInput.value, '1', 'Ch1');
        } else if (session === '2') {
          lastQuestionnaire = await fetchOneRecord('questionnaire', partInput.value, '2', 'S2Baseline');
          lastComment = await fetchOneRecord('comment', partInput.value, '2', 'Ch3');
        }
      }

      // Save participant number before clearing (since clearing will wipe the input element)
      const participantNumber = partInput.value;

      // Clear all form elements to prevent DOM pollution from previous participant
      // This is critical because savePageData reads from DOM, not from state
      document.querySelectorAll('input[type="radio"]').forEach(input => input.checked = false);
      document.querySelectorAll('input[type="checkbox"]').forEach(input => input.checked = false);
      document.querySelectorAll('input[type="text"], input[type="number"], textarea').forEach(input => input.value = '');

      // Initialize fresh state to avoid localStorage pollution from previous participant
      const state = initState();
      state.exists = true;
      // Innit participant number
      for (const key in state.dataForm) {
        state.dataForm[key].participant_number = participantNumber;
      }
      for (const key in state.dataComment) {
        state.dataComment[key].participant_number = participantNumber;
      }
      // Innit pagelist
      if (session === '1') {
        const s1BaseData = await fetchOneRecord('questionnaire', participantNumber, '1', 'Baseline');
        const s1PostData = await fetchOneRecord('questionnaire', participantNumber, '1', 'Post');
        const s1BaseOrder = {
          's1base-PSAS': s1BaseData.PSAS_order, 
          's1base-SPIN': s1BaseData.SPIN_order, 
          's1base-ROS': s1BaseData.ROS_order
        }
        const s1PostOrder = {
          's1post-PSAS': s1PostData.PSAS_order,
          's1post-SPIN': s1PostData.SPIN_order
        }
        const s1BaseShuffle = Object.entries(s1BaseOrder)
          .sort((a, b) => a[1] - b[1])
          .map(entry => entry[0]);   
        const s1PostShuffle = Object.entries(s1PostOrder)
          .sort((a, b) => a[1] - b[1])
          .map(entry => entry[0]);   
        state.order = [...s1BaseShuffle, 's1base-condition', 
          's1pre-recording', 's1pre-SUDS', 's1pre-PSAS', 's1pre-SPIN', 's1pre-end', 
          's1ch1-MSQ', 's1ch1-SUDS', 's1ch1-ROS', 's1ch1-question', 's1ch1-end', 
          's1ch2-SUDS', 's1ch2-ROS', 's1ch2-question', 's1ch2-end', 
          's1postVR-IEQ', ...s1PostShuffle, 's1post-SEQ',
          // 's1-selfefficacy', 's1-overall', 
          's1-submit'];
        // Innit order
        state.dataForm.baseline.PSAS_order = s1BaseData.PSAS_order;
        state.dataForm.baseline.SPIN_order = s1BaseData.SPIN_order;
        state.dataForm.baseline.ROS_order = s1BaseData.ROS_order;
        state.dataForm.post.PSAS_order = s1PostData.PSAS_order;
        state.dataForm.post.SPIN_order = s1PostData.SPIN_order;
      } else {
        // Session 2 recovery logic - need to check multiple phases
        const s2BaselineData = await fetchOneRecord('questionnaire', participantNumber, '2', 'S2Baseline');
        const s2PostData = await fetchOneRecord('questionnaire', participantNumber, '2', 'S2Post');
        
        if (s2BaselineData) {
                  const s2BaselineOrder = {
          's2-SPIN': s2BaselineData.SPIN_order, 
          's2-PSAS': s2BaselineData.PSAS_order,
          's2baseline-ROS': s2BaselineData.ROS_order
        }
        const s2BaselineShuffle = Object.entries(s2BaselineOrder)
          .sort((a, b) => a[1] - b[1])
          .map(entry => entry[0]);
        
        const s2PostOrder = s2PostData ? {
          's2post-PSAS': s2PostData.PSAS_order,
          's2post-SPIN': s2PostData.SPIN_order
        } : {};
        const s2PostShuffle = Object.entries(s2PostOrder)
          .sort((a, b) => a[1] - b[1])
          .map(entry => entry[0]);
        
        state.order = [
          ...s2BaselineShuffle, 's2baseline-end',
          's2ch3-SUDS', 's2ch3-ROS', 's2ch3-question', 's2ch3-IEQ', 's2ch3-end',
          's1post-recording', 's2post-SUDS', ...s2PostShuffle, 's2-SEQ',
          // 's2-selfefficacy', 's2-overall', 
          's2-submit'
        ];
        
        // Initialize order data
        state.dataForm.s2baseline.SPIN_order = s2BaselineData.SPIN_order;
        state.dataForm.s2baseline.PSAS_order = s2BaselineData.PSAS_order;
        state.dataForm.s2baseline.ROS_order = s2BaselineData.ROS_order;
          if (s2PostData) {
            state.dataForm.s2post.PSAS_order = s2PostData.PSAS_order;
            state.dataForm.s2post.SPIN_order = s2PostData.SPIN_order;
          }
        }
      }
      // Innit condition and anxiety_group
      if (lastQuestionnaire.condition) {
        for (const key in state.dataForm) {
          state.dataForm[key].condition = lastQuestionnaire.condition;
          state.dataForm[key].anxiety_group = lastQuestionnaire.anxiety_group;
        }
        for (const key in state.dataComment) {
          state.dataComment[key].condition = lastQuestionnaire.condition;
          state.dataComment[key].anxiety_group = lastQuestionnaire.anxiety_group;
        }
      }
      
      // Load comments for all phases that have them (only checkpoints: ch1, ch2, ch3)
      // We need to fetch each comment separately because lastComment might not match lastQuestionnaire's phase
      if (session === '1') {
        const ch1Comment = await fetchOneRecord('comment', participantNumber, '1', 'Ch1');
        if (ch1Comment) {
          state.dataComment.ch1 = ch1Comment;
        }
        const ch2Comment = await fetchOneRecord('comment', participantNumber, '1', 'Ch2');
        if (ch2Comment) {
          state.dataComment.ch2 = ch2Comment;
        }
      } else if (session === '2') {
        const ch3Comment = await fetchOneRecord('comment', participantNumber, '2', 'Ch3');
        if (ch3Comment) {
          state.dataComment.ch3 = ch3Comment;
        }
      }
      
      // Setting current page
      let page = '';
      if (lastQuestionnaire.phase === 'Baseline') {
        state.dataForm.baseline = lastQuestionnaire;
        if (lastQuestionnaire.condtion) {
          page = 's1pre-recording';
        } else {
          const s1BaseOrder = {
            's1base-PSAS': lastQuestionnaire.PSAS_order, 
            's1base-SPIN': lastQuestionnaire.SPIN_order, 
            's1base-ROS': lastQuestionnaire.ROS_order
          }
          const s1BaseShuffle = Object.entries(s1BaseOrder)
            .sort((a, b) => a[1] - b[1])
            .map(entry => entry[0]);
          console.log('shuffled page:', s1BaseShuffle)
          for (const item of s1BaseShuffle) {
            const parts = item.split('-');
            const key = parts[parts.length - 1];
            console.log(key)
            if (Array.isArray(lastQuestionnaire[key]) && lastQuestionnaire[key].length === 0){
              page = item;
              break;
            }
          }
          console.log('now at:', page)

          if (lastQuestionnaire.SPIN.length !== 0) {
            state.dataForm.baseline.SPIN = lastQuestionnaire.SPIN;
          }
          
          if (!page) {
            page = 's1base-condition';
            const SPIN = lastQuestionnaire.SPIN;
            const sum = SPIN.reduce((acc, num) => acc + Number(num), 0);
            if (sum < 19) {
              document.getElementById('level').innerText = 'N';
            } else if (sum >= 19 && sum <= 30) {
              document.getElementById('level').innerText = 'L';
            } else {
              document.getElementById('level').innerText = 'H';
            }
          }
        }
      } else if (lastQuestionnaire.phase === 'Pre') {
        state.dataForm.pre = lastQuestionnaire;
        if (lastQuestionnaire.PSAS.length !== 0) {
          if (lastQuestionnaire.SPIN.length !== 0) {
            page = 's1pre-end';
          } else {
            page = 's1pre-SPIN';
          }
        } else {
          if (lastQuestionnaire.SUDS.length !== 0) {
            page = 's1pre-PSAS';
          } else {
            page = 's1pre-SUDS';
          }
        }
      } else if (lastQuestionnaire.phase === 'Ch1') {
        state.dataForm.ch1 = lastQuestionnaire;
        // Comment already loaded above
        if (lastQuestionnaire.CEQ.length !== 0) {
          page = 's1ch1-end';
        } else if (lastQuestionnaire.ROS.length !== 0) {
          page = 's1ch1-question';
        } else if (lastQuestionnaire.SUDS) {
          page = 's1ch1-ROS';
        } else if (lastQuestionnaire.MSQ.length !== 0) {
          page = 's1ch1-SUDS';
        } else {
          page = 's1ch1-MSQ';
        }
      } else if (lastQuestionnaire.phase === 'Ch2') {
        state.dataForm.ch2 = lastQuestionnaire;
        // Comment already loaded above
        if (lastQuestionnaire.CEQ.length !== 0) {
          page = 's1ch2-end';
        } else if (lastQuestionnaire.ROS.length !== 0) {
          page = 's1ch2-question';
        } else if (lastQuestionnaire.SUDS) {
          page = 's1ch2-ROS';
        } else {
          page = 's1ch2-SUDS';
        }
      } else if (lastQuestionnaire.phase === 'Post') {
        state.dataForm.post = lastQuestionnaire;
        // Comment already loaded above
        if (lastQuestionnaire.SEQ.length !== 0) {
          page = 's1-submit';
        } else {
          if (lastQuestionnaire.IEQ.length === 0) {
            page = 's1postVR-IEQ';
          } else {
            const s1PostOrder = {
              's1post-PSAS': lastQuestionnaire.PSAS_order,
              's1post-SPIN': lastQuestionnaire.SPIN_order
            }
            const s1PostShuffle = Object.entries(s1PostOrder)
              .sort((a, b) => a[1] - b[1])
              .map(entry => entry[0]);   
            for (const item of s1PostShuffle) {
              const parts = item.split('-');
              const key = parts[parts.length - 1];
              if (Array.isArray(lastQuestionnaire[key]) && lastQuestionnaire[key].length === 0){
                page = item;
                break;
              }
            }
            if (!page) {
              page = 's1post-SEQ';
            }
          }
        }
      } else if (lastQuestionnaire.phase === 'S2Baseline') {
        state.dataForm.s2baseline = lastQuestionnaire;
        const s2BaselineOrder = {
          's2-SPIN': lastQuestionnaire.SPIN_order, 
          's2-PSAS': lastQuestionnaire.PSAS_order,
          's2baseline-ROS': lastQuestionnaire.ROS_order
        }
        const s2BaselineShuffle = Object.entries(s2BaselineOrder)
          .sort((a, b) => a[1] - b[1])
          .map(entry => entry[0])
        
        // Check all shuffled pages (SPIN, PSAS, ROS) - same logic as Session 1
        for (const item of s2BaselineShuffle) {
          const parts = item.split('-');
          const key = parts[parts.length - 1];
          if (Array.isArray(lastQuestionnaire[key]) && lastQuestionnaire[key].length === 0){
            page = item;
            break;
          }
        }
        
        if (!page) {
          page = 's2baseline-end';
        }
      } else if (lastQuestionnaire.phase === 'Ch3') {
        state.dataForm.ch3 = lastQuestionnaire;
        // Comment already loaded above
        if (lastQuestionnaire.CEQ.length !== 0) {
          if (lastQuestionnaire.IEQ.length !== 0) {
            page = 's2ch3-end';
          } else {
            page = 's2ch3-IEQ';
          }
        } else if (lastQuestionnaire.ROS.length !== 0) {
          page = 's2ch3-question';
        } else if (lastQuestionnaire.SUDS) {
          page = 's2ch3-ROS';
        } else {
          page = 's2ch3-SUDS';
        }
      } else if (lastQuestionnaire.phase === 'S2Post') {
        state.dataForm.s2post = lastQuestionnaire;
        // Comment already loaded above
        if (lastQuestionnaire.SEQ.length !== 0) {
          page = 's2-submit';
        } else {
          if (lastQuestionnaire.SUDS === null) {
            page = 's2post-SUDS';
          } else {
            const s2PostOrder = {
              's2post-PSAS': lastQuestionnaire.PSAS_order,
              's2post-SPIN': lastQuestionnaire.SPIN_order
            }
            const s2PostShuffle = Object.entries(s2PostOrder)
              .sort((a, b) => a[1] - b[1])
              .map(entry => entry[0]);
            for (const item of s2PostShuffle) {
              const parts = item.split('-');
              const key = parts[parts.length - 1];
              if (Array.isArray(lastQuestionnaire[key]) && lastQuestionnaire[key].length === 0){
                page = item;
                break;
              }
            }
            if (!page) {
              page = 's2-SEQ';
            }
          }
        }
      }

      // Navigate to current page
      state.progress = state.order.indexOf(page) + 1;
      displayProgressBar(state.progress - 1, session);
      setState(state);
      document.getElementById('main-page').classList.remove('active');
      document.getElementById(`${page}`).classList.add('active');
      if (page === 's1base-condition');
    }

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

function s1Start() {
  // Always create fresh state to avoid localStorage pollution from previous participant
  const state = initState();

  // Clear all form elements to prevent displaying old participant's data
  document.querySelectorAll('input[type="radio"]').forEach(input => input.checked = false);
  document.querySelectorAll('input[type="checkbox"]').forEach(input => input.checked = false);
  document.querySelectorAll('input[type="text"], input[type="number"], textarea').forEach(input => input.value = '');

  // Save initial info
  const partNum = document.getElementById('s1Part-show').innerText;
  for (const key in state.dataForm) {
    state.dataForm[key].participant_number = partNum;
  }
  for (const key in state.dataComment) {
    state.dataComment[key].participant_number = partNum;
  }

  document.getElementById('s1-page').classList.remove('active');

  // Confirm shuffled pages
  const s1BaseShuffle = ['s1base-PSAS', 's1base-SPIN', 's1base-ROS'];
  shuffle(s1BaseShuffle);
  state.dataForm.baseline.PSAS_order = s1BaseShuffle.indexOf('s1base-PSAS') + 1;
  state.dataForm.baseline.SPIN_order = s1BaseShuffle.indexOf('s1base-SPIN') + 1;
  state.dataForm.baseline.ROS_order = s1BaseShuffle.indexOf('s1base-ROS') + 1;

  const s1PostShuffle = ['s1post-PSAS', 's1post-SPIN']
  shuffle(s1PostShuffle);
  state.dataForm.post.PSAS_order = s1PostShuffle.indexOf('s1post-PSAS') + 1;
  state.dataForm.post.SPIN_order = s1PostShuffle.indexOf('s1post-SPIN') + 1;

  // Create a flat list of all pages in the shuffled order
  const shuffledPages = [...s1BaseShuffle, 's1base-condition', 
    's1pre-recording', 's1pre-SUDS', 's1pre-PSAS', 's1pre-SPIN', 's1pre-end', 
    's1ch1-MSQ', 's1ch1-SUDS', 's1ch1-ROS','s1ch1-question', 's1ch1-end', 
    's1ch2-SUDS', 's1ch2-ROS', 's1ch2-question', 's1ch2-end', 
    's1postVR-IEQ', ...s1PostShuffle, 's1post-SEQ',
    // 's1-selfefficacy', 's1-overall', 
    's1-submit'];

  state.order = shuffledPages;

  for (const key in state.dataForm) {
    if (key !== 'followup' && key !== 's2baseline' && key !== 's2post' && key !== 'ch3') {
      postData(state.dataForm[key], 'questionnaire');
    }
  }
  // Only send ch1 and ch2 comments for Session 1
  postData(state.dataComment.ch1, 'comment');
  postData(state.dataComment.ch2, 'comment');

  state.exists = true;

  setState(state);
  // Display the first page
  showNextPage();
}

async function s2Start() {
  // Always create fresh state to avoid localStorage pollution from previous session/participant
  const state = initState();

  // Clear all form elements to prevent displaying old participant's data
  document.querySelectorAll('input[type="radio"]').forEach(input => input.checked = false);
  document.querySelectorAll('input[type="checkbox"]').forEach(input => input.checked = false);
  document.querySelectorAll('input[type="text"], input[type="number"], textarea').forEach(input => input.value = '');

  const partNum = document.getElementById('s2Part-show').innerText;
  const info = await fetchOneRecord('questionnaire', partNum, '1', 'Baseline');
  
  // Initialize all s2 data structures
  state.dataForm.s2baseline.participant_number = partNum;
  state.dataForm.s2baseline.anxiety_group = info.anxiety_group;
  state.dataForm.s2baseline.condition = info.condition;
  
  state.dataForm.ch3.participant_number = partNum;
  state.dataForm.ch3.anxiety_group = info.anxiety_group;
  state.dataForm.ch3.condition = info.condition;
  
  state.dataForm.s2post.participant_number = partNum;
  state.dataForm.s2post.anxiety_group = info.anxiety_group;
  state.dataForm.s2post.condition = info.condition;
  
  state.dataComment.ch3.participant_number = partNum;
  state.dataComment.ch3.anxiety_group = info.anxiety_group;
  state.dataComment.ch3.condition = info.condition;
  
  state.dataComment.s2post.participant_number = partNum;
  state.dataComment.s2post.anxiety_group = info.anxiety_group;
  state.dataComment.s2post.condition = info.condition;
  
  // Initialize Session 1 post data for recording (recording uses 'post' phase)
  state.dataForm.post.participant_number = partNum;
  state.dataForm.post.anxiety_group = info.anxiety_group;
  state.dataForm.post.condition = info.condition;

  document.getElementById('s2-page').classList.remove('active');

  // Confirm shuffled pages
  const s2BaselineShuffle = ['s2-SPIN', 's2-PSAS', 's2baseline-ROS'];
  shuffle(s2BaselineShuffle);
  state.dataForm.s2baseline.SPIN_order = s2BaselineShuffle.indexOf('s2-SPIN') + 1;
  state.dataForm.s2baseline.PSAS_order = s2BaselineShuffle.indexOf('s2-PSAS') + 1;
  state.dataForm.s2baseline.ROS_order = s2BaselineShuffle.indexOf('s2baseline-ROS') + 1;

  const s2PostShuffle = ['s2post-PSAS', 's2post-SPIN'];
  shuffle(s2PostShuffle);
  state.dataForm.s2post.PSAS_order = s2PostShuffle.indexOf('s2post-PSAS') + 1;
  state.dataForm.s2post.SPIN_order = s2PostShuffle.indexOf('s2post-SPIN') + 1;

  // Create a flat list of all pages in the shuffled order
  const shuffledPages = [
    // Baseline
    ...s2BaselineShuffle, 's2baseline-end', 
    // CH3
    's2ch3-SUDS', 's2ch3-ROS', 's2ch3-question', 's2ch3-IEQ', 's2ch3-end', 
    // Post
    's1post-recording', 's2post-SUDS', ...s2PostShuffle, 's2-SEQ',
    // 's2-selfefficacy', 's2-overall', 
    's2-submit'];

  state.order = shuffledPages;
  state.exists = true;

  postData(state.dataForm.s2baseline, 'questionnaire');
  postData(state.dataForm.ch3, 'questionnaire');
  postData(state.dataForm.s2post, 'questionnaire');
  // Only send ch3 comment for Session 2
  postData(state.dataComment.ch3, 'comment');

  setState(state);

  // Display the first page
  showNextPage();
}

function showNextPage() {
  try {
    const state = getState();
    const currentPageIndex = state.progress;
    const shuffledPages = state.order;

    console.log('PAGE PAST', currentPageIndex);
    console.log('PAGE LIST', shuffledPages);
    console.log('CURRENT STATE', state);

    if (currentPageIndex > 0) {
      const previousPage = shuffledPages[currentPageIndex - 1];
      document.getElementById(previousPage).classList.remove('active');
    }

    if (currentPageIndex < shuffledPages.length) {
      const currentPage = shuffledPages[currentPageIndex];
      document.getElementById(currentPage).classList.add('active');
      displayProgressBar(currentPageIndex);
      if (shuffledPages[currentPageIndex] === 's1base-condition') {
        const SPIN = state.dataForm.baseline.SPIN;
        const sum = SPIN.reduce((acc, num) => acc + Number(num), 0);
        if (sum < 19) {
          document.getElementById('level').innerText = 'N';
        } else if (sum >= 19 && sum <= 30) {
          document.getElementById('level').innerText = 'L';
        } else {
          document.getElementById('level').innerText = 'H';
        }
      }

      state.progress++;
      setState(state);

      if (currentPageIndex === shuffledPages.length) {
        delState();
      }
    }
  } catch (error) {
    console.error("Error in SHOWNEXT", error)
  }
}

function showPreviousPage() {
  const state = getState();
  const currentPageIndex = state.progress;
  const shuffledPages = state.order;

  console.log('PAGE PAST', currentPageIndex);
  console.log('PAGE LIST', shuffledPages);
  if (currentPageIndex < 2) {
    if (shuffledPages[0].includes('s1')) {
      const currentPage = shuffledPages[currentPageIndex - 1];
      console.log('PAGE PAST', currentPage);
      document.getElementById(currentPage).classList.remove('active');
      document.getElementById('s1-progress-bar').classList.add('hidden');
      document.getElementById('s1-page').classList.add('active');
      document.getElementById('s1Part-show').innerText = `${state.dataForm.baseline.participant_number}`;
      state.progress--;
      setState(state);
    } else {
      const currentPage = shuffledPages[currentPageIndex - 1];
      document.getElementById(currentPage).classList.remove('active');
      document.getElementById('s2-progress-bar').classList.add('hidden');
      document.getElementById('s2-page').classList.add('active');
      document.getElementById('s2Part-show').innerText = `${state.dataForm.followup.participant_number}`;
      state.progress--;
      setState(state);
    }
  } else {
    const currentPage = shuffledPages[currentPageIndex - 1];
    document.getElementById(currentPage).classList.remove('active');
    const previousPage = shuffledPages[currentPageIndex - 2];
    document.getElementById(previousPage).classList.add('active');
    displayProgressBar(currentPageIndex - 2);
    if (previousPage === 's1base-condition') {
      const SPIN = state.dataForm.baseline.SPIN;
      const sum = SPIN.reduce((acc, num) => acc + Number(num), 0);
      if (sum < 19) {
        document.getElementById('level').innerText = 'N';
      } else if (sum >= 19 && sum <= 30) {
        document.getElementById('level').innerText = 'L';
      } else {
        document.getElementById('level').innerText = 'H';
      }
    }
    state.progress--;
    setState(state);
  }
  closePopUp('back');
}

function openPopUp(condition) {
  if (condition === 'con-forward') {
    const popup = document.getElementById('forwardPopUp');
    popup.classList.remove("hidden");
  } else {
    const popup = document.getElementById(`${condition}PopUp`);
    popup.classList.remove("hidden");
  }

}

function closePopUp(condition) {
  const popup = document.getElementById(`${condition}PopUp`);
  popup.classList.add("hidden");
  const inputs = popup.querySelectorAll("input");
  inputs.forEach(input => { input.value = ""; });
}

async function handlePopUp(condition) {
  let passcode = 0;

  if (condition === 'back') {
    passcode = document.getElementById('passcode1').value;
  } else {
    passcode = document.getElementById('passcode2').value;
  }

  if (passcode === '1357') {
    closePopUp(condition);
    if (condition === 'back') {
      showPreviousPage();
    } else {
      const state = getState();
      const currentPage = state.order[state.progress - 1];
      if (currentPage === 's1base-condition') {
        await savePageData('s1baseForm-condition');
      }
      showNextPage();
    }
  }
}

function setFileName(phase){
  const state = getState();
  const sequence = state.dataForm[phase].sequence || 0;
  const now = new Date();
  const formattedDate = now.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/[\/:]/g, '');

  fileName = `${state.dataForm[phase].participant_number}_${phase}_${formattedDate}_${sequence}`;
  console.log('filename:', fileName);
}

async function convertWebMToPCM(audioBlob) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const audioContext = AudioCtx ? new AudioCtx() : null;
  const arrayBuffer = await audioBlob.arrayBuffer();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const length = audioBuffer.length;
  const pcmData = new Float32Array(length * numChannels);

  for (let channel = 0; channel < numChannels; channel++) {
      let channelData = audioBuffer.getChannelData(channel);
      for (let i = 0; i < length; i++) {
          pcmData[i * numChannels + channel] = channelData[i];
      }
  }

  console.log('PCM Data:', pcmData);
  console.log('Sample Rate:', sampleRate);
  console.log('Channels:', numChannels);

  return { pcmData, sampleRate, numChannels };
}

function encodeWAV(pcmData, sampleRate, numChannels) {
  const bytesPerSample = 2; // 16-bit PCM
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = pcmData.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // RIFF Chunk
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');

  // fmt Chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size (PCM = 16)
  view.setUint16(20, 1, true);  // AudioFormat (PCM = 1)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bytesPerSample * 8, true);

  // data Chunk
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < pcmData.length; i++) {
      let s = Math.max(-1, Math.min(1, pcmData[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
  }
}

async function convertWebMToWAV(audioBlob) {
  const { pcmData, sampleRate, numChannels } = await convertWebMToPCM(audioBlob);
  return encodeWAV(pcmData, sampleRate, numChannels);
}

async function sendAudioData(phase) {
  if (TEST_MODE) {
    console.log('TEST MODE: Audio upload would be sent for phase:', phase);
    // Still process the audio for download functionality
    const wavblob = new Blob(audioChunks);
    audioBlob = await convertWebMToWAV(wavblob);
    return true;
  }

  const state = getState();
  setFileName(phase);
  const globalData = {
    participant: state.dataForm[phase].participant_number,
    session: state.dataForm[phase].session_number,
    checkpoint: "non_forest",
    filename: fileName+".wav",
  }
  // const formData = new FormData();
  // formData.append('participant', state.dataForm[phase].participant_number);
  // formData.append('session', state.dataForm[phase].session_number);
  // formData.append('checkpoint', "0");
  // formData.append('filename', fileName);
  // for (let pair of formData.entries()) {
  //   console.log(pair[0] + ': ' + pair[1]); 
  // }

  const url = "https://api.braintagger.com/api/forest_bathing/uploadS3File/get-upload-url";
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(globalData),
  });
  if (!response.ok) {
    throw new Error(`Failed to obtain upload URL. HTTP error! status: ${response.status}`);
  }

  const result = await response.json();
  const wavblob = new Blob(audioChunks);
  audioBlob = await convertWebMToWAV(wavblob)
  uploadUrl = result.uploadUrl;
  const formData = new FormData();
  formData.append('uploadUrl', result.uploadUrl);
  formData.append('file', audioBlob);

  try {
    const response = await fetch(`${url}/upload`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error(`Upload failed with status: ${response.status}`);
    }
    console.log("Audio file uploaded successfully!");
    return true;
  } catch (error) {
    console.error("Failed to upload audio:", error);
    return false;
  }
}

async function startRec(phase) {
  // Start recording
  try {
    const state = getState();
    // Reset data
    audioChunks = [];

    // Get microphone permission and audio stream
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (e) => {
      audioChunks.push(e.data);
    }
    mediaRecorder.start();

    // Change phase to post for S2Post to use the same code
    if (phase === 'S2Post') {
      phase = 'post';
    }

    // Start countdown timer
    startCountdown(`s1${phase}-countdownTimer`);
    const btnStart = document.getElementById(`${phase}StartRec`);
    const btnStop = document.getElementById(`${phase}StopRec`);
    btnStart.innerText = "Restart";
    
    // Update sequence number in state
    if (phase === 'pre' || phase === 'post') {
      state.dataForm[phase].sequence++;
      setState(state);
    }
    btnStart.classList.add("hidden");
    btnStop.classList.remove("hidden");

  } catch (error) {
    console.error('Error starting recording:', error);
    alert('Could not access microphone. Please check your permissions.');
  }
}

async function stopRec(phase) {
  // Stop recording
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
    mediaRecorder.stream.getTracks().forEach(track => track.stop());
  }

  // Stop countdown timer
  clearInterval(timeInterval);
  const btnStop = document.getElementById(`${phase}StopRec`);
  const btnRes = document.getElementById(`${phase}StartRec`);
  const btnDown = document.getElementById(`${phase}DownRec`);
  const btnNext = document.getElementById(`${phase}NextRec`);
  btnStop.classList.add('hidden');
  btnRes.classList.remove('hidden');
  btnDown.classList.remove('hidden');
  btnNext.classList.remove('hidden');
  const state = getState();
  if (!state.dataForm[phase]) {
    alert('Invalid phase specified');
    return;
  }
  await sendAudioData(phase);
}

function downloadRec() {
  // Download recording
  if (audioChunks.length == 0) {
    alert('No recording to download.');
    return;
  }

  console.log("start download");
  const url = URL.createObjectURL(audioBlob);
  const a = document.createElement('a');
  document.body.appendChild(a);
  a.style = 'display: none';
  a.href = url;

  a.download = `${fileName}.wav`;
  a.click();

  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 0);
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

function displayProgressBar(pageIndex, session = null) {
  let data;
  const state = getState();
  const shuffledPages = state.order;
  const includeS1 = shuffledPages.length !== 0 ? shuffledPages[0].includes('s1') : false;
  if (includeS1 || session === '1') {
    if (pageIndex <= 3 && pageIndex >= 0) {
      data = 0;  // Baseline phase (4 pages: 0-3)
    } else if (pageIndex <= 8 && pageIndex > 3) {
      data = 1;  // Pre phase (5 pages: 4-8)
    } else if (pageIndex <= 13 && pageIndex > 8) {
      data = 2;  // Ch1 phase (5 pages: 9-13)
    } else if (pageIndex <= 17 && pageIndex > 13) {
      data = 3;  // Ch2 phase (4 pages: 14-17)
    } else if (pageIndex <= 21 && pageIndex > 17) {
      data = 4;  // Post phase (4 pages: 18-21)
    } 
    // else if (pageIndex <= 22 && pageIndex > 21) {
    //   data = 5;  // Comments phase (1 page: 22)
    // }
    document.getElementById('s1-progress-bar').classList.remove('hidden');
    document.getElementById('s1-progress-bar').setAttribute("data-progress", data);
  } else {
    // Session 2 progress bar by phase
    if (pageIndex <= 3 && pageIndex >= 0) {
      data = 0;  // Baseline phase (4 pages: 0-3)
    } else if (pageIndex <= 8 && pageIndex > 3) {
      data = 1;  // Checkpoint 3 phase (5 pages: 4-8)
    } else if (pageIndex <= 13 && pageIndex > 8) {
      data = 2;  // Post phase (5 pages: 9-13)
    } 
    // else if (pageIndex <= 14 && pageIndex > 13) {
    //   data = 3;  // Comments phase (1 page: 14)
    // }
    document.getElementById('s2-progress-bar').classList.remove('hidden');
    document.getElementById('s2-progress-bar').setAttribute("data-progress", data);
  }
}

document.addEventListener("DOMContentLoaded", function () {


  // Load the saved state or initialize a new state
  const state = getState();
  if (state.exists && state.progress === state.order.length) {
    delState();
  }

  console.log('STATE IS READY', state);

  // Use the loaded state to set up the application
  if (state.exists) {
    if (state.progress === 0) {
      document.getElementById('main-page').classList.add('active');
      document.getElementById('s1-page').classList.remove('active');
      document.getElementById('s2-page').classList.remove('active');
    } else {
      document.getElementById('main-page').classList.remove('active');
      displayProgressBar(state.progress - 1);
      document.getElementById(state.order[state.progress - 1]).classList.add('active');
      if (state.order[state.progress - 1] === 's1base-condition') {
        const SPIN = state.dataForm.baseline.SPIN;
        const sum = SPIN.reduce((acc, num) => acc + Number(num), 0);
        if (sum < 19) {
          document.getElementById('level').innerText = 'N';
        }else if (sum >= 19 && sum <= 30) {
          document.getElementById('level').innerText = 'L';
        } else {
          document.getElementById('level').innerText = 'H';
        }
      }
    }

  }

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

(function () {
  var KEY = 'vf_lang'; // localStorage 键
  var btn = null;

  function setLang(lang) {
    if (lang !== 'en' && lang !== 'jp') lang = 'en';
    document.body.classList.toggle('jp', lang === 'jp');
    if (btn) btn.setAttribute('aria-checked', String(lang === 'jp'));; // Display current language (en/jp) on the button
    try { localStorage.setItem(KEY, lang); } catch(e) {}
    // If using jquery-validate's default English error messages, switch to Japanese here
    // (Optional) Example:
    if (window.jQuery && window.jQuery.validator) {
      if (lang === 'jp') {
        jQuery.extend(jQuery.validator.messages, {
          required: "必須項目です。",
          // If needed, continue to add…
        });
      } else {
        jQuery.extend(jQuery.validator.messages, {
          required: "This field is required.",
        });
      }
    }
  }

  function toggleLang() {
    var curr = (document.body.classList.contains('jp') ? 'jp' : 'en');
    setLang(curr === 'en' ? 'jp' : 'en');
  }

  function initLangToggle() {
    btn = document.getElementById('lang-toggle');
    if (!btn) return;
    // Initial language: localStorage > html lang attribute > en
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch(e) {}
    var htmlLang = (document.documentElement.getAttribute('lang') || 'en').toLowerCase();
    setLang(saved || (htmlLang.startsWith('ja') ? 'jp' : 'en'));
    btn.addEventListener('click', toggleLang);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLangToggle);
  } else {
    initLangToggle();
  }
})();