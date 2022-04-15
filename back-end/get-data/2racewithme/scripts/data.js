// API url
const API_PREFIX = global.API_PREFIX;
const BACKEND_URL = global.BACKEND_URL;

let token = localStorage.getItem('token')
if (!token) {
    if (window.location.pathname.includes('gameData.html')) {
        alert("Please login");
        // We don't want to redirect to the dashboardLogin page since we have the login option on the current page
    } else if(!window.location.pathname.includes('dashboardLogin.html')){
        alert("Please login")
        location.href = '../html/dashboardLogin.html'
    }
}

async function downloadCSV(startTime, endTime) {
    try {
        const pathname = getDataPathname();
        const response = await noBodyPostData(`physical-centivizer/report/${pathname}/${localStorage.getItem("longUserID")}?startTime=${startTime}&endTime=${endTime}`, "GET");
        if (response.report.length != 0) {
            // let titles = {}, 
            // let videos = response.report;
            // Object.keys(report[0]).forEach((title) => titles[title] = title)
            let blob = new Blob([response.report], { type: "text/plain;charset=utf-8" });
            return blob;
        }
        else
            alert("No data found.")
    } catch (e) {
        alert(e.message);
    }


}
async function getResidentDataWithTimeFilter(startTime = '', endTime = '') {
    try {
        const pathname = getDataPathname();
        const longID = await noBodyPostData(`physical-centivizer/timeFilter/${pathname}/${localStorage.getItem("longUserID")}?startTime=${startTime}&endTime=${endTime}`, "GET");
        if (!longID.userData) {
            // Either no data or invalid date
            alert(longID.message);
        } else {
            return longID.userData;
        }
    } catch (e) {
        alert(e.message);
    }
}

/**
 * Get's the path value for the current entity's type.
 * @returns String pathname of data type
 */
function getDataPathname() {
    let pathname = ""
    if(localStorage.getItem('entityType') == 'unit'){
        pathname = "unit-data"
    }else if(localStorage.getItem('entityType') == 'admin'){
        pathname = "admin-data";
    } else {
        pathname = "user-data";
    }
    return pathname
}

async function getResidentData() {
    try {
        let pathname = getDataPathname();
        const longID = await noBodyPostData(`physical-centivizer/${pathname}/${localStorage.getItem("longUserID")}`, "GET");
        if(!longID.userData){
            alert("User Does not have any data")
        }
        else{
            return longID.userData;
        }
    } catch (e) {
        alert(e.message)
    }
}

async function login(user_type, username, password) {
    try {
        const data = {
            username: username,
            password: password
        }
        const resp = await postData(`${user_type}/login`, "POST", data);
        if (resp.token) {
            token = 'Bearer ' + resp.token;
            localStorage.setItem('token', token);

        }
        alert("Successfully logged in!")
        return resp
    } catch (e) {
        alert(e.message)
    }

}
async function getResidentsOfAdmin() {
    try{
        const res = await noBodyPostData(`admin/${localStorage.getItem("userID")}/residents`, "GET")
        console.log(res)
        return { residentProfiles : res.residentProfiles,
            unitDetails : res.unitDetails,
            adminDetails : [{id : localStorage.getItem("userID")}]
        };
    }catch(e){
        alert(e.message)
        return {};
    }
}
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
async function getEPAUs(){
    const res = await noBodyPostData(`system/get-all-epaus`, "GET");
    console.log(res)
    return res.EPAUs;
}
async function getAffiliations() {
    const res = await noBodyPostData(`system/get-all-affiliations`, "GET");
    return res.affiliations;
}
async function createAffiliation(affiliation) {
    const res = await postData(`affiliation`, "POST", affiliation);
    return res.message;
}
async function createAdmin(admin) {
    const res = await postData(`admin/signup`, "POST", admin);
    return res.message;
}
async function createResident(resident) {
    const res = await postData(`signup-resident/signup`, "POST", resident);
    return res.message;
}
async function createEPAU(epau) {
    const res = await postData(`EPAU/signup`, "POST", epau);
    return res.message;
}
async function getPhysicalUnits() {
    const res = await noBodyPostData(`physical-units`, "GET");
    return res.units;
}
async function createPhysicalUnit() {
    const res = await noBodyPostData(`physical-units`, "POST");
    return res.unit;
}
async function deletePhysicalUnit(physicalUnitId) {
    const res = await noBodyPostData(`physical-units/${physicalUnitId}`, "DELETE");
    return res.message;
}
async function rentOutPhysicalUnit(unitId, renter_type, renterId) {
    const res = await noBodyPostData(`physical-units/rent/${unitId}/${renter_type}/${renterId}`, "PUT");
    return res.message;
}
async function postRegisterUnit(data) {
    return await postData(`physical-units/register`, "POST", data);
}
async function registerUnit(email, phone, unitId) {
    let message = ""
    try {
        const res = await postRegisterUnit({ email, phone, unitId })
        message = res.message
    } catch (error) {
        message = String(error).split('/n')[0];
    }
    alert(message)
    return message;
}
async function signUp(username, password, first_name, last_name, email, phone, unitId, user_type) {
    let message = ""
    try {
        const userData = { username, password, first_name, last_name, email }
        console.log(userData)
        if (user_type === "EPAU") {
            await createEPAU(userData)
        }
        else if (user_type === "admin") {
            await createAdmin(userData)
        }
        await login(user_type, username, password)
        await postRegisterUnit({ email, phone, unitId })
        message = "User created and unit linked successfully"
    }
    catch (error) {
        message = String(error).split('/n')[0];
    }
    alert(message)
}

async function downloadData() {
    try {
        const response = await noBodyPostData('physical-centivizer/game-data', "GET")
        const gameData = response.gameData
        console.log("data :", response)
        if (gameData.length != 0) {
            let titles = {}
            Object.keys(gameData[0]).forEach((title) => titles[title] = title)
            createCSV(titles, gameData)
        }
        else {
            alert("No related data found!")
        }
    }
    catch (error) {
        alert(error);
        console.log("error :", error)
    }
}

function postData(url = '', method, data = {}) {
    try {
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
    } catch (e) {
        // console.log(e)
        throw e
    }

}
function noBodyPostData(url = '', method) {
    try {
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
            //   body: JSON.stringify(data), // body data type must match "Content-Type" header
        }).then(handleErrors)

            .then(response => {
                ////console.log(response)
                return response.json()
            })
            .catch(err => {
                throw err;
            })  // parses JSON response into native JavaScript objects 
    } catch (e) {
        throw e
    }

}
function handleErrors(response) {
    try {
        if (!response.ok) {
            throw Error(response.statusText);
        }
        return response;
    } catch (e) {
        throw e
    }

}

