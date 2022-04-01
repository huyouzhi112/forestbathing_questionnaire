// API url
// const API_PREFIX = 'http://localhost:8001/api/'
// const BACKEND_URL = "http//localhost:8001/"
const API_PREFIX = 'https://braintagger.com:3001/api/'
const BACKEND_URL = "https://braintagger.com:3001/"

let token = localStorage.getItem('token')
if (!token) {
    if (!window.location.pathname.includes('login.html')) {
        alert("Please login")
        location.href = '../html/login.html'
    }
}

async function login(user_type, username, password) {
    try {
        const data = {
            username: username,
            password: password
        }
        let url = user_type == 'system' ? `${user_type}/login`: `battle-ship/${user_type}/login`
        const resp = await postData(url, "POST", data);
        if (resp.token) {
            token = 'Bearer ' + resp.token;
            localStorage.setItem('token', token);
        }
        return resp
    } catch (e) {
        alert(e.message)
    }

}
function logout() {
    localStorage.clear()
    location.href = '../html/login.html'
}

async function getEquipmentTypes() {
    try {
        const response = await noBodyPostData('battle-ship/equipment/type', 'GET')
        return response
    } catch (e) {
        alert(e.message)
    }
}
async function addUnits(data) {
    try {
        const response = await postData('battle-ship/equipment', 'POST', data)
        return response
    } catch (e) {
        alert(e.message)
    }
}
async function addEquipment(data) {
    try {
        const response = await postData('battle-ship/equipment/type', 'POST', data)
        return response
    } catch (e) {
        alert(e.message)
    }
}
async function getUsers(){
    try {
        const response = await noBodyPostData('battle-ship/report/getUsers', 'GET')
        return response
    } catch (e) {
        alert(e.message)
    }
}
async function getUserData() {
    try {
        let pathname = ""
        if(localStorage.getItem('entityType') == global.battleShipUser){
            pathname = "user-data"
        }
        const longID = await noBodyPostData(`battle-ship/report/${pathname}/${localStorage.getItem("longUserID")}`, "GET");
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
async function getLeaderBoard(data) {
    try {
        const response = await postData(`battle-ship/leader-board`, "POST",{...data});
        return response
    } catch (e) {
        alert(e.message)
    }
}
async function getLeaderBoardFilters() {
    try {
        const response = await noBodyPostData(`battle-ship/leader-board/get-filters`, "GET");
        return response
    } catch (e) {
        alert(e.message)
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

