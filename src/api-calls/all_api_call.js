
// API url
// const API_PREFIX = 'http://localhost:8000/api/'
const API_PREFIX = 'https://braintagger.com:3001/api/'
const BACKEND_URL = "https://braintagger.com:3001"
// const BACKEND_URL = "http://localhost:8000"
// Prefixes
const ADMINS = global.admin;
const STAFFS = global.staff;
const RESIDENTS = global.resident;
const LINKED_ACCOUNTS = 'linked_accounts'
const GROUPS = 'groups'
const AFFILIATIONS = 'affiliations'

let token = localStorage.getItem('token');

const METERS_TRAVELLED_PER_PEDAL = 5
async function getOnlineStatus(user_type, userId){
   try {
       const res = await noBodyPostData(`video-streaming/online-status/${user_type}/${userId}`, "GET");
       return res.online;
   } catch (err) {
       throw err
   }
}
async function fetchUser2RaceWithMeSessionsData(user_type, userId){
   try {
       console.log(user_type)
       const res = await noBodyPostData(`to-race-with-me/user/${user_type}/${userId}`, "GET");
       res.game_sessions.forEach((g)=>{
           g.map = g.gameVideoName
           g.datetime =new Date( g.start_time)
           g.end_time = new Date( g.finish_time)
           g.distanceTravelled = g.total_num_pedals * METERS_TRAVELLED_PER_PEDAL
           g.totalMinutesRode = (new Date(g.finish_time) - new Date(g.start_time))/(1000*60)
       })
       return res.game_sessions;
   } catch (err) {
       throw err
   }
}
async function getPhysicalCentivizerVideosNames(){
   try {
       const res = await noBodyPostData(`game-videos`, "GET");
       let maps  = []
       res.videos.forEach((v)=>{
           maps.push(v.name)
       })
       return maps;
   } catch (err) {
       throw err
   }
}
async function unlinkTwo(caregiverid, residentid) {
   try {
       const res = await noBodyPostData(`linked_accounts/remove/${caregiverid}/${residentid}`, "PUT");
       ////console.log(res);
       return res;
   } catch (err) {
       throw err
   }
}
async function removeOneFromGroup(user_type, userid, groupid) {
   try {
       if (user_type == 'staffs' || user_type == global.resident) {
           const res = await noBodyPostData(`groups/${groupid}/${user_type}/${userid}`, "DELETE");
           ////console.log(res);
           return res;
       } else {
           ////console.log('remove one from group failed')
       }

   } catch (err) {
       throw err
   }
}
async function linkResWithCaregiver(caregiverid, residentid) {
   try {
       const reqBody = {
           resident_id: residentid,
           linked_account_id: caregiverid
       }
       const res = await postData(`linked_accounts/link-user-resident`, "POST", reqBody);
       ////console.log(res);
       return res;
   } catch (err) {
       throw err
   }
}
async function getLinkedAccounts(userid, user_type) {
   try {
       if (user_type == global.resident) {
           const res = await noBodyPostData(`residents/${userid}`, "GET")
           return res.resident.linkedAccounts;
       } else if (user_type == 'linked_accounts') {
           const res = await noBodyPostData(`linked_accounts/${userid}`, "GET")
           return res.linked_account.residents;
       }

   } catch (err) {
       throw err
   }
}
async function getAssociatedGroups(userid, user_type) {
   try {
       const res = await noBodyPostData(`groups/associated_groups/${userid}/${user_type}`, "GET");
       ////console.log(res);
       return res;
   } catch (err) {
       throw err
   }
}
async function getResidentsWithinGroup(groupid) {
   try {
       const res = await noBodyPostData(`groups/${groupid}`, "GET");

       return res;
   } catch (err) {
       throw err
   }
}
async function getStaffsWithinGroup(groupid) {
   try {
       const res = await noBodyPostData(`groups/${groupid}`, "GET");
       return res

   } catch (err) {
       throw err
   }
}
async function getAllResidentsUnderStaff(staffid) {
   try {
       const res = await noBodyPostData(`groups/staff_in_charge/${staffid}/residents`, "GET");
       ////console.log(res);
       return res;
   } catch (err) {
       throw err
   }
}
async function getAffiliation() {
   let affiliationID = localStorage.getItem('affiliation_id')
   const res = await noBodyPostData(`affiliations/${affiliationID}`, "GET")
   return res.affiliation
}
async function editAffiliationPermissions(permissions) {
   let affiliationID = localStorage.getItem('affiliation_id')
   const res = await postData(`affiliations/${affiliationID}`, "PUT", permissions)
   return res
}
async function login(user_type, username, password) {
   const data = {
       username: username,
       password: password
   }
   try {
       const resp = await postData(`${user_type}/login`, "POST", data);
       if (resp.token) {
           ////console.log(res);
           token = 'Bearer ' + resp.token;
           localStorage.clear();
           localStorage.setItem('token', token);
           storeUserData(resp.user, user_type);
           storeTokenExpiration(resp.expiresInSeconds)
           let affiliationID = localStorage.getItem('affiliation_id')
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
       return resp
   } catch (err) {
       throw err;
   }
}
function storeTokenExpiration(seconds){
   localStorage.setItem("token_expiration_datetime",new Date(Date.now() + seconds*1000) )
}
//NEW: In-progress logout method
async function logout() {
   let user_type = localStorage.getItem('user_type');
   let user_id = localStorage.getItem('_id');
   let data = {};

   //check if there is user information in the local storage before sending a request with user_id
   if (!(user_id === null)){
       data = {
           id: user_id
       };
   }

   //if there is no user type, redirect to EPAU so that the appropriate error message can appear
   if (user_type == null){
       user_type = global.EPAU;
   }
   try {
       const resp = await postData(`${user_type}/logout`, "POST", data);
       
       localStorage.clear();
       
       return resp
   } catch (err) {
       throw err;
   }
}
async function getAllAdmins() {
   try {
       const res = await noBodyPostData(`admins/`, "GET");
       return res
   } catch (err) {
       throw err;
   }
}
async function getAllAffiliations() {
   try {
       const res = await noBodyPostData(`affiliations/`, "GET");
       return res
   } catch (err) {
       throw err;
   }
}
async function getWithinAffiliationAll(user_type) {
   try {
       const affiliation_id = localStorage.getItem('affiliation_id');
       const res = await noBodyPostData(`affiliations/${affiliation_id}/${user_type}/`, "GET");
       return res
   } catch (err) {
       throw err;
   }
}
async function getSpecific(user_type, id) {
   try {
       if (user_type == 'groupsUserWithin') {
           user_type = 'groups'
       }
       const res = await noBodyPostData(`${user_type}/${id}`, "GET");
       return res
   } catch (err) {
       throw err;
   }
}
async function findAllByName(inputString){
   let newString = inputString.split(' ').join('_');
   try {
       let res = await noBodyPostData(`search/search-by-name/${newString}`, 'GET');
       return res;

   } catch (err) {
       throw err;
   }
}

async function postUser(user_type, user) {
   try {
       const res = await postData(`${user_type}/signup`, "POST", user);
       return res;
   } catch (err) {
       throw err
   }
}

async function postGroup(group) {
   try {
       const res = await postData(`groups/`, "POST", group);
       return res;
   } catch (err) {
       throw err
   }
}
async function editUser(user_type, userid, newuser) {
   try {
       const res = await postData(`${user_type}/${userid}`, "PUT", newuser);
       return res;
   } catch (err) {
       throw err
   }
}

async function addNewAdmin(user) {
   try {
       const affiliation_id = localStorage.getItem('affiliation_id')
       const res = await postData(`affiliations/${affiliation_id}/admins`, "POST", user);
       return res
   } catch (err) {
       throw err;
   }
}
async function addToGroup(user_type, groupid, userid) {
   try {
       const res = await noBodyPostData(`groups/${groupid}/${user_type}/${userid}`, "PUT");
       return res
   } catch (err) {
       throw err;
   }
}

async function sendFriendRequest(requester_type, requester_id, person) {
   try {
       const res = await postData(
           `friends/${requester_type}/${requester_id}/${person.user_type}/${person.id}`, "POST", {});
       //console.log(res);
       return res;

   } catch (err) {
       throw err;
   }
}

async function deleteFriend(requester_type, requester_id, person) {
   try {
       const res = await postData(
           `friends/${requester_type}/${requester_id}/${person.user_type}/${person.id}`, "DELETE", {});
       //console.log(res);
       return res;

   } catch (err) {
       throw err;
   }
}

async function acceptFriendRequest(requester_type, requester_id, person) {
   try {
       const res = await postData(
           `friends/${requester_type}/${requester_id}/${person.user_type}/${person.id}/accept`, "PUT", {});
       //console.log(res);
       return res;

   } catch (err) {
       throw err;
   }
}

async function rejectFriendRequest(requester_type, requester_id, person) {
   try {
       const res = await postData(
           `friends/${requester_type}/${requester_id}/${person.user_type}/${person.id}/reject`, "PUT", {});
       //console.log(res);
       return res;

   } catch (err) {
       throw err;
   }
}

async function revokeFriendRequest(requester_type, requester_id, person) {
   try {
       const res = await postData(
           `friends/${requester_type}/${requester_id}/${person.user_type}/${person.id}/revoke`, "PUT", {});
       //console.log(res);
       return res;

   } catch (err) {
       throw err;
   }
}

async function updateProfile(profile_type, profile_id, profile_data) {
   try {
       const res = await postData(`${profile_type}/${profile_id}`, "PUT", profile_data);
       //console.log(res);
       return res;

   } catch (err) {
       throw err;
   }
}

async function getUnreadNotifications() {
   let user_type = localStorage.getItem('user_type');
   let user_id = localStorage.getItem('_id');
   try {
       const res = await noBodyPostData(`notifications/get-all-unread-for/${user_type}/${user_id}`, 'GET');
       //console.log(res);
       return res;
   } catch (error) {
       throw (error);
   }
}

async function getAllNotifications() {
   let user_type = localStorage.getItem('user_type');
   let user_id = localStorage.getItem('_id');
   try {
       const res = await noBodyPostData(`notifications/get-all-for/${user_type}/${user_id}`, 'GET');
       //console.log(res);
       return res;
   } catch (error) {
       throw (error);
   }
}

async function markNotificationAsRead(notif_id) {
   try {
       const res = await noBodyPostData(`notifications/mark-as-read/${notif_id}`, 'PUT');
       //console.log(res);
       return res;
   } catch (error) {
       throw (error);
   }
}


async function getPhotoMeta(photoId, imgHTMLId) {  
   try{
       const res = await noBodyPostData("media/photos/" + photoId,"GET")
       return res.imageMeta
   }catch(e){
       throw e
   }
}

async function uploadPhotoAndUpdateProfilePicture(fileInputId, userId, user_type){
   try{
       if(!document.getElementById(fileInputId).files[0]){
           return
       }
       let res = await uploadMedia(fileInputId, "Profile Picture","Profile Picture",new Date().toISOString(), userId, user_type)
       //console.log(res)
       let nextRes = await updateProfilePicture(res.mediaId,userId, user_type)
       return nextRes
   }catch(e){
       throw e
       //console.log(e)
   }

}
async function uploadMedia(fileInputId, title,description, dateTaken, userId, user_type) {
   try {

       const fData = new FormData()
       fData.append("fileUpload", document.getElementById(fileInputId).files[0])
       fData.append("title", title)
       fData.append("description", description)
       fData.append("dateTaken", dateTaken)
       fData.append("newPrivacyPolicy", "private")
       let route = `media/upload-media/${user_type}/${userId}/`
       let res = await fetch(API_PREFIX + route, {
           method: 'POST', // *GET, POST, PUT, DELETE, etc.
           mode: 'cors', // no-cors, cors, *same-origin
           cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
           credentials: 'same-origin', // include, *same-origin, omit
           headers: {
               // 'Content-Type': 'multipart/form-data',
               'Authorization': token
               // 'Content-Type': 'application/x-www-form-urlencoded',
           },
           redirect: 'follow', // manual, *follow, error
           referrer: 'no-referrer', // no-referrer, *client
           body: fData
           /* {
               image:document.getElementById('fileinput').files[0],
               title:"Ryan",
               description:"hello"
           } */
       })
       res = await res.json()
       //console.log(res)
       return res
   } catch (e) {
       throw e
       //console.log(e)
   }


}

async function sendMediaToFriend(media_type, mediaId,user_type,userId, friend_type,friendId){
   try { 
       let route = `media/send-media/${user_type}/${userId}/${friend_type}/${friendId}/${media_type}/${mediaId}`
       let res = await noBodyPostData(route,"POST")
       return res
   } catch (e) {
       throw e
   }
}
async function updateProfilePicture(photoId, userId, user_type) {
   try {
       let route = `media/update-profile-picture/${user_type}/${userId}/${photoId}`
       let res = await noBodyPostData(route,"PUT")
       return res
   } catch (e) {
       throw e
   }
}
async function getMediaUploadedByUser(user_type, userId) {
   try {
       let route = `media/get-all-media-uploaded-by/${user_type}/${userId}`
       let res = await noBodyPostData(route,"GET")
       return res
   } catch (e) {
       throw e
   }
}
async function getMediaReceivedByUser(user_type, userId)  {
   try {
       let route = `media/get-all-media-sent-to/${user_type}/${userId}`
       let res = await noBodyPostData(route,"GET")
       return res
   } catch (e) {
       throw e
   }
}
function storeUserData(user, user_type) {
   ////console.log(user);
   // General properties
   localStorage.setItem('_id', user.id);
   localStorage.setItem('user_type', user_type);
   localStorage.setItem('first_name', user.first_name);
   localStorage.setItem('last_name', user.last_name);
   localStorage.setItem('email', user.email);
   localStorage.setItem('affiliation_id', user.affiliationId);
   localStorage.setItem('profilePictureURL', user.profilePicture)
   if (user_type === global.admin) {
       // localStorage.setItem('original_admin', user.original_admin);
   }
   else if (user_type === global.staff) {
       localStorage.setItem('group_ids', JSON.stringify(user.group_ids))
   }
   else if (user_type === global.resident) {
       localStorage.setItem('group_ids', JSON.stringify(user.group_ids))
       localStorage.setItem('linked_account_ids', JSON.stringify(user.linked_account_ids))
   }
   else if (user_type === 'linked_accounts') {
       localStorage.setItem('linked_account_ids', JSON.stringify(user.linked_account_ids))
   }
   else {
       ////console.log('Error, did not sign in with normal account')
   }
}
function postData(url = '', method, data = {}) {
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
}

function noBodyPostData(url = '', method) {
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
}

function handleErrors(response) {
   if (!response.ok) {
       throw Error(response.statusText);
   }
   return response;
}

