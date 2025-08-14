$(document).ready(async function () {
  const viewDataButton = document.getElementById('viewDataButton')
  if (viewDataButton) {
    viewDataButton.addEventListener('click', async () => {
      let study = "";
      if (document.getElementById('viewDataButton').innerHTML.indexOf("View Forest Bathing Data") !== -1) {
        study = "ForestBathing";
      }

      let studyId = document.getElementById('studyIdText').value;
      let participantNum = "";
      let gameData = await fetchGameDataForStudy(studyId, participantNum, study == "coda" /*aka isCoda*/)
      
      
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
      //sorted by endtime
      gameData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      displayData(gameData)
    })
  }

  const viewQuizDataButton = document.getElementById('viewQuizDataButton')
  if (viewQuizDataButton) {
    viewQuizDataButton.addEventListener('click', async () => {
      let study = "";
      if (document.getElementById('viewQuizDataButton').innerHTML.indexOf("View Forest Bathing Quiz Data") !== -1) {
        study = "ForestBathingQuiz";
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
        gameData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        displayData(gameData)
      } catch (err) {
        console.error(err);
      }
    })
  }

  const viewQuestionnaireDataButton = document.getElementById('viewQuestionnaireDataButton')
  if (viewQuestionnaireDataButton) {
    viewQuestionnaireDataButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest-bathing/questionnaire", "GET");
        if (!body.success) {
          const err = new Error(body.message ?? "");
          throw err;
        }
        //sorted by createdAt
        body.records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        displayData(body.records)
      } catch (e) {
        console.log(e)
      }
    })
  }

  const viewSocialDataButton = document.getElementById('viewDataButton2')
  if (viewSocialDataButton) {
    viewSocialDataButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest-bathing/socialGameData", "GET");
        if (!body.success) {
          const err = new Error(body.message ?? "");
          throw err;
        }

        // sorted by createdAt
        body.records = addConditionColumn(body.records);
        body.records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        displayData(body.records)
        
      } catch (e) {
        console.log(e)
      }
    })
  }
  
  // add view button 
  // This button is abandoned
  const viewForestCh3Button = document.getElementById('viewForestCh3Button');
  if (viewForestCh3Button) {
    viewForestCh3Button.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/checkpoint3/topic", "GET");
        // sorted by createdAt
        body.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        displayData(body.data)
      } catch (e) {
        console.log(e)
      }
    })
  }

  const viewForestSettingsButton = document.getElementById('viewSettingButton');
  if (viewForestSettingsButton) {
    viewForestSettingsButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/pre_settings", "GET");
        body.data = addConditionColumn(body.data);
        body.data.sort((a, b) => new Date(b.CreatedAt) - new Date(a.CreatedAt));
        displayData(body.data)
      } catch (e) {
        console.log(e)
      }
    })
  }

  const viewForestTopicsButton = document.getElementById('viewTopicsButton');
  if (viewForestTopicsButton) {
    viewForestTopicsButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/topics", "GET");
        body.data = addConditionColumn(body.data);
        body.data.sort((a, b) => new Date(b.CreatedAt) - new Date(a.CreatedAt));
        displayData(body.data)
      } catch (e) {
        console.log(e)
      }
    })
  }

  const viewForestPrepareTimeButton = document.getElementById('viewTimeButton');
  if (viewForestPrepareTimeButton) {
    viewForestPrepareTimeButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/read_notice", "GET");
        body.data = addConditionColumn(body.data);
        body.data.sort((a, b) => new Date(b.CreatedAt) - new Date(a.CreatedAt));
        displayData(body.data)
      } catch (e) {
        console.log(e)
      }
    })
  }

  const viewNewQuestionnaireButton = document.getElementById('viewNewQuestionnaireButton');
  if (viewNewQuestionnaireButton) {
    viewNewQuestionnaireButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest-bathing/newquestionnaire/questionnaire", "GET");
        body.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        displayData(body.data, false)
      } catch (e) {
        console.log(e)
      }
    })
  }

  const viewCommentButton = document.getElementById('viewCommentButton');
  if (viewCommentButton) {
    viewCommentButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest-bathing/newquestionnaire/comment", "GET");
        body.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        displayData(body.data, false)
      } catch (e) {
        console.log(e)
      }
    })
  }

  const viewNewQuestionnaireJapanButton = document.getElementById('viewNewQuestionnaireJapanButton');
  if (viewNewQuestionnaireJapanButton) {
    viewNewQuestionnaireJapanButton.addEventListener('click', async () => {
      try {
        console.log('Clicking Japan questionnaire button...');
        const body = await noBodyPostData("forest-bathing/newquestionnaire/questionnaire/japan", "GET");
        console.log('Response received:', body);
        if (body && body.data) {
          // Japan tables don't have created_at field, sort by participant_number instead
          body.data.sort((a, b) => a.participant_number.localeCompare(b.participant_number));
          displayData(body.data, false)
        } else {
          console.error('No data in response:', body);
        }
      } catch (e) {
        console.error('Error in Japan questionnaire button:', e)
        alert('Error loading Japan questionnaire data: ' + e.message);
      }
    })
  }

  const viewCommentJapanButton = document.getElementById('viewCommentJapanButton');
  if (viewCommentJapanButton) {
    viewCommentJapanButton.addEventListener('click', async () => {
      try {
        console.log('Clicking Japan comment button...');
        const body = await noBodyPostData("forest-bathing/newquestionnaire/comment/japan", "GET");
        console.log('Response received:', body);
        if (body && body.data) {
          // Japan tables don't have created_at field, sort by participant_number instead
          body.data.sort((a, b) => a.participant_number.localeCompare(b.participant_number));
          displayData(body.data, false)
        } else {
          console.error('No data in response:', body);
        }
      } catch (e) {
        console.error('Error in Japan comment button:', e)
        alert('Error loading Japan comment data: ' + e.message);
      }
    })
  }

  const viewCopiesLowCanadaButton = document.getElementById('viewCopiesLowCanadaButton');
  if (viewCopiesLowCanadaButton) {
    viewCopiesLowCanadaButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/copies_low", "GET");
        body.data.sort((a, b) => {
          if (b.max_selections !== a.max_selections) {
              return b.max_selections - a.max_selections;
          }
          return a.id - b.id;
      });
        displayData(body.data)
      } catch (e) {
        console.log(e)
      }
    })
  }

  const viewCopiesHighCanadaButton = document.getElementById('viewCopiesHighCanadaButton');
  if (viewCopiesHighCanadaButton) {
    viewCopiesHighCanadaButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/copies_high", "GET");
        body.data.sort((a, b) => {
          if (b.max_selections !== a.max_selections) {
              return b.max_selections - a.max_selections;
          }
          return a.id - b.id;
      });
        displayData(body.data)
      } catch (e) {
        console.log(e)
      }
    })
  }

  const viewCopiesLowJapanButton = document.getElementById('viewCopiesLowJapanButton');
  if (viewCopiesLowJapanButton) {
    viewCopiesLowJapanButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/copies_low_jp", "GET");
        body.data.sort((a, b) => {
          if (b.max_selections !== a.max_selections) {
              return b.max_selections - a.max_selections;
          }
          return a.id - b.id;
      });
        displayData(body.data)
      } catch (e) {
        console.log(e)
      }
    })
  }

  const viewCopiesHighJapanButton = document.getElementById('viewCopiesHighJapanButton');
  if (viewCopiesHighJapanButton) {
    viewCopiesHighJapanButton.addEventListener('click', async () => {
      try {
        const body = await noBodyPostData("forest_bathing/settings/copies_high_jp", "GET");
        body.data.sort((a, b) => {
          if (b.max_selections !== a.max_selections) {
              return b.max_selections - a.max_selections;
          }
          return a.id - b.id;
      });
        displayData(body.data)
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

function displayData(gameData, showCountry = true) {
  const dataContainer = document.getElementById('viewForestContainer')
  dataContainer.innerHTML = ''

  if (gameData.length === 0) {
    dataContainer.textContent = 'No data available.';
    return;
  }

  let hasParticipantNumber = false;
  let participantKey = null;
  for (const entry of gameData) {
    if ('participant_number' in entry) {
      hasParticipantNumber = true;
      participantKey = 'participant_number';
      break;
    } else if ('Participant_number' in entry) {
      hasParticipantNumber = true;
      participantKey = 'Participant_number';
      break;
    }
  }

  if (hasParticipantNumber && showCountry) {
    gameData = gameData.map(item => {
      if (!(participantKey in item)) return item;
      const pn = item[participantKey];
      let country;
      if (pn && pn.length >= 2 && pn.charAt(pn.length - 2).toLowerCase() === 'j') {
        country = 'japan';
      } else {
        country = 'canada';
      }
      return { ...item, country };
    });
  }

  const allKeysSet = new Set();
  gameData.forEach(entry => {
    Object.keys(entry).forEach(key => allKeysSet.add(key));
  });
  if (hasParticipantNumber && showCountry && !allKeysSet.has('country')) {
    allKeysSet.add('country');
  }
  let allKeys = Array.from(allKeysSet);

  if (hasParticipantNumber && showCountry && allKeys.includes('country') && participantKey) {
    allKeys = allKeys.filter(k => k !== 'country');
    const idx = allKeys.indexOf(participantKey);
    allKeys.splice(idx + 1, 0, 'country');
  }

  const table = document.createElement('table');
  table.border = '1';

  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');

  allKeys.forEach(property => {
    const headerCell = document.createElement('th');
    headerCell.textContent = property;
    headerRow.appendChild(headerCell);
  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  gameData.forEach(entryData => {
    const row = document.createElement('tr');
    allKeys.forEach(property => {
      const cell = document.createElement('td');
      cell.textContent = entryData[property] !== undefined ? entryData[property] : '';
      if (property === 'comments') {
        cell.style.setProperty('white-space', 'nowrap');
      }
      row.appendChild(cell);
    });
    tbody.appendChild(row);
  });

  table.appendChild(tbody);
  dataContainer.appendChild(table);

  table.style.setProperty('font-size', '10px');
}
// add a function to fetch the data