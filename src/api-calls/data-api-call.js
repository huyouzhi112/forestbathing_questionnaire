import { S3Client, PutObjectCommand, ListObjectsCommand, DeleteObjectCommand, DeleteObjectsCommand } from "@aws-sdk/client-s3";

const API_PREFIX = "http://localhost:8001/api/";

let token = localStorage.getItem("token");

// return a signed url from backend
export default async function getSignedUrl(type, key) {
    const request_url = API_PREFIX + "progressiveWebApp/signedUrl"
    const res = await fetch(request_url, {
        method: "GET",
        body: {
            urlType: "PUT",
            key = key,
        }
    })
    if (res.status == 200) {
        console.log("get the signed url from backend")
        return res.data
    } else {
        // TODO: handle get signed url fail
        console.log("get signed url fail")
    }
}

// upload 
export default function uploadFile(fileType, fileName, filePath, fileContent) {
    console.log("upload file function called")

    // get a signed url for upload data
    const signedURL = await getSignedUrl("PUT", filePath + fileName)

    if (signedURL) {

    // upload file by the url
    // let blobData = new Blob([new Uint8Array(array)], {type: 'image/jpeg'})
    let blobData = new Blob([new Uint8Array(fileContent)], {type: fileType})

    const res = await fetch(signedURL, {
        method: 'PUT',
        body: blobData,
    })

    console.log(res)
    if (res.status == 200) {
        // update the database after the file upload successfully to s3
        const db_data = {
            userEmail: localStorage.getItem("email"),
            userFirstName: localStorage.getItem("first_name"),
            userLastName: localStorage.getItem("last_name"),
            filename: fileName,
            path: filePath,
            date: new Date(),
        };
        const response = await postData("progressiveWebApp/fileUploadDbUpdate", "POST", db_data);

        if (response.status == 200) {
            console.log("upload file successful")
        } else {
            // handle upload file record to db fail
        }
    }else {
        // TODO: handle upload fail
        console.log("upload file to s3 bucket fail.")
    }
}
}

export default function getFile(id) {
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

function handleErrors(response) {
    if (!response.ok) {
      throw Error(response.statusText);
    }
    return response;
  }