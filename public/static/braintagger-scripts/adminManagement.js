$(document).ready(async function () {

    let token
    if(!localStorage.getItem('researchToken')){
        alert("Please login")
    }else{
        token = localStorage.getItem('researchToken')
        alert("You are already logged in. Remember to re-log every 100 hours!")
    }

    document.getElementById('loginButton').addEventListener('click', async () => {
        try {
            await login(document.getElementById('loginusername').value, document.getElementById('loginpassword').value, document.getElementById('logintype').value)
            // alert("Successfully Logged In")
        } catch (e) {
            console.log(e);
            alert("Unable to Login")
        }
    })

    document.getElementById('signupButton').addEventListener('click', async () => {
        try {
            await signup(document.getElementById('newusername').value, document.getElementById('newpassword').value, document.getElementById('newemail').value, document.getElementById('signuptype').value)
        } catch (e) {
            console.log(e);
            alert("Unable to Signup")
        }
    })

    // updateLeaderboard();

    // setInterval(updateLeaderboard, 5000);

    // document.getElementById('fetchLeaderboardButton').addEventListener('click', async () => {
    //     updateLeaderboard();
    // })

    // async function updateLeaderboard() {
    //     console.log("Update Leaderboard");
    //     try {
    //         let studyId = document.getElementById('studyIdText').value;
    //         if (studyId === "382cb9f9-94be-4a68-aadf-fbdc472339ae" 
    //         || studyId === "4c7c7f8e-99c7-45e2-a69e-ac9ccc5d06ea" 
    //         || studyId === "943eead2-3195-4b20-bc8e-be4fbe6db5cd") {  // Senior BrainTagger
    //             let dataCombined = await fetchDAFLeaderboardData(studyId);
    //             // console.log(dataCombined);
    //             const rowDiv = document.getElementById("rowDiv");
    //             try {
    //                 while (rowDiv.firstChild) {
    //                     rowDiv.removeChild(rowDiv.firstChild);
    //                 }
    //             } catch (error) {
    //                 console.log(error);
    //             }
    //             for (let game in dataCombined) {
    //                 displayLeaderboard(game, dataCombined[game]);
    //             }
    //         }
    //     } catch (error) {
    //         console.error(error);
    //     }
    // }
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

const signup = async function (username, password, email, path) {
    let response = await fetch(API_PREFIX + `${path}/signup`, {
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
            password: password,
            email: email
        })
    })
    const theresponse = await response.json()
    console.log(theresponse);
    if (theresponse.success) {
        alert("Signup succeeded")
    } else {
        alert("Signup failed")
    }
}

function displayLeaderboard(game, data) {
    const rowDiv = document.getElementById("rowDiv");
    const table = document.createElement("table");
    table.classList.add("table", "table-striped")
    const thead = document.createElement("thead");
    const tbody = document.createElement("tbody");
    const thRow = document.createElement("tr");
    const th1 = document.createElement("th");
    const th2 = document.createElement("th");
    th1.classList.add("col");
    th2.classList.add("col")
    th1.textContent = "ID";
    th2.textContent = "Score";
    thRow.appendChild(th1);
    thRow.appendChild(th2);
    thead.appendChild(thRow);

    data.slice(0, 100).forEach(element => {
        const tr = document.createElement("tr");
        const td1 = document.createElement("td");
        const td2 = document.createElement("td");
        td1.textContent = element["participantNumber"];
        td2.textContent = element["highestScore"];
        td1.classList.add("col");
        td2.classList.add("col");
        tr.appendChild(td1);
        tr.appendChild(td2);
        tbody.appendChild(tr);

    });
    table.appendChild(thead);
    table.appendChild(tbody);

    const tableWrapper = document.createElement('div');
    tableWrapper.classList.add('col-2');
    const tableTitle = document.createElement("h4");
    tableTitle.textContent = game;
    tableTitle.classList.add("text-center");
    tableWrapper.appendChild(tableTitle);
    tableWrapper.appendChild(table);
    if(!rowDiv.children.length){
        tableWrapper.classList.add("offset-1");
    }
    rowDiv.appendChild(tableWrapper);
}