// Common used for all other api calls
import { BACKEND_URL as API_PREFIX } from "../config";

/* send request helper */
export function postData(url = "", method, data = {}) {
  return fetch(API_PREFIX + url, {
    method: method, 
    mode: "cors", 
    cache: "no-cache", 
    credentials: "same-origin", 
    headers: {
      "Content-Type": "application/json",
      Authorization: localStorage.getItem('token'),
    },
    redirect: "follow", 
    referrer: "no-referrer", 
    body: JSON.stringify(data), 
  })
    .then((response) => {

      if (!response.ok && response.status === 401 && !response.url.includes('login')) {
        console.log(response.url)
        clearStorage();
        window.location.reload();
        throw Error("Unauthorized");
      }

      return response.json();
    })
    .then(handleErrors)
    .catch((err) => {
      throw err;
    }); 
}

export function noBodyPostData(url = '', method) {
  try {
      return fetch(API_PREFIX + url, {
          method: method, // *GET, POST, PUT, DELETE, etc.
          mode: 'cors', // no-cors, cors, *same-origin
          cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
          credentials: 'same-origin', // include, *same-origin, omit
          headers: {
              'Content-Type': 'application/json',
              'Authorization': localStorage.getItem('token')

              // 'Content-Type': 'application/x-www-form-urlencoded',
          },
          redirect: 'follow', // manual, *follow, error
          referrer: 'no-referrer', // no-referrer, *client
          //   body: JSON.stringify(data), // body data type must match "Content-Type" header
      })
          .then(response => {
              if (!response.ok && response.status === 401 && !response.url.includes('login')) {
                console.log(response.url)
                clearStorage();
                window.location.reload();
                throw Error("Unauthorized");
              }
              ////console.log(response)
              return response.json()
          })
          .then(handleErrors)

          .catch(err => {
              throw err;
          })  // parses JSON response into native JavaScript objects 
  } catch (e) {
      throw e
  }

}

function handleErrors(response) {
  if (!response.success) {
    throw Error(response.message);
  }
  return response;
}

function createCSV(titles, data) {
  let csvString = ''
  for (let title in titles) {
      csvString += titles[title] + ','

  }
  csvString += "\n"
  let result = createCSVFromCompleteArray(titles, data)
  // console.log(result)
  csvString += result

  let blob = new Blob([csvString], { type: "text/plain;charset=utf-8" })
  return blob
}

/* 
    Array who's values' keys don't change
*/
function createCSVFromCompleteArray(titles, data) {
  titles = Object.keys(titles);
  result = ""
  for (const row of data) {
      for (const key of titles) {
          // need to do this incase there's a comma
          let field = String(row[key])
          if (field.includes(',')) {
              // Do this to escape the commas and quotes
              field = field.replace(/"/g, '')
              field = "\"" + field + "\""
          }
          result += field + ',';
      }
      result += "\n";
  }
  return result
}


/**
 * 
 * @param {string} startTime The start time of the report
 * @param {string} endTime The end time of the report
 * @param {string} userType The user type pathname i.e. unit-data or user-data
 * @param {string} userId The user id
 */
export async function downloadCSV(startTime, endTime, userType, userId) {
  try {
    const res = await noBodyPostData(`physical-centivizer/report/${userType}/${userId}?startTime=${startTime}&endTime=${endTime}`, "GET");
    if (res.report.length !== 0) {
      let titles = {};
      let report = res.report;
      Object.keys(report[0]).forEach((title) => titles[title] = title)
      return createCSV(titles, report)
    } else {
      alert("No data found.");
    }
  } catch (err) {
    console.error(err);
    alert(err.message);
  }
}

/**
 * Clear the local storage except for the __CLAIM_RESIDENT_TOKEN
 */
export function clearStorage() {
  const claimResidentToken = localStorage.getItem("__CLAIM_RESIDENT_TOKEN");
  localStorage.clear();
  if (claimResidentToken) {
    localStorage.setItem("__CLAIM_RESIDENT_TOKEN", claimResidentToken);
  }
}