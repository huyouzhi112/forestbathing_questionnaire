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
