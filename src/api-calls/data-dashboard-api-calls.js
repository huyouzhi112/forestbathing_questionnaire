import { noBodyPostData } from "./api-helper"

/**
 * Get the resident game data
 * @param {string} userId The current logged in user's id
 * @param {"user-data" | "unit-data"} userType Current login user type
 * @returns undefined if there is no data for the user otherwise the game data object
 */
export const getResidentData = async (userId, userType) => { 
  try {
    if (!userId || !userType) {
      alert("Please select a resident first");
      return;
    }
    const longID = await noBodyPostData(`physical-centivizer/${userType}/${userId}`, "GET");
    if(!longID.userData){
      alert("User does not have any data");
    }
    else{
      return longID.userData;
    }
  } catch (err) {
    alert(err);
  }
}

/**
 * 
 * @param {string} startTime The start time (inclusive) to filter the data for the top 4 summary cards. Empty string means no startTime   
 * @param {string} endTime The end time (exclusive) to filter the data for the top 4 summary cards. Empty string means no endTime
 * @param {string} userId The current logged in user's id
 * @param {"user-data" | "unit-data"} userType Current login user type
 * @returns undefined if there is no data otherwise the object for the 4 summary cards
 */
export const getResidentDataWithTimeFilter = async (startTime, endTime, userId, userType) => {
  try {
    const longID = await noBodyPostData(`physical-centivizer/timeFilter/${userType}/${userId}?startTime=${startTime}&endTime=${endTime}`, 'GET');
    if (!longID.userData) {
      alert(longID.message);
    } else {
      return longID.userData;
    }
  } catch (err) {
    alert(err);
  }
};

/**
 * Get the data of residents of current user
 * @param {string} userId The current selected user id
 * @param {list} residentList A list of objects which contain fields: id, type, and optional username
 * @returns An array containing the info about resident's name, id, and also game data 
 */
export const getResidentsData = async (userId, residentList) => {
  try {
    const residentsData = [];
    for (const f of residentList) {
      if (f.id === userId) {
        continue;
      }
      const residentData = (await noBodyPostData(`physical-centivizer/${f.type === 'unit' ? 'unit-data' : 'user-data'}/${f.id}`, 'GET')).userData;
      // Only include it if it has the data
      if (residentData) {
        residentsData.push({
          name: f.username ? f.username : f.id, // if no username then we will use the id instead
          data: residentData,
          id: f.id
        })
      }
    }
    return residentsData
  } catch (err) {
    console.error(err);
  }
  return [];
}