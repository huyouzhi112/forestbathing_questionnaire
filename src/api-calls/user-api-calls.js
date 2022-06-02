// API url
import "../config"
const API_PREFIX = global.config.BACKEND_URL;
const { postData, clearStorage } = require("./api-helper");


let token = localStorage.getItem("token");

export async function login(user_type, username, password) {
  console.log(global, API_PREFIX)
  const data = {
    username: username,
    password: password,
  };
  try {
    const resp = await postData(`${user_type}/login`, "POST", data);
    if (resp.token) {
      token = "Bearer " + resp.token;
      clearStorage();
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

export async function inviteRegister(user) {
  try {
    const res = await postData(`signup-admin/invite`, "POST", user);
    return res;
  } catch (err) {
    throw err;
  }
}

export async function vertifyToken(data) {
  try {
    const res = await postData(`signup-admin/vertify`, "POST", data);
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
  localStorage.clear();
  try {
    const resp = await postData(`${user_type}/logout`, "POST", data);
    return resp;
  } catch (err) {
    console.error('logout error', err);
  }
}

/* Authentication helper */
function storeUserData(user, user_type) {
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
