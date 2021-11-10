import { S3Client, PutObjectCommand, ListObjectsCommand, DeleteObjectCommand, DeleteObjectsCommand } from "@aws-sdk/client-s3";

const API_PREFIX = "http://localhost:8001/api/";

let token = localStorage.getItem("token");

// return a signed url from backend
// type: "PUT" or "GET"
// key: the file path + file name
export async function getSignedUrl(type, key) {
    console.log("params", type , key)
    const request_url = "progressiveWebApp/signedUrl"
    const data = {
        urlType: type,
        key: key,
    }
    console.log(data)
    const res = await postData(request_url, "POST", data)
    if (res.success == true){
        return res.data
    } else {
        console.log("error on function get signed url")
    }
}

// upload 
export async function uploadFile(fileType, fileName, filePath, fileContent) {
    console.log("upload file function called")

    // get a signed url for upload data
    const current_time = Date.now()
    // TODO: change the file name to epau_id
    const signedURL = await getSignedUrl("PUT", filePath + fileName)

    if (signedURL) {
        console.log("signed url: ", signedURL)

    // upload file by the url
    // let blobData = new Blob([new Uint8Array(array)], {type: 'image/jpeg'})

        let fileData = new FormData();
        fileData.append('file', fileContent);

        const res = await fetch(signedURL, {
            method: 'PUT',
            body: fileData,
        })

        console.log("file data:", fileData)

        console.log("res api:", res)

        // After upload to s3 bucket, store the record of the upload to database 
        if (res.status == 200) {
            // update the database after the file upload successfully to s3
            const db_data = {
                userEmail: localStorage.getItem("email"),
                userFirstName: localStorage.getItem("first_name"),
                userLastName: localStorage.getItem("last_name"),
                filename: fileName,
                path: filePath,
                date: current_time,
                createdAt: current_time,
                updatedAt: current_time,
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


export async function getFile(id) {
    console.log("get file function called")

    // get the file information from the database
    // TODO: 
    const file_data = await postData("progressiveWebApp/fileDownloadIn", "GET", id) 

    // get a signed url for download data
    const key = file_data.filePath + file_data.fileName
    const url = getSignedUrl("GET", key)

    // download file / get file information??
    // if (url) {
    //     const res = await fetch(signedURL, {
    //         method: 'GET',
    //     })
    // }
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
async function getResidentsOfEPAU() {
    try{
        const res = await noBodyPostData(`EPAU/${localStorage.getItem("userID")}`, "GET")
        console.log(res)
        const UnitDetailsResponse = await noBodyPostData(`EPAU/${localStorage.getItem("userID")}/units`, "GET")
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
  