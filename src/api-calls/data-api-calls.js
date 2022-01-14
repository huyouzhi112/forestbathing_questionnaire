import { API_PREFIX, postData, noBodyPostData } from './api-helper';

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
export async function uploadFile(fileType, fileName, filePath, fileContent, title, recipientUserId) {
    console.log("upload file function called")
    console.log(fileType)

    // get a signed url for upload data
    const current_time = Date.now()
    // TODO: change the file name to epau_id
    const signedURL = await getSignedUrl("PUT", filePath + fileName)

    if (signedURL) {
        console.log("signed url: ", signedURL)

      // upload file by the url
        let blobData = new Blob([fileContent], {type: fileType})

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
                userId:  localStorage.getItem("_id"),
                userFirstName: localStorage.getItem("first_name"),
                userLastName: localStorage.getItem("last_name"),
                filename: fileName,
                path: filePath,
                title: title,
                recipientUserId: recipientUserId,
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

  