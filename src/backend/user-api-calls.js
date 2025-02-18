// API url
import "../config"
const API_PREFIX = global.config.BACKEND_URL;

let token = localStorage.getItem("token");

export async function login(user_type, username, password) {
  const data = {
    username: username,
    password: password,
  };
  try {
    console.log(data);
    const resp = await postData(`toRaceWithMe/ltc/${user_type}/login`, "POST", data);
    if (resp.token) {
      ////console.log(res);
      token = "Bearer " + resp.token;
      localStorage.clear();
      localStorage.setItem("token", token);
      storeUserData(resp.user, user_type);
      storeTokenExpiration(resp.expiresInSeconds);

      // store token as shared cookie between BrainTagger Dashboard subdomain
      // and BrainTagger Basic/Premium Version subdomains
      document.cookie = `__TOKEN=${token}; domain=${
        process.env.NODE_ENV === "development"
          ? "localhost"
          : ".braintagger.com"
      }; path=/; max-age=${resp.expiresInSeconds}`;

      // let affiliationID = localStorage.getItem('affiliation_id')
      //    if (user_type == 'staffs') {
      //        const res = await noBodyPostData(`affiliations/${affiliationID}`, "GET")
      //        // Resident
      //        STAFF_PERMISSIONS.editResident = res.affiliation.permission_staff_edit_resident
      //        STAFF_PERMISSIONS.deleteResident = res.affiliation.permission_staff_delete_resident
      //        STAFF_PERMISSIONS.createResident = res.affiliation.permission_staff_create_resident
      //        // Staff
      //        STAFF_PERMISSIONS.editStaff = res.affiliation.permission_staff_edit_staff
      //        STAFF_PERMISSIONS.deleteStaff = res.affiliation.permission_staff_delete_staff
      //        STAFF_PERMISSIONS.createStaff = res.affiliation.permission_staff_create_staff
      //        // Group
      //        // getDetailedProfileGroup= false,
      //        STAFF_PERMISSIONS.editGroup = res.affiliation.permission_staff_edit_group
      //        STAFF_PERMISSIONS.deleteGroup = res.affiliation.permission_staff_delete_group
      //        STAFF_PERMISSIONS.createGroup = res.affiliation.permission_staff_create_group
      //        STAFF_PERMISSIONS.addOrDeleteMembersFromGroup = res.affiliation.permission_staff_edit_group

      //        // Linked Accounts
      //        STAFF_PERMISSIONS.editCaregiver = res.affiliation.permission_staff_edit_linked
      //        STAFF_PERMISSIONS.deleteCaregiver = res.affiliation.permission_staff_delete_linked
      //        STAFF_PERMISSIONS.createLinked_account = res.affiliation.permission_staff_create_linked
      //        STAFF_PERMISSIONS.linkOrUnlinkCaregivers = res.affiliation.permission_staff_edit_linked
      //        //console.log(STAFF_PERMISSIONS)
      //        localStorage.setItem('permissions', JSON.stringify(STAFF_PERMISSIONS))
      //    }
    }
    ////console.log(res);
    return resp;
  } catch (err) {
    throw err;
  }
}

export async function signup(user_type, user) {
  try {
    const res = await postData(`toRaceWithMe/ltc/${user_type}/signUpFlow/signup`, "POST", user);
    return res;
  } catch (err) {
    throw err;
  }
}

export async function logout() {
  console.log("logout");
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
  if (user_type == null) {
    user_type = global.EPAU;
  }
  try {
    localStorage.clear();

    document.cookie = `__TOKEN=; domain=${
      process.env.NODE_ENV === "development" ? "localhost" : ".braintagger.com"
    }; path=/; max-age=0`;

    const resp = await postData(`${user_type}/logout`, "POST", data);
    console.log("token cleared");
    return resp;
  } catch (err) {
    console.error("logout error", err);
  }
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
  localStorage.setItem("nick_name", user.nick_name);
  localStorage.setItem("phone", user.phone);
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

/** Send POST request helper function
 *
 * @param {string} url The target url
 * @param {string} method The http request (GET, POST, PUT, DELETE, etc.)
 * @param {JSON} data The json to be sent
 * @returns
 */
function postData(url = "", method, data = {}) {
  return fetch(API_PREFIX + url, {
    method: method, // *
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
    .then((response) => {
      ////console.log(response)
      if (response.status === 401 && !response.url.includes("login")) {
        alert("Authentication failed, please login again.");
        localStorage.clear();
        window.location.reload();
      }
      return response.json();
    })
    .then(handleErrors)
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
    .then((response) => {
      ////console.log(response)
      if (response.status === 401 && !response.url.includes("login")) {
        alert("Authentication failed, please login again.");
        localStorage.clear();
        window.location.reload();
      }
      return response.json();
    })
    .then(handleErrors)
    .catch((err) => {
      throw err;
    }); // parses JSON response into native JavaScript objects
}

/**
 * Returns the body if the request was a success, throws an error with informative message if not.
 * @param {JSON} body The JSON representation of the response
 * @returns The body
 */
function handleErrors(body) {
  if (!body.success) {
    throw Error(body.message);
  } else {
    return body;
  }
}

/**
 * Update some fields of the current login user
 * @param {String} user_type The user type
 * @param {Object} data Fields in backend table map to its updated value
 * @return {Object | undefined} An updated user object or undefined if there is any error
 */
export async function updateUserData(user_type, userId, data) {
  try {
    const res = await postData(`${user_type}/${userId}`, "PUT", data);
    const user = res[user_type];
    if (user) {
      storeUserData(user, user_type);
    }
    return user;
  } catch (err) {
    console.error(err);
  }
}
