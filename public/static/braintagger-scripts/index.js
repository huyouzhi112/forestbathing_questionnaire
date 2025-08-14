const CONSTRUCTIVE = "constructive"
const DESTRUCTIVE = "destructive"
const FALSE = "false"
const TRUE = "true"
const YES = "yes"
const NO = "no"

const FOREST_BATHING_QUIZ_SOLUTION = {
  "c1_1": "b",
  "c1_2": "a",
  "c2_1": "d",
  "c3_1": "b",
  "c3_2": "d",
  "c5_1a": CONSTRUCTIVE,
  "c5_1b": DESTRUCTIVE,
  "c5_1c": CONSTRUCTIVE,
  "c5_1d": DESTRUCTIVE,
  "c5_1e": CONSTRUCTIVE,
  "c5_2a": FALSE,
  "c5_2b": FALSE,
  "c5_2c": TRUE,
  "c5_2d": TRUE,
  "c7_1a": YES,
  "c7_1b": NO,
  "c7_1c": YES,
  "c7_1d": YES,
  "c7_1e": YES,
  "c7_1f": YES
}

const getForestBathingAccuracy = (quizId, response) => {
  if (FOREST_BATHING_QUIZ_SOLUTION[quizId] === response.toLowerCase()) {
    return 1;
  }
  return 0;
}


$(document).ready(async function () {
  const loginButton = document.getElementById('loginButton');
  if (loginButton) {
    loginButton.addEventListener('click', async () => {
      try {
        await login(document.getElementById('loginusername').value, document.getElementById('loginpassword').value)
        alert("Successfully Logged In")
      } catch (e) {
        alert("Unable to Login")
      }
    })
  }

  const fetchDataButton = document.getElementById('fetchDataButton');
  if (fetchDataButton) {
    fetchDataButton.addEventListener('click', async () => {
      console.log("ver 1")
      try {
        let study = ""
        if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch Coda Data") !== -1) {
          study = "coda"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch Tune Data") !== -1) {
          study = "tune"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch Mood Data") !== -1) {
          study = "mood"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch Button Box Data") !== -1) {
          study = "Button Box"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch Engagement Study Data") !== -1) {
          study = "engagement"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch UWO Clinical Study Data") !== -1) {
          study = "UWO Clinical"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch UWO Reliability Study Data") !== -1) {
          study = "UWO Reliability"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch UWO Adversity Study Data") !== -1) {
          study = "UWO Adversity"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch LTC Data") !== -1) {
          study = "LTC"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch HealthyAgeMart Data") !== -1) {
          study = "HAM"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch 4VRYoung Data") !== -1) {
          study = "4VRYoung"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch HAM Data") !== -1) {
          study = "HAMART"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch MIE242 Data") !== -1) {
          study = "MIE242"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch VR Data") !== -1) {
          study = "VR"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch Forest Bathing Data") !== -1) {
          study = "ForestBathing"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch Tag Me Quicks Data") !== -1) {
          study = "TMQ"
        } else if (document.getElementById('fetchDataButton').innerHTML.indexOf("Fetch Senior Braintagger Data") !== -1) {
          study = "Senior"
        }
        console.log(study)
        let studyId = document.getElementById('studyIdText').value
        let participantNum = ""
        if ($('#participantNumText').length > 0) {
          participantNum = document.getElementById('participantNumText').value
        }
        let gameData = await fetchGameDataForStudy(studyId, participantNum, study == "coda" /*aka isCoda*/)

        if (study === "4VRYoung") {
          gameData = gameData.map(data => ({
            ...data,
            createdAt: (new Date(data.createdAt)).toLocaleString('en-US', { timeZone: 'America/New_York' }),
            proportion: data.video_total_seconds === 0 ? 0 : (data.video_num_seconds_played / data.video_total_seconds * 100).toFixed(2),
            total_distance: (data.num_pedals / 100).toFixed(2),
            headset_number: data.headset_number || ''
          }))
        } else if (study === "ForestBathing") {
          gameData = gameData.map(data => {
            const checkPointInfo = (data.check_point_id || "").split("_");
            const start_time = new Date(data.start_time)
            const end_time = new Date(data.check_point_time)

            return {
              ...data,
              start_time: start_time.toISOString(),
              check_point_time: end_time.toISOString(),
              check_point_id: checkPointInfo[1],
              path_id: checkPointInfo[0],
              condition_id: checkPointInfo[0] === 'NA' ? 'nonVR' : data.participant_number.charAt(data.participant_number.length - 1),
              duration: (end_time.getTime() - start_time.getTime()) / 1000,
            }
          });
        }
        // sorted by createdAt
        gameData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        createCSV(createTitles(global.cognitive_centivizer, study, studyId), gameData)
      } catch (e) {
        console.log(e)
      }
    })
  }

  const fetchScoreDataButton = document.getElementById('fetchScoreDataButton');
  if (fetchScoreDataButton) {
    fetchScoreDataButton.addEventListener('click', async () => {
      console.log("Get Score Data")
      try {
        let study = ""
        if (document.getElementById('fetchScoreDataButton').innerHTML.indexOf("Fetch MIE242 Score Data") !== -1) {
          study = "MIE242"
        }
        let studyId = document.getElementById('studyIdText').value
        
        // Check if selected option is demographics data (no score data available)
        if (studyId.trim() === "mie242_demographics" || studyId.trim() === "mie242_2025_demographics") {
          alert("No score data available for demographics. Please use 'Fetch Data' button to get demographic information.");
          return;
        }
       
        let gameData = await fetchGameScoreDataForStudy(studyId);
        
        // Customize CSV filename and study type based on selection
        if (studyId.trim() === "brainme_word_game_data") {
          createCSV(createScoreTitles(global.cognitive_centivizer, "BrainMeWord", studyId), gameData, "BrainMeWord_ScoreData.csv")
        } else {
          createCSV(createScoreTitles(global.cognitive_centivizer, study, studyId), gameData, "MIE242_ScoreData.csv")
        }
      } catch (e) {
        console.log(e);
      }
    })
  }

  const fetchHAMDataButton = document.getElementById('fetchHAMDataButton');
  if (fetchHAMDataButton) {
    fetchHAMDataButton.addEventListener('click', async () => {
      console.log("click ham button")
      try {
        let studyId = document.getElementById('studyIdText').value;
        console.log(studyId);
        let gameData = await fetchGameDataForHAM(studyId);
        // console.log(gameData);
        createCSV(createTitles(global.cognitive_centivizer, "HAM Basic Plan"), gameData)
      } catch (e) {
        console.log(e);
      }
    })
  }

  const fetchQuizDataButton = document.getElementById('fetchQuizDataButton')
  if (fetchQuizDataButton) {
    fetchQuizDataButton.addEventListener('click', async () => {
      let study = "";
      console.log('study', study)
      if (document.getElementById('fetchQuizDataButton').innerHTML.indexOf("Fetch Forest Bathing Quiz Data") !== -1) {
        study = "ForestBathingQuiz";
      }

      if (!study) {
        return;
      }
      const studyId = document.getElementById('studyIdText').value;
      let gameData = [];
      try {
        gameData = await fetchGameDataForStudy(studyId, "", false, { fetch_quiz_data: true }) || [];

        if (study === "ForestBathingQuiz") {
          const newData = []
          gameData.forEach(data => {
            if (data.response.includes(',')) {
              const newResponseList = data.response.split(',')

              newResponseList.forEach((newResponse, i) => {
                const questionId = `${data.question_id}${String.fromCharCode(97 + i)}`
                const quizId = `${data.check_point_id.split('_')[1]}_${questionId}`
                newData.push({
                  ...data,
                  question_id: questionId,
                  response: newResponse,
                  accuracy: getForestBathingAccuracy(quizId, newResponse)
                })
              })
            } else {
              const quizId = `${data.check_point_id.split('_')[1]}_${data.question_id}`
              newData.push({
                ...data,
                accuracy: getForestBathingAccuracy(quizId, data.response)
              });
            }
          })
          gameData = newData
        }

        // sorted by createdAt
        gameData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        createCSV(createTitles(global.cognitive_centivizer, study, studyId), gameData)
      } catch (err) {
        console.error(err);
      }


    })
  }

  if (document.getElementById("fetchQuestionnaireDataButton")) {
    document.getElementById("fetchQuestionnaireDataButton").addEventListener("click", async () => {
      try {
        const body = await noBodyPostData("forest-bathing/questionnaire", "GET");
        if (!body.success) {
          const err = new Error(body.message ?? "");
          throw err;
        }
        for (const record of body.records) {
          record.startTime = new Date(record.startTime).toISOString();
          record.endTime = new Date(record.endTime).toISOString();
        }

        // sorted by endtime
        body.records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        createCSV(createTitles(global.cognitive_centivizer, "Forest Bathing Questionnaire"), body.records);
      } catch (e) {
        console.log(e)
      }
    });
  }

  function addCountryColumnForDownload(data) {
    if (!Array.isArray(data) || data.length === 0) return data;
    let participantKey = null;
    for (const entry of data) {
      if ('participant_number' in entry) {
        participantKey = 'participant_number';
        break;
      } else if ('Participant_number' in entry) {
        participantKey = 'Participant_number';
        break;
      } else if ('participantNumber' in entry) {
        participantKey = 'participantNumber';
        break;
      }
    }
    if (!participantKey) return data;
    const newData = data.map(item => {
      if (!(participantKey in item)) return item;
      const pn = item[participantKey];
      let country;
      if (pn && pn.length >= 2 && pn.charAt(pn.length - 2).toLowerCase() === 'j') {
        country = 'japan';
      } else {
        country = 'canada';
      }
      const obj = {};
      for (const key of Object.keys(item)) {
        obj[key] = item[key];
        if (key === participantKey) {
          obj['country'] = country;
        }
      }
      return obj;
    });
    return newData;
  }

  function insertCountryToTitles(titles, data) {
    let participantKey = null;
    for (const entry of data) {
      if ('participant_number' in entry) {
        participantKey = 'participant_number';
        break;
      } else if ('Participant_number' in entry) {
        participantKey = 'Participant_number';
        break;
      } else if ('participantNumber' in entry) {
        participantKey = 'participantNumber';
        break;
      }
    }
    if (!participantKey) return titles;
    const newTitles = {};
    for (const key of Object.keys(titles)) {
      newTitles[key] = titles[key];
      if (key === participantKey) {
        newTitles['country'] = 'country';
      }
    }
    if (!('country' in newTitles)) {
      newTitles['country'] = 'country';
    }
    return newTitles;
  }

  if (document.getElementById("fetchDataButton2")) {
    document.getElementById("fetchDataButton2").addEventListener("click", async () => {
      try {
        const body = await noBodyPostData("forest-bathing/socialGameData", "GET");
        if (!body.success) {
          const err = new Error(body.message ?? "");
          throw err;
        }
        body.records = addConditionColumn(body.records);
        body.records = addCountryColumnForDownload(body.records);
        body.records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        let titles = createTitles(global.cognitive_centivizer, "socialGameData");
        titles = insertCountryToTitles(titles, body.records);
        createCSV(titles, body.records);
      } catch (e) {
        console.log(e)
      }
    });
  }

  const fetchForestCh3Button = document.getElementById('fetchForestCh3Button');
  if (fetchForestCh3Button) {
    fetchForestCh3Button.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/checkpoint3/topic", "GET");
        // sorted by createdAt
        body.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        createCSV(createTitles(global.cognitive_centivizer, "Forest Ch3 Order"), body.data, "ForestCh3.csv");
      } catch (e) {
        console.log(e)
      }
    })
  }

  const fetchSettingButton = document.getElementById('fetchSettingButton');
  if (fetchSettingButton) {
    fetchSettingButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/pre_settings", "GET");
        body.data = addConditionColumn(body.data);
        body.data = addCountryColumnForDownload(body.data);
        body.data.sort((a, b) => new Date(b.CreatedAt) - new Date(a.CreatedAt));
        let titles = createTitles(global.cognitive_centivizer, "ForestSettings");
        titles = insertCountryToTitles(titles, body.data);
        createCSV(titles, body.data, "ForestSettings.csv");
      } catch (e) {
        console.log(e);
      }
    })
  }

  const fetchTopicsButton = document.getElementById('fetchTopicsButton');
  if (fetchTopicsButton) {
    fetchTopicsButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/topics", "GET");
        body.data = addConditionColumn(body.data);
        body.data = addCountryColumnForDownload(body.data);
        body.data.sort((a, b) => new Date(b.CreatedAt) - new Date(a.CreatedAt));
        let titles = createTitles(global.cognitive_centivizer, "ForestTopics");
        titles = insertCountryToTitles(titles, body.data);
        createCSV(titles, body.data, "ForestTopics.csv");
      } catch (e) {
        console.log(e);
      }
    })
  }

  const fetchTimeButton = document.getElementById('fetchTimeButton');
  if (fetchTimeButton) {
    fetchTimeButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/read_notice", "GET");
        body.data = addConditionColumn(body.data);
        body.data = addCountryColumnForDownload(body.data);
        body.data.sort((a, b) => new Date(b.CreatedAt) - new Date(a.CreatedAt));
        let titles = createTitles(global.cognitive_centivizer, "ForestPrepareTime");
        titles = insertCountryToTitles(titles, body.data);
        createCSV(titles, body.data, "ForestPrepareTime.csv");
      } catch (e) {
        console.log(e);
      }
    })
  }

  const fetchNewQuestionnaireButton = document.getElementById('fetchNewQuestionnaireButton');
  if (fetchNewQuestionnaireButton) {
    fetchNewQuestionnaireButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest-bathing/newquestionnaire/questionnaire", "GET");
        body.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        let titles = createTitles(global.cognitive_centivizer, "ForestNewQuestionnaire");
        createCSV(titles, body.data, "ForestNewQuestionnaire.csv");
      } catch (e) {
        console.log(e);
      }
    })
  }

  const fetchCommentButton = document.getElementById('fetchCommentButton');
  if (fetchCommentButton) {
    fetchCommentButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest-bathing/newquestionnaire/comment", "GET")
        body.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        let titles = createTitles(global.cognitive_centivizer, "ForestComment");
        createCSV(titles, body.data, "ForestComment.csv");
      } catch (e) {
        console.log(e);
      }
    })
  }

  const fetchNewQuestionnaireJapanButton = document.getElementById('fetchNewQuestionnaireJapanButton');
  if (fetchNewQuestionnaireJapanButton) {
    fetchNewQuestionnaireJapanButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest-bathing/newquestionnaire/questionnaire/japan", "GET");
        // Japan tables don't have created_at field, sort by participant_number instead
        body.data.sort((a, b) => a.participant_number.localeCompare(b.participant_number));
        let titles = createTitles(global.cognitive_centivizer, "ForestNewQuestionnaireJapan");
        createCSV(titles, body.data, "ForestNewQuestionnaireJapan.csv");
      } catch (e) {
        console.log(e);
      }
    })
  }

  const fetchCommentJapanButton = document.getElementById('fetchCommentJapanButton');
  if (fetchCommentJapanButton) {
    fetchCommentJapanButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest-bathing/newquestionnaire/comment/japan", "GET")
        // Japan tables don't have created_at field, sort by participant_number instead
        body.data.sort((a, b) => a.participant_number.localeCompare(b.participant_number));
        let titles = createTitles(global.cognitive_centivizer, "ForestCommentJapan");
        createCSV(titles, body.data, "ForestCommentJapan.csv");
      } catch (e) {
        console.log(e);
      }
    })
  }

  const fetchCopiesLowCanadaButton = document.getElementById('fetchCopiesLowCanadaButton');
  if (fetchCopiesLowCanadaButton) {
    fetchCopiesLowCanadaButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/copies_low", "GET");
        body.data.sort((a, b) => {
          if (b.max_selections !== a.max_selections) {
              return b.max_selections - a.max_selections;
          }
          return a.id - b.id;
      });
        createCSV(createTitles(global.cognitive_centivizer, "ForestCopies"), body.data, "ForestCopiesLowCanada.csv");
      } catch (e) {
        console.log(e)
      }
    })
  }


  const fetchCopiesHighCanadaButton = document.getElementById('fetchCopiesHighCanadaButton');
  if (fetchCopiesHighCanadaButton) {
    fetchCopiesHighCanadaButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/copies_high", "GET");
        body.data.sort((a, b) => {
          if (b.max_selections !== a.max_selections) {
              return b.max_selections - a.max_selections;
          }
          return a.id - b.id;
      });
        createCSV(createTitles(global.cognitive_centivizer, "ForestCopies"), body.data, "ForestCopiesHighCanada.csv");
      } catch (e) {
        console.log(e)
      }
    })
  }

  const fetchCopiesLowJapanButton = document.getElementById('fetchCopiesLowJapanButton');
  if (fetchCopiesLowJapanButton) {
    fetchCopiesLowJapanButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/copies_low_jp", "GET");
        body.data.sort((a, b) => {
          if (b.max_selections !== a.max_selections) {
              return b.max_selections - a.max_selections;
          }
          return a.id - b.id;
        });
        createCSV(createTitles(global.cognitive_centivizer, "ForestCopies"), body.data, "ForestCopiesLowJapan.csv");
      } catch (e) {
        console.log(e)
      }
    })
  }

  const fetchCopiesHighJapanButton = document.getElementById('fetchCopiesHighJapanButton');
  if (fetchCopiesHighJapanButton) {
    fetchCopiesHighJapanButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/copies_high_jp", "GET");
        body.data.sort((a, b) => {
          if (b.max_selections !== a.max_selections) {
              return b.max_selections - a.max_selections;
          }
          return a.id - b.id;
        });
        createCSV(createTitles(global.cognitive_centivizer, "ForestCopies"), body.data, "ForestCopiesHighJapan.csv");
      } catch (e) {
        console.log(e)
      }
    })
  }

})

function addConditionColumn(data) {
  return data.map(item => {
    const keyName = item.participant_number !== undefined ? "participant_number" 
                  : item.Participant_number !== undefined ? "Participant_number" 
                  : null;

    if (!keyName) return item;
    const lastChar = item[keyName].slice(-1).toLowerCase();
    const condition = ["a", "b", "c", "d", "e"].includes(lastChar) ? lastChar : "";

    const entries = Object.entries(item);
    const newEntries = [];

    for (const [key, value] of entries) {
      newEntries.push([key, value]);
      if (key === keyName) {
        newEntries.push(["condition", condition]);
      }
    }

    return Object.fromEntries(newEntries);
  });
}

function displayInnerArray(data, array_type) {
  try {
    console.log("Displaying", data, array_type)
    // Create modal for adding displaying groups
    let table = createListForEntity(global['table_modal'], array_type, data, true, true, null);
    let title = array_type

    // Check if already created modal
    // Create it if not already made
    let action_modal = createModalForActions(global['table_modal'], title, table, null)


    // Check if already created modal
    if (document.getElementById(global['table_modal'])) {
      // Replace
      document.getElementById(global['table_modal'])
        .parentElement.replaceChild(action_modal, document.getElementById(global['table_modal']))
      $(`#${global['table_modal']}`).modal('show');
    } else {
      // Append new
      document.getElementById('modal-parent').appendChild(action_modal)
      $(`#${global['table_modal']}`).modal();

    }

  } catch (e) {
    console.log(e)
    // displayModalMessage('Error', 'An error occurred. Please try again later. ' + e.message);
  }
}
