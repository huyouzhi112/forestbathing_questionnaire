$(document).ready(async function () {

    let token
    if(!localStorage.getItem('researchToken')){
        alert("Please login")
    }else{
        token = localStorage.getItem('researchToken')
        alert("You are already logged in. Remember to re-log every 100 hours!")
    }

    fetchLocations();

    document.getElementById('loginButton').addEventListener('click', async () => {
        try {
            await login(document.getElementById('loginusername').value, document.getElementById('loginpassword').value, document.getElementById('logintype').value)
            // alert("Successfully Logged In")
        } catch (e) {
            console.log(e);
            alert("Unable to Login")
        }
    })

    document.getElementById('fetchDataButton').addEventListener('click', async () => {
        try {
            await fetch2rwmData(document.getElementById("dataType").value, document.getElementById("unit").value, document.getElementById("locationSelect").value, document.getElementById("startDate").value, document.getElementById("endDate").value);
        } catch (e) {
            console.log(e);
            alert("Unable to Fetch Data")
        }
    })
})

const login = async function (username, password, path) {
    let response = await fetch(API_PREFIX + `${path}/login`, {
        method: 'POST', // *GET, POST, PUT, DELETE, etc.
        mode: 'cors', // no-cors, cors, *same-origin
        cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
        credentials: 'same-origin', // include, *same-origin, omit
        headers: {
            'Content-Type': 'application/json',
            // 'Authorization': token
            // 'Content-Type': 'application/x-www-form-urlencoded',
        },
        redirect: 'follow', // manual, *follow, error
        referrer: 'no-referrer', // no-referrer, *client,
        body: JSON.stringify({
            username: username,
            password: password
        })
    })
    const theresponse = await response.json()
    console.log(theresponse);
    if (theresponse.success) {
        token = "Bearer " + theresponse.token
        localStorage.setItem("researchToken",token)
        alert("You have logged in.")
    } else {
        alert("Login failed")
    }
}

const fetch2rwmData = async function (dataType, unit, locationId, startDate, endDate) {
    let response = await fetch(API_PREFIX + `toRaceWithMeInternal/game-data/${startDate}/${endDate}?` + new URLSearchParams({unitId: unit ? unit : "", locationId: locationId, detailedVersion: parseInt(dataType)}), {
        method: 'GET', // *GET, POST, PUT, DELETE, etc.
        mode: 'cors', // no-cors, cors, *same-origin
        cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
        credentials: 'same-origin', // include, *same-origin, omit
        headers: {
            'Content-Type': 'application/json',
            'Authorization': localStorage.getItem('researchToken'),
            // 'Content-Type': 'application/x-www-form-urlencoded',
        },
        redirect: 'follow', // manual, *follow, error
        referrer: 'no-referrer', // no-referrer, *client,
    })
    const theresponse = await response.json()
    console.log(theresponse);
    if (theresponse.success) {
        if (dataType === "0") {
            createCSV(createTitles2rwm(dataType), theresponse.gameData);
        } else if (dataType === "1") {
            createCSV(createTitles2rwm(dataType), theresponse.gameData);
        } else {
            alert("Incorrect Data Type");
        }
    } else {
        alert("Fetch Data Failed")
    }
}

const fetchLocations = async function () {
    let response = await fetch(API_PREFIX + `toRaceWithMeInternal/get-locations`, {
        method: 'GET', // *GET, POST, PUT, DELETE, etc.
        mode: 'cors', // no-cors, cors, *same-origin
        cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
        credentials: 'same-origin', // include, *same-origin, omit
        headers: {
            'Content-Type': 'application/json',
            'Authorization': localStorage.getItem('researchToken'),
            // 'Content-Type': 'application/x-www-form-urlencoded',
        },
        redirect: 'follow', // manual, *follow, error
        referrer: 'no-referrer', // no-referrer, *client,
    })
    const theresponse = await response.json()
    console.log(theresponse);
    if (theresponse.success) {
        const locationSelect = document.getElementById("locationSelect");
        theresponse.locations.forEach((location) => {
            const option = document.createElement("option");
            option.value = location.location_id;
            option.text = location.acronym;
            locationSelect.appendChild(option);
        });
    } else {
        alert("Fetch Locations Failed")
    }
}

const createTitles2rwm = function (dataType) {
    if (dataType === "0") {
        return {
            ip_address: "IP Address",
            start_time: "Start Time",
            end_time: "End Time",
            unit_id: "Unit ID",
            user_id: "User ID",
            video_title: "Video Title",
            pedals: "Pedals",
            time_pedaling: "Time Pedaling",
            total_time: "Total Time",
            pedals_per_min: "Pedals Per Min",
            distance: "Distance",
            started_but_not_ended: "Start But Not Ended",
            createdAt: "Created At",
            updatedAt: "Updated At",
            video_playthrough: "Video Playthrough",
        }
    } else if (dataType === "1"){
        return {
            unit_id: "Unit ID",
            user_id: "User ID",
            timestamp: "Timestamp",
            ip_address: "IP Address",
            session_starts: "Session Starts",
            session_ends: "Seesion Ends",
            video_title: "Video Title",
            video_starts: "Video Starts",
            video_ends: "video Ends",
            pedals: "Pedals",
            vidcon_starts: "Vidcon Starts",
            vidcon_ends: "Vidcon Ends",
            button_presses: "Button Presses",
            button_locations: "Button Locations",
            extra_players_unit_ids: "Extra Players Unit IDs",
            videos_options: "Videos Options",
            extra_players_joined: "Extra Players Joined",
            extra_players_left: "Extra Players Left",
            unit_timestamp: "Unit Timestamp",
            video_finishes: "Video Finished",
            version: "Version",
        }
    } else {
        return {};
    }
}