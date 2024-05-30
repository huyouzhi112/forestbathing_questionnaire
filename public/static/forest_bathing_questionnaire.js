let partNum = '';
let seNum = '';
let currentPageIndex = 0;
let shuffledPages = [];

// Function to save the session and participant number
function saveSessionAndParticipant(participant, session) {
  localStorage.setItem('participant', participant);
  localStorage.setItem('session', session);
}

/* // Function to save the current page index
function savePageProgress(index) {
  localStorage.setItem('currentPageIndex', index);
}

function saveShuffledPages() {
  const pageIds = shuffledPages.map(page => page.id);
  localStorage.setItem('shuffledPages', JSON.stringify(pageIds));
}

// Function to load saved data from localStorage
function loadSavedData() {
  const participant = localStorage.getItem('participant');
  const session = localStorage.getItem('session');
  const savedPageIndex = localStorage.getItem('currentPageIndex');
  const savedShuffledPages = localStorage.getItem('shuffledPages');

  if (participant && session) {
    document.getElementById('participant').value = participant;
    document.getElementById('session').value = session;
  }

  if (savedPageIndex !== null) {
    currentPageIndex = parseInt(savedPageIndex, 10);
  }

  if (savedShuffledPages) {
    const pageIds = JSON.parse(savedShuffledPages);
    shuffledPages = pageIds.map(id => document.getElementById(id));
  } else {
    shuffledPages = Array.from(document.querySelectorAll('.page'));
  }
}

document.addEventListener('DOMContentLoaded', function() {
  
  // Load saved data
  loadSavedData();
  
  // Show the appropriate page based on the saved progress
  showNextPage();
}); */

function savePageData(formId){
  
}

function handleNextPage(formId){
  const form = document.getElementById(formId);

  if(form.checkValidity()){
    console.log('ok')
    savePageData(formId).then(() => {
      showNextPage();
    }).catch(error => {
      console.error('Form submission failed:', error);
    })
    showNextPage();
  } else {
    form.reportValidity();
    form.querySelector('.form-submit-error').classList.add('active');
  }
}



function toConfrim(type) {
  let partInput = document.getElementById('participant');
  let seInput = document.getElementById('session');

  if(!partInput.checkValidity() || !seInput.checkValidity()){
    partInput.reportValidity();
    seInput.reportValidity();
    document.querySelector('.form-submit-error').classList.add('active');
  } else {
    // Display user input
    partNum = partInput.value;
    seNum = seInput.value;
    document.getElementById('main-page').classList.remove('active');
    document.getElementById(`${type}-page`).classList.add('active');
    document.getElementById(`${type}Part-show`).innerText = `${partNum}`;
    document.getElementById(`${type}Se-show`).innerText = `${seNum}`;

    // Save input
    saveSessionAndParticipant(partNum, seNum);
  
    // Initialize the progress bar
    document.querySelector(`#${type}-page .progress-bar`).setAttribute("data-progress", 0);
  }
  
}

function backMain(type) {
  document.getElementById(`${type}-page`).classList.remove('active');
  document.getElementById('main-page').classList.add('active');
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function postStart() {
  document.getElementById('post-page').classList.remove('active');
  
  // Select the parts
  const parts = Array.from(document.querySelectorAll(".postPart"));
  shuffle(parts);

  // Get the fixed order pages
  const motionPage = document.getElementById('postPart-motion');
  const usablityPage = document.getElementById('postPart-usability');
  const commentsPage = document.getElementById('postPart-comments');
  const submitPage = document.getElementById('post-submit');

  // Shuffle the pages within the selected part
  parts.forEach(part => {
    const pages = Array.from(part.querySelectorAll(".page"));
    shuffle(pages);

    // Remove the 'active' class from all pages
    pages.forEach(page => page.classList.remove('active'));

    // Append shuffled pages back to the part
    pages.forEach(page => part.appendChild(page));
  });

  // Create a flat list of all pages in the shuffled order
  shuffledPages = [motionPage, ...parts.flatMap(part => Array.from(part.querySelectorAll(".page"))), usablityPage, commentsPage, submitPage];

  // Display the first page
  showNextPage();
}

function preStart() {
  document.getElementById('pre-page').classList.remove('active');
  
  const submitPage = document.getElementById('pre-submit');

  // Select the parts
  const parts = Array.from(document.querySelectorAll(".prePart"));
  shuffle(parts);

  // Shuffle the pages within the selected part
  parts.forEach(part => {
    const pages = Array.from(part.querySelectorAll(".page"));
    shuffle(pages);

    // Remove the 'active' class from all pages
    pages.forEach(page => page.classList.remove('active'));

    // Append shuffled pages back to the part
    pages.forEach(page => part.appendChild(page));
  });

  // Create a flat list of all pages in the shuffled order
  shuffledPages = [...parts.flatMap(part => Array.from(part.querySelectorAll(".page"))), submitPage];

  // Display the first page
  showNextPage();
}

function showNextPage() {
  let previousProgress = 0;

  if (currentPageIndex > 0) {
    
    const previousPage = shuffledPages[currentPageIndex - 1];
    previousPage.classList.remove('active');

    // Get the progress bar of the previous page
    const previousProgressBar = previousPage.querySelector('.progress-bar');
    previousProgress = parseInt(previousProgressBar.getAttribute("data-progress")) || 0;
  }

  if (currentPageIndex < shuffledPages.length) {
    const currentPage = shuffledPages[currentPageIndex];
    currentPage.classList.add('active');

    // Update progress bar
    const currentProgressBar = currentPage.querySelector('.progress-bar');
    currentProgressBar.setAttribute("data-progress", previousProgress + 1);

/*     // Save the current page index
    savePageProgress(currentPageIndex); */

    currentPageIndex++;
  }
}

/* function setState(state) {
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

function initState() {
  const orders = [
    ["PANAS", "ROS", "SIAS", "VRNQ", "SUS"],
    ["PANAS", "SIAS", "ROS", "VRNQ", "SUS"],
    ["ROS", "PANAS", "SIAS", "VRNQ", "SUS"],
    ["ROS", "SIAS", "PANAS", "VRNQ", "SUS"],
    ["SIAS", "PANAS", "ROS", "VRNQ", "SUS"],
    ["SIAS", "ROS", "PANAS", "VRNQ", "SUS"],
    ["PANAS", "ROS", "SIAS", "SUS", "VRNQ"],
    ["PANAS", "SIAS", "ROS", "SUS", "VRNQ"],
    ["ROS", "PANAS", "SIAS", "SUS", "VRNQ"],
    ["ROS", "SIAS", "PANAS", "SUS", "VRNQ"],
    ["SIAS", "PANAS", "ROS", "SUS", "VRNQ"],
    ["SIAS", "ROS", "PANAS", "SUS", "VRNQ"],
  ];
  const order = orders[Math.floor(Math.random() * orders.length)];

  const state = {
    participant: null,
    session: null,
    order: order,
    data: {
      SIAS: [],
      PANAS: [],
      ROS: [],
      VRNQ: [],
      SUS: [],
    },
    comments: null,
    startTime: null,
    endTime: null,
  };

  return state;
}

async function load() {
  const state = getState();

  $("[id^='page-']").removeClass("active");

  if (!state.participant || !state.session) {
    $("#page-id").addClass("active");
    $("#page-id .progress-bar").attr("data-progress", 0);
    $("html, body").animate({ scrollTop: 0 }, 500);
    return;
  }

  for (let i = 0; i < state.order.length; i++) {
    if (!state.data[state.order[i]].length) {
      $(`#page-${state.order[i]}`).addClass("active");
      $(`#page-${state.order[i]} .progress-bar`).attr("data-progress", i + 1);
      $("html, body").animate({ scrollTop: 0 }, 500);
      return;
    }
  }

  if (!state.comments) {
    $("#page-comments").addClass("active");
    $("#page-comments .progress-bar").attr("data-progress", 6);
    $("html, body").animate({ scrollTop: 0 }, 500);
    return;
  }

  $("#page-submitted").addClass("active");
  $("#page-submitted .progress-bar").attr("data-progress", 7);
  $("html, body").animate({ scrollTop: 0 }, 500);
  delState();
}

$(function () {
  $(".form-table tr td:not(:first-child)").on("click tap", function () {
    const $this = $(this);
    const $tr = $this.closest("tr");
    const $form = $this.closest("form");

    $tr.removeClass("error");
    $tr.find("input[type=radio].error").removeClass("error");
    $this.find("input[type=radio]").prop("checked", true);
    if (!$form.find("input[type=radio].error").length) {
      $form.find(".form-submit-error").removeClass("active");
    }
  });

  $(".form-questions .form-question ol li").on("click tap", function () {
    const $this = $(this);
    const $li = $this.closest("li");
    const $ol = $this.closest("ol");
    const $form = $this.closest("form");

    $ol.find("li").removeClass("active");
    $ol.removeClass("error");
    $ol.find("input[type=radio].error").removeClass("error");
    $li.addClass("active");
    $this.find("input[type=radio]").prop("checked", true);
    if (!$form.find("input[type=radio].error").length) {
      $form.find(".form-submit-error").removeClass("active");
    }
  });

  $("#form-id").validate({
    messages: {
      participant: {
        required: "Please enter your participant number.",
        pattern: "Please enter a valid participant number (a-z, A-Z, 0-9 only)."
      },
      session: {
        required: "Please enter the session number.",
      },
    },
    submitHandler: async function (form, e) {
      e.preventDefault();

      const $form = $(form);
      const $button = $form.find("button[type=submit]");

      $button.prop("disabled", true);
      $form.find(".form-submit-error").removeClass("active");

      const state = getState();
      state.participant = $form.find("#participant").val();
      state.session = $form.find("#session").val();

      state.startTime = new Date().toISOString();

      try {
        const res = await fetch(
          `${BACKEND_URL}/api/forest-bathing/questionnaire/${state.participant}/${state.session}`,
          {
            method: "HEAD",
          }
        );

        if (res.status !== 404) {
          const err = new Error();
          throw err;
        }

        if (
          confirm(
            `Confirm: Your participant number is ${state.participant} and your session number is ${state.session}.`
          )
        ) {
          setState(state); // ONLY set state on success

          $button.prop("disabled", false);

          $form[0].reset();
          load();
        } else {
          $button.prop("disabled", false);
        }
      } catch (err) {
        console.log(err);
        $button.prop("disabled", false);
        $form.find(".form-submit-error").addClass("active");
      }
    },
  });

  $("#form-SIAS").validate({
    errorPlacement: function (err, element) {
      const $input = $(element);
      const $tr = $input.closest("tr");

      $tr.addClass("error");
    },
    submitHandler: function (form) {
      const $form = $(form);

      const state = getState();
      for (let i = 1; i <= 20; i++) {
        state.data.SIAS.push($form.find(`[id^='SIAS-q${i}-']:checked`).val());
      }
      setState(state);

      $form[0].reset();
      load();
    },
    invalidHandler: function (e, validator) {
      const $form = $(e.target);

      $form.find(".form-submit-error").addClass("active");
    },
  });

  $("#form-PANAS").validate({
    errorPlacement: function (err, element) {
      const $input = $(element);
      const $tr = $input.closest("tr");

      $tr.addClass("error");
    },
    submitHandler: function (form) {
      const $form = $(form);

      const state = getState();
      for (let i = 1; i <= 10; i++) {
        state.data.PANAS.push($form.find(`[id^='PANAS-q${i}-']:checked`).val());
      }
      setState(state);

      $form[0].reset();
      load();
    },
    invalidHandler: function (e, validator) {
      const $form = $(e.target);

      $form.find(".form-submit-error").addClass("active");
    },
  });

  $("#form-ROS").validate({
    errorPlacement: function (err, element) {
      const $input = $(element);
      const $tr = $input.closest("tr");

      $tr.addClass("error");
    },
    submitHandler: function (form) {
      const $form = $(form);

      const state = getState();
      for (let i = 1; i <= 6; i++) {
        state.data.ROS.push($form.find(`[id^='ROS-q${i}-']:checked`).val());
      }
      setState(state);

      $form[0].reset();
      load();
    },
    invalidHandler: function (e, validator) {
      const $form = $(e.target);

      $form.find(".form-submit-error").addClass("active");
    },
  });

  $("#form-VRNQ").validate({
    errorPlacement: function (err, element) {
      const $input = $(element);
      const $ol = $input.closest("ol");

      $ol.addClass("error");
    },
    submitHandler: function (form) {
      const $form = $(form);

      const state = getState();
      for (let i = 1; i <= 17; i++) {
        state.data.VRNQ.push($form.find(`[id^='VRNQ-q${i}-']:checked`).val());
      }
      setState(state);

      $form[0].reset();
      $form.find(".form-questions .form-question ol li").removeClass("active");
      load();
    },
    invalidHandler: function (e, validator) {
      const $form = $(e.target);

      $form.find(".form-submit-error").addClass("active");
    },
  });

  $("#form-SUS").validate({
    errorPlacement: function (err, element) {
      const $input = $(element);
      const $ol = $input.closest("ol");

      $ol.addClass("error");
    },
    submitHandler: function (form) {
      const $form = $(form);

      const state = getState();
      for (let i = 1; i <= 6; i++) {
        state.data.SUS.push($form.find(`[id^='SUS-q${i}-']:checked`).val());
      }
      setState(state);

      $form[0].reset();
      $form.find(".form-questions .form-question ol li").removeClass("active");
      load();
    },
    invalidHandler: function (e, validator) {
      const $form = $(e.target);

      $form.find(".form-submit-error").addClass("active");
    },
  });

  $("#form-comments").validate({
    messages: {
      comments: {
        required: "Please describe your experience.",
      },
    },
    submitHandler: async function (form, e) {
      e.preventDefault();

      const $form = $(form);
      const $button = $form.find("button[type=submit]");

      $button.prop("disabled", true);
      $form.find(".form-submit-error").removeClass("active");

      const state = getState();
      state.comments = $form.find("#comments").val();

      state.endTime = new Date().toISOString();

      try {
        const res = await fetch(
          `${BACKEND_URL}/api/forest-bathing/questionnaire`,
          {
            method: "POST",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              "Cache-Control": "no-cache",
            },
            body: JSON.stringify(state),
          }
        );

        const body = await res.json();
        if (!body.success) {
          const err = new Error(body.message ?? "");
          throw err;
        }

        setState(state); // ONLY set state on success

        $button.prop("disabled", false);

        $form[0].reset();
        load();
      } catch (err) {
        console.log(err);
        $button.prop("disabled", false);
        $form.find(".form-submit-error").addClass("active");
      }
    },
  });

  load();
});
 */