// API url
import "../config"
const API_PREFIX = global.config.BACKEND_URL;

let token = localStorage.getItem("token");

export async function login(user_type, username, password) {
  console.log(global, API_PREFIX)
  console.log("login", user_type)
  const data = {
    username: username,
    password: password,
  };
  try {
    console.log(user_type, data)
    const resp = await postData(`${user_type}/login`, "POST", data);
    if (resp.token) {
      token = "Bearer " + resp.token;
      localStorage.clear();
      localStorage.setItem("token", token);
      storeUserData(resp.user, user_type);
      storeTokenExpiration(resp.expiresInSeconds);
    }
    return resp;
  } catch (err) {
    console.log(err)
    throw err;
  }
}

export async function signup(user_type, user) {
  try {
    const res = await postData(`${user_type}/signup`, "POST", user);
    return res;
  } catch (err) {
    throw err;
  }
}

export async function logout() {
  let user_type = localStorage.getItem("user_type");
  let user_id = localStorage.getItem("_id");
  let data = {};

  //check if there is user information in the local storage before sending a request with user_id
  if (!(user_id === null)) {
    data = {
      id: user_id,
    };
  }

  //if there is no user type, redirect to EPAU so that the appropriate error message can appear
  if (user_type === null) {
    user_type = global.EPAU;
  }
  try {
    const resp = await postData(`${user_type}/logout`, "POST", data);
    return resp;
  } catch (err) {
    console.error('logout error', err);
  }
  localStorage.clear();
}

/* Authentication helper */
function storeUserData(user, user_type) {
  ////console.log(user);
  // General properties
  localStorage.setItem("_id", user.id);
  localStorage.setItem("user_type", user_type);
  localStorage.setItem("first_name", user.first_name);
  localStorage.setItem("last_name", user.last_name);
  localStorage.setItem("email", user.email);
  localStorage.setItem("affiliation_id", user.affiliationId);
  localStorage.setItem("profilePictureURL", user.profilePicture);
  if (user_type === global.admin) {
    // localStorage.setItem('original_admin', user.original_admin);
  } else if (user_type === global.staff) {
    localStorage.setItem("group_ids", JSON.stringify(user.group_ids));
  } else if (user_type === global.resident) {
    localStorage.setItem("group_ids", JSON.stringify(user.group_ids));
    localStorage.setItem(
      "linked_account_ids",
      JSON.stringify(user.linked_account_ids)
    );
  } else if (user_type === "linked_accounts") {
    localStorage.setItem(
      "linked_account_ids",
      JSON.stringify(user.linked_account_ids)
    );
  } else {
    ////console.log('Error, did not sign in with normal account')
  }
}

function storeTokenExpiration(seconds) {
  localStorage.setItem(
    "token_expiration_datetime",
    new Date(Date.now() + seconds * 1000)
  );
}

/* send request helper */
function postData(url = "", method, data = {}) {
  console.log("post data:", API_PREFIX + url)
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
    body: JSON.stringify(data), // body data type must match "Content-Type" header
  })
    .then(handleErrors)

    .then((response) => {
      ////console.log(response)
      return response.json();
    })
    .catch((err) => {
      ////console.log(err, 'saodfj');
      throw err;
    }); // parses JSON response into native JavaScript objects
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
