import { API_PREFIX, noBodyPostData } from "./api-helper"

/**
 * Get the resident game data
 * @param {string} userId The current logged in user's id
 * @returns undefined if there is no data for the user otherwise the game data object
 */
export const getResidentData = async (userId) => { 
  try {
    let pathname = ""
        if(localStorage.getItem('entityType') == 'unit'){
            pathname = "unit-data"
        }else{
            pathname = "user-data"
        }
        const longID = await noBodyPostData(`physical-centivizer/${pathname}/${userId}`, "GET");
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
 * @returns undefined if there is no data otherwise the object for the 4 summary cards
 */
export const getResidentDataWithTimeFilter = async (startTime, endTime, userId) => {
  try {
    const pathname = (localStorage.getItem('entityType') == 'unit') ? 'unit-data' : 'user-data';
    const longID = await noBodyPostData(`physical-centivizer/timeFilter/${pathname}/${userId}?startTime=${startTime}&endTime=${endTime}`, 'GET');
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
 * @param {string} userId The current logged in user's id
 * @returns An array containing the info about resident's name, username, id, and also game data 
 */
export const getResidentsData = async (userId) => {
  try {
    const res = await noBodyPostData(`EPAU/${userId}`);
    console.log(res);
    const residentsData = [];
    for (const f of res.residentProfiles) {
      const residentData = (await noBodyPostData(`physical-centivizer/user-data/${f.id}`, 'GET')).userData;
      // Only include it if it has the data
      if (residentData) {
        residentsData.push({
          name: `${f.first_name} ${f.middle_name ? `${f.middle_name} ` : ''}${f.last_name}`,
          username: f.username,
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