import "../config"
const API_PREFIX = global.config.BACKEND_URL;

let token = localStorage.getItem("token");

export async function SendMessage(data) {
  const request_url = "progressiveWebApp/message"
  try {
    console.log("send message data", data)
    const res = await postData(request_url, "POST", data)
    if (!res.success) {
      alert("send message fail")
    }
  } catch (err){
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
    if (res.success == true){
        return res.data
    } else {
        console.log("error on function get signed url")
    }
}

// upload 
export async function uploadFile(fileType, fileName, filePath, fileContent, title, recipientUserId, recipientUnitId) {
    console.log("upload file function called")
    console.log(fileType)

    // get a signed url for upload data
    const current_time = Date.now()
    // TODO: change the file name to epau_id
    const signedURL = await getSignedUrl("PUT", filePath + fileName)

    if (signedURL) {
        console.log("signed url: ", signedURL)

      let blobData;
      // upload file by the url
      if (fileType == "audio/mp3") {
        console.log("upload audio")
        blobData = fileContent
      } else {
        blobData = new Blob([fileContent], {type: fileType})
      }

        const res = await fetch(signedURL, {
            method: 'PUT',
            body: blobData,
        })

        // console.log("file data:", fileData)

        console.log("res api:", res)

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
 * Use regex to get the mime type with given filename
 * @param {String} filename The file name 
 * @returns The type of the file according to the filename extension
 */
// Get the mime type from file name using Regular Expression with filename
function getMimeType(filename) {
  if (/.(jpg|jpeg|png|gif)$/.test(filename)) {
    return 'Photo'
  } else if (/.(flac|mp3|webm|wav|wma|aac|ogg|aiff)$/.test(filename)) {
    return 'Sound'
  } else if (/.(flv|avi|mp4|3gp|mov|qt|avchd)$/.test(filename)) {
    return 'Video'
  } else {
    return null
  }
}

export async function loadChatHistory(unitId, userId) {
  // find the history we would like to load from mysql database
  let chatHistory = []

  try {

    // fetch media record from database
    const res = await fetch(`${API_PREFIX}progressiveWebApp/data?${userId ? "userId="+userId : "userId="}&${unitId ? "unitId="+unitId : "unitId="}`, {
      method: 'GET',
      mode: 'cors',
    })
    const data = (await res.json()).data

    for (let i = 0; i < data.length; i++) {
      const record = data[i]
      
      if (record.type) {
        chatHistory.push({
          id: record.id,
          message: record.message,
          sendFrom: `${record.userFirstName} ${record.userLastName}`,
          type: record.type,
          sendAt: new Date(record.createdAt)
        })
      } else {
        const fileType = getMimeType(record.filename)
        const fileData = {
          id: record.id,
          title: record.title,
          type: fileType, 
          sendAt: new Date(record.createdAt),
          sentFrom: `${record.userFirstName} ${record.userLastName}`,
          path: record.path,
          filename: record.filename,
          mediaSource: null
        };
        if (fileType) {
          chatHistory.push(fileData)
        } else {
          console.log(`Invalid file type ${fileType}`)
        }
      }
    }
  } catch (err) {
    alert(err)
  }
  console.log('chatHistory: ', chatHistory)

  // get signed url for each file 
  for (let i = 0; i < chatHistory.length; i++) {
      // image, video, audio has to be loaded from s3 bucket
      if (chatHistory[i].type !== "Text" && chatHistory[i].mediaSource === null) {
        try {
        // get signed url 
        const signedURL = await getSignedUrl("GET", chatHistory[i].path + chatHistory[i].filename)
        chatHistory[i].mediaSource = signedURL

        // load file from s3 bucket with signed url
        fetch(signedURL)
         .then(res => res.blob({type: 'audio/mp3'}))
         .then(blob => {
            const blobUrl = URL.createObjectURL(blob)
            chatHistory[i].mediaSource = blobUrl
            console.log(chatHistory[i])
          })
         .catch(err => console.log(err))
      } catch {
        console.log(`error loading ${chatHistory.filename}`)
      }
    }
  }

  chatHistory.sort((a, b) => a.sendAt - b.sendAt)
  return chatHistory
}

/* send request helper */
function postData(url = "", method, data = {}) {
    return fetch(API_PREFIX + url, {
      method: method, 
      mode: "cors", 
      cache: "no-cache", 
      credentials: "same-origin", 
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      redirect: "follow", 
      referrer: "no-referrer", 
      body: JSON.stringify(data), 
    })
      .then(handleErrors)
  
      .then((response) => {
        return response.json();
      })
      .catch((err) => {
        throw err;
      }); 
}

// get residents of EPAU
export async function getResidentsOfEPAU() {
    try{
        const res = await noBodyPostData(`EPAU/${localStorage.getItem("_id")}`, "GET")
        const UnitDetailsResponse = await noBodyPostData(`EPAU/${localStorage.getItem("_id")}/units`, "GET")
        return {residentProfiles : res.residentProfiles,
            unitDetails : UnitDetailsResponse.unitDetails
        };
    }catch(e){
        alert(e.message)
        return {};
    }
}

function noBodyPostData(url = "", method) {
    return fetch(API_PREFIX + url, {
      method: method, // *GET, POST, PUT, DELETE, etc.
      mode: "cors", // no-cors, cors, *same-origin
      cache: "no-cache", // *default, no-cache, reload, force-cache, only-if-cached
      credentials: "same-origin", // include, *same-origin, omit
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
  
        // 'Content-Type': 'application/x-www-form-urlencoded',
      },
      redirect: "follow", // manual, *follow, error
      referrer: "no-referrer", // no-referrer, *client
      //   body: JSON.stringify(data), // body data type must match "Content-Type" header
    })
      .then(handleErrors)
  
      .then((response) => {
        ////console.log(response)
        return response.json();
      })
      .catch((err) => {
        throw err;
      }); // parses JSON response into native JavaScript objects
  }
  
  function handleErrors(response) {
    if (!response.ok) {
      throw Error(response.statusText);
    }
    return response;
  }
  