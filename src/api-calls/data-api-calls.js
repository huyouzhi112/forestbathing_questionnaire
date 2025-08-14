import { postData, noBodyPostData, noBodyPostDataForResearch } from './api-helper';
import "../config"
const API_PREFIX = global.config.BACKEND_URL;

let token = localStorage.getItem("token");

export async function SendMessage(data) {
  const request_url = "progressiveWebApp/message"
  try {
    const res = await postData(request_url, "POST", data)
    return res
  } catch (err) {
    console.log(err)
  }
}

// return a signed url from backend
// type: "PUT" or "GET"
// key: the file path + file name
export async function getSignedUrl(type, key) {
  const request_url = "progressiveWebApp/signedUrl"
  const data = {
    urlType: type,
    key: key,
  }
  const res = await postData(request_url, "POST", data)
  if (res.success == true) {
    return res.data
  } else {
    console.log("error on function get signed url")
  }
}

export async function loginResearch(username, password){
  try{
      const response = await fetch(API_PREFIX + `cognitiveresearcher/login`, {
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

export async function fetchGameDataForStudy(studyId, participantNum, isCoda){
  try{
      var response;
      
      // Handle special studyIds first, regardless of participantNum
      if (studyId.trim() === "brainme_word_game_data") {
          // Brain-Me Word Detailed Data - use cognitive-centivizer endpoint
          response = await noBodyPostDataForResearch(`cognitive-centivizer/braintagger/brainme-word/detailed-data`,"GET")
          return response.studies
      } else if (studyId.trim() === "mie242_2025_demographics") {
          // MIE242 2025 Demographics
          response = await noBodyPostDataForResearch(`cognitive-centivizer/braintagger/mie242-2025/demographics`,"GET")
          return response.studies
      } else if (studyId.trim().includes("mie242")) {
          // MIE242 2024
          response = await noBodyPostDataForResearch(`cognitive-centivizer/braintagger/mie242/demographics`,"GET")
          return response.studies
      } else if (studyId.trim() === "ipAddress") {
          // Senior Ip Address
          response = await noBodyPostDataForResearch(`cognitive-centivizer/braintagger/seniorIpAddress`,"GET")
          return response.results
      }
      
      // Handle regular cases
      if (isCoda) { //The route for coda
          response = await noBodyPostDataForResearch(`cognitiveresearcher/study/${studyId}/coda`,"GET")
      }
      else if (participantNum == "") { //The route for all other studies
          response = await noBodyPostDataForResearch(`cognitiveresearcher/study/${studyId}`,"GET")
      } else {
          response = await noBodyPostDataForResearch(`cognitiveresearcher/study/${studyId}/participant/${participantNum}`,"GET")
      }
      return response.sessions
  }catch(e){
      throw e
  }
}

export async function fetchGameDataForHAM(studyId){
  try{
      console.log(studyId);
      var response = await noBodyPostDataForResearch(`cognitiveresearcher/study/ham/${studyId}`,"GET");
      return response.sessions
  }catch(e){
      throw e
  }
}

export async function fetchGameScoreDataForStudy(studyId){
  try{
      // Check if selected option is demographics data (no score data available)
      if (studyId.trim() === "mie242_demographics" || studyId.trim() === "mie242_2025_demographics") {
        alert("No score data available for demographics. Please use 'Fetch Data' button to get demographic information.");
        throw new Error("No score data available for demographics");
      }

      var response;
      // Add Brain-Me Word support while keeping original functionality
      if (studyId.trim() === "brainme_word_game_data") {
          response = await noBodyPostDataForResearch(`cognitive-centivizer/braintagger/brainme-word/scores`,"GET")
          return response.data
      } else {
          // Keep original functionality for all other study types
          response = await noBodyPostDataForResearch(`cognitiveresearcher/study/${studyId}/score`,"GET")
          return response.sessions
      }
  }catch(e){
      throw e
  }
}

// upload 
export async function uploadFile(fileType, fileName, filePath, fileContent, title, recipientUserId, recipientUnitId) {

  // get a signed url for upload data
  const current_time = Date.now()
  // TODO: change the file name to epau_id
  const signedURL = await getSignedUrl("PUT", filePath + fileName)

  if (signedURL) {

    let blobData;
    // upload file by the url
    if (fileType == "audio/mp3") {
      blobData = fileContent
    } else {
      blobData = new Blob([fileContent], { type: fileType })
    }

    const res = await fetch(signedURL, {
      method: 'PUT',
      body: blobData,
    })

    // After upload to s3 bucket, store the record of the upload to database 
    if (res.status == 200) {
      // update the database after the file upload successfully to s3
      const db_data = {
        userEmail: localStorage.getItem("email"),
        userFirstName: localStorage.getItem("first_name"),
        userLastName: localStorage.getItem("last_name"),
        userType: localStorage.getItem("user_type"),
        recipientUserId: recipientUserId,
        recipientUnitId: recipientUnitId,
        filename: fileName,
        path: filePath,
        title: title,
        date: current_time,
      }
      const response = await postData("progressiveWebApp/fileUploadDbUpdate", "POST", db_data);

      if (response.success) {
        console.log("upload file successful")
        return true
      } else {
        // handle upload file record to db fail
        console.log("database upload fail")
        return false
      }
    } else {
      // TODO: handle upload fail
      console.log("upload file to s3 bucket fail.")
      return false
    }
  }
}

/**
 * Use regex to get the message type with given response content type
 * @param {String} contentType The response content type, i.e. image/jpeg, audio/ogg, video/mp4, fetch from S3 signed url
 * @returns The type of the file according to the content type
 */
// Get the message type from file name using Regular Expression with filename
function getMessageType(contentType) {
  if (/^image/.test(contentType)) {
    return 'Photo'
  } else if (/^audio/.test(contentType)) {
    return 'Sound'
  } else if (/^video/.test(contentType)) {
    return 'Video'
  } else {
    console.error(`Undefined content type: ${contentType}`);
    return null
  }
}

export async function loadChatHistory(unitId, userId) {
  // find the history we would like to load from mysql database
  let chatHistory = []

  try {
    // fetch media record from database
    const res = await fetch(`${API_PREFIX}progressiveWebApp/data?${userId ? "userId=" + userId : "userId="}&${unitId ? "unitId=" + unitId : "unitId="}`, {
      method: 'GET',
      mode: 'cors',
    })
    const data = (await res.json()).data
    console.log(data)

    for (let i = 0; i < data.length; i++) {
      const record = data[i]

      if (record.type) {
        chatHistory.push({
          id: record.id,
          message: record.message,
          sendFrom: `${record.userFirstName} ${record.userLastName}`,
          type: record.type,
          sendAt: new Date(record.createdAt),
          isNew: record.isNew
        })
      } else {
        const fileData = {
          id: record.id,
          title: record.title,
          type: null,
          sendAt: new Date(record.createdAt),
          sentFrom: `${record.userFirstName} ${record.userLastName}`,
          path: record.path,
          filename: record.filename,
          mediaSource: null,
          isNew: record.isNew
        };
        chatHistory.push(fileData)
      }
    }
  } catch (err) {
    alert(err)
  }

  // get signed url for each file 
  for (let i = 0; i < chatHistory.length; i++) {
    // image, video, audio has to be loaded from s3 bucket
    if (chatHistory[i].type === null && chatHistory[i].mediaSource === null) {
      try {
        // get signed url 
        const signedURL = await getSignedUrl("GET", chatHistory[i].path + chatHistory[i].filename)
        chatHistory[i].mediaSource = signedURL

        const res = await fetch(signedURL);
        // get it's content type
        const contentType = res.headers.get("content-type");
        chatHistory[i].type = getMessageType(contentType);

        res.blob()
          .then(blob => {
            const blobUrl = URL.createObjectURL(blob);
            chatHistory[i].mediaSource = blobUrl;
          })
          .catch(err => console.error(err));
      } catch {
        console.log(`error loading ${chatHistory.filename}`)
      }
    }
  }

  chatHistory.sort((a, b) => a.sendAt - b.sendAt)
  return chatHistory
}

// get all residents of EPAU
export async function getResidents(userType) {
  try {
    if (userType === "admin") {
      const res = await noBodyPostData(`${userType}/${localStorage.getItem("_id")}/residents`, "GET");
      return {
        residentProfiles: res.residentProfiles,
        unitDetails: res.unitDetails
      }
    }
    // EPAU
    const res = await noBodyPostData(`${userType}/${localStorage.getItem("_id")}`, "GET")
    const UnitDetailsResponse = await noBodyPostData(`${userType}/${localStorage.getItem("_id")}/units`, "GET")
    return {
      residentProfiles: res.residentProfiles,
      unitDetails: UnitDetailsResponse.unitDetails
    };
  } catch (e) {
    alert(e.message)
    return {};
  }
}

