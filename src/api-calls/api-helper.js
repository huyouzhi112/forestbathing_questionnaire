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
        localStorage.clear();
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
                localStorage.clear();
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