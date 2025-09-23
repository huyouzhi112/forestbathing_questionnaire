// Can't use .env variables here I don't think

global = {
     cognitiveresearcher:"cognitiveresearcher",
     game_data_list:"game_data_list",
     cognitive_centivizer:"cognitive_centivizer",
     misses:"misses",
     trials:"trials",
     interactions:"interactions",
     table_modal:"table_modal"
 }
 // Prefixes
let token = localStorage.getItem('researchToken');
if(!localStorage.getItem('researchToken')){
    alert("Please login")
}else{
    token = localStorage.getItem('researchToken')
    alert("You are already logged in. Remember to re-log every 100 hours!")
}
async function fetchGameDataForStudy(studyId, participantNum, isCoda, queryParams={}){
    console.log(studyId);
    try{
        var response;
        if (isCoda) { //The route for coda
            response = await noBodyPostData(`${global.cognitiveresearcher}/study/${studyId}/coda`,"GET", queryParams)
        }
        else if (participantNum == "") { //The route for all other studies
            hamIds = ["ddccd217-63e5-4b16-ab76-0cc09a714941"]
            if (studyId === "ddccd217-63e5-4b16-ab76-0cc09a714941") { // fetch ham data
                response = await noBodyPostData(`${global.cognitiveresearcher}/study/ham/${studyId}`,"GET", queryParams);
            } 
            else if (studyId.trim().includes("Demographics")) { //2023_Agewell_Conference_Demographics
                studyId = studyId.trim().split('_')[1];
                const url = `cognitive-centivizer/braintagger/agewell/demographics/${studyId}`;
                response = await noBodyPostData(url,"GET", queryParams)
                return response.studies
            }
            else if (studyId.trim() === "brainme_word_game_data") { // Brain-Me Word Detailed Data
                const url = `cognitive-centivizer/braintagger/brainme-word/detailed-data`;
                response = await noBodyPostData(url,"GET", queryParams)
                return response.studies
            }
            else if (studyId.trim() === "tagme_only_game_data") { // Tag-Me Only Detailed Data
                const url = `cognitive-centivizer/braintagger/tagme-only/detailed-data`;
                response = await noBodyPostData(url,"GET", queryParams)
                return response.studies
            }
            else if (studyId.trim() === "mie242_2025_demographics") { // MIE242 2025 Demographics
                const url = `cognitive-centivizer/braintagger/mie242-2025/demographics`;
                response = await noBodyPostData(url,"GET", queryParams)
                return response.studies
            }
            else if (studyId.trim() === "mie242_demographics_reuse_2024") { // MIE242 2025
                const url = `cognitive-centivizer/braintagger/mie242/demographics/2025`;
                response = await noBodyPostData(url,"GET", queryParams)
                return response.studies
            }
            else if (studyId.trim().includes("mie242")) { // MIE242 2024
                const url = `cognitive-centivizer/braintagger/mie242/demographics`;
                response = await noBodyPostData(url,"GET", queryParams)
                return response.studies
            }
            else if (studyId.trim() === "ipAddress") { // Senior Ip Address
                const url = `cognitive-centivizer/braintagger/seniorIpAddress`;
                response = await noBodyPostData(url,"GET", queryParams)
                return response.results
            } else { // other types
                response = await noBodyPostData(`${global.cognitiveresearcher}/study/${studyId}`,"GET", queryParams)
            }
        } else {
            response = await noBodyPostData(`${global.cognitiveresearcher}/study/${studyId}/participant/${participantNum}`,"GET", queryParams)
        }
        return response.sessions
    }catch(e){
        throw e
    }
}
// async function fetchGameDataForHAM(studyId){
//     try{
//         // console.log(studyId);
//         var response = await noBodyPostData(`${global.cognitiveresearcher}/study/ham/${studyId}`,"GET");
//         return response.sessions
//     }catch(e){
//         throw e
//     }
// }

async function fetchGameScoreDataForStudy(studyId){
    try{
        var response;
        // Add Brain-Me Word support while keeping original functionality
        if (studyId.trim() === "brainme_word_game_data") {
            const url = `cognitive-centivizer/braintagger/brainme-word/scores`;
            response = await noBodyPostData(url,"GET")
            return response.data
        }
        else if (studyId.trim() === "tagme_only_game_data") { 
                const url = `cognitive-centivizer/braintagger/tagme-only/scores`;
                response = await noBodyPostData(url,"GET");
                return response.data
        }
        else {
            // Keep original functionality for all other study types
            response = await noBodyPostData(`${global.cognitiveresearcher}/study/${studyId}/score`,"GET")
            return response.sessions
        }
    }catch(e){
        throw e
    }
}

async function fetchDAFLeaderboardData(studyId){
    try{
        var response;
        response = await noBodyPostData(`${global.cognitiveresearcher}/study/${studyId}/dafleaderboard`,"GET")
        return response.sessions
    }catch(e){
        throw e
    }
}

async function login(username, password){
    try{
        const response = await fetch(API_PREFIX + `${global.cognitiveresearcher}/login`, {
            method: "POST", // *GET, POST, PUT, DELETE, etc.
            mode: 'cors', // no-cors, cors, *same-origin
            cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
            credentials: 'same-origin', // include, *same-origin, omit
            headers: {
                'Content-Type': 'application/json',
                // 'Authorization': token
                // 'Content-Type': 'application/x-www-form-urlencoded',
            },
            redirect: 'follow', // manual, *follow, error
            referrer: 'no-referrer', // no-referrer, *client
            body: JSON.stringify({
                username:username,
                password:password
            }), // body data type must match "Content-Type" header
        })
            .then(handleErrors)
    
            .then(response => {
                ////console.log(response)
                return response.json()
            })
        token = 'Bearer ' + response.token;
        localStorage.clear();
        localStorage.setItem('researchToken', token);
    }catch(e){
        throw e
    }
}
function postData(url = '', method, data = {}) {
    return fetch(API_PREFIX + url, {
        method: method, // *GET, POST, PUT, DELETE, etc.
        mode: 'cors', // no-cors, cors, *same-origin
        cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
        credentials: 'same-origin', // include, *same-origin, omit
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token
            // 'Content-Type': 'application/x-www-form-urlencoded',
        },
        redirect: 'follow', // manual, *follow, error
        referrer: 'no-referrer', // no-referrer, *client
        body: JSON.stringify(data), // body data type must match "Content-Type" header
    })
        .then(handleErrors)

        .then(response => {
            ////console.log(response)
            return response.json()
        })
        .catch(err => {
            ////console.log(err, 'saodfj');
            throw err;
        })  // parses JSON response into native JavaScript objects 
}
function noBodyPostData(url = '', method, queryParams={}) {
  const urlWithParams = new URL(API_PREFIX + url);
  Object.entries(queryParams).forEach(([key, value]) => {
    urlWithParams.searchParams.append(key, value);
  });
    return fetch(urlWithParams, {
        method: method, // *GET, POST, PUT, DELETE, etc.
        mode: 'cors', // no-cors, cors, *same-origin
        cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
        credentials: 'same-origin', // include, *same-origin, omit
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token

            // 'Content-Type': 'application/x-www-form-urlencoded',
        },
        redirect: 'follow', // manual, *follow, error
        referrer: 'no-referrer', // no-referrer, *client
        //   body: JSON.stringify(data), // body data type must match "Content-Type" header
    }).then(handleErrors)

        .then(response => {
            ////console.log(response)
            return response.json()
        })
        .catch(err => {
            throw err;
        })  // parses JSON response into native JavaScript objects 
}
function handleErrors(response) {
    if (!response.ok) {
        throw Error(response.statusText);
    }
    return response;
}

