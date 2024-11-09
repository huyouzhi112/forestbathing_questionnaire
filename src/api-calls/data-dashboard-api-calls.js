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

// New dashboards: admin, family
export const getHomeData = async () => {
  try {
    const homeData = await noBodyPostData('toRaceWithMe/dashboard/home', 'GET');
    return homeData;
  } catch(err) {
    console.error(err);
  }
  return {};
};

export const getReportsData = async () => {
  try{
    // const reportsData = await noBodyPostData(`toRaceWithMe/dashboard/usage?period=${period}`, 'GET');
    const reportsData = await noBodyPostData(`toRaceWithMe/dashboard/usage/usageReports`, 'GET');
    return reportsData;
  } catch(err) {
    console.error(err);
  }
  return {};
};
export const getAllTimeFav = async () => {
  try{
    const allTimeFav = await noBodyPostData(`toRaceWithMe/dashboard/usage/allTimeFav`, 'GET');
    return allTimeFav;
  } catch(err) {
    console.error(err);
  }
  return {};
}
export const getStatistics = async (period, currentDate) => {
  try{
    const ISOdate = currentDate.toISOString().slice(0, 10);
    const statistics = await noBodyPostData(`toRaceWithMe/dashboard/usage/statistics?period=${period}&date=${ISOdate}`, 'GET');
    return statistics;
  } catch(err) {
    console.error(err);
  }
  return {};
}

export const getUsersList = async () => {
  try {
    const usersList = await noBodyPostData('toRaceWithMe/dashboard/users', 'GET');
    return usersList;
  } catch(err) {
    console.error(err);
  }
  return [];
};

export const getUnitsList = async () => {
  try {
    const unitsList = await noBodyPostData('toRaceWithMe/dashboard/units', 'GET');
    return unitsList;
  } catch(err) {
    console.error(err);
  }
  return [];
};

export const getUnitAvgSpeed = async (unitId, period, currentDate) => {
  try {
    const ISOdate = currentDate.toISOString().slice(0, 10);
    const unitData = await noBodyPostData(`toRaceWithMe/dashboard/units/${unitId}/average_speed?period=${period}&date=${ISOdate}`, 'GET');
    return unitData;
  } catch(err) {
    console.error(err);
  }
  return {};
};

export const getUnitMinutesPlayed = async (unitId, period, currentDate) => {
  try {
    const ISOdate = currentDate.toISOString().slice(0, 10);
    const unitData = await noBodyPostData(`toRaceWithMe/dashboard/units/${unitId}/minutes_played?period=${period}&date=${ISOdate}`, 'GET');
    return unitData;
  } catch(err) {
    console.error(err);
  }
  return {};
}

export const getUnitDistancePedalled = async (unitId, period, currentDate) => {
  try {
    const ISOdate = currentDate.toISOString().slice(0, 10);
    const unitData = await noBodyPostData(`toRaceWithMe/dashboard/units/${unitId}/distance_pedalled?period=${period}&date=${ISOdate}`, 'GET');
    return unitData;
  } catch(err) {
    console.error(err);
  }
  return {};
}

export const getUnitFavouriteVideos = async (unitId, period, currentDate) => {
  try {
    const ISOdate = currentDate.toISOString().slice(0, 10);
    const unitData = await noBodyPostData(`toRaceWithMe/dashboard/units/${unitId}/favourite_video_graph_data?period=${period}&date=${ISOdate}`, 'GET');
    return unitData;
  } catch(err) {
    console.error(err);
  }
  return {};
}

export const getUserAvgSpeed = async (userId, period, currentDate) => {
  try {
    const ISOdate = currentDate.toISOString().slice(0, 10);
    const userData = await noBodyPostData(`toRaceWithMe/dashboard/users/${userId}/average_speed?period=${period}&date=${ISOdate}`, 'GET');
    return userData;
  } catch(err) {
    console.error(err);
  }
  return {};
}

export const getUserMinutesPlayed = async (userId, period, currentDate) => {
  try {
    const ISOdate = currentDate.toISOString().slice(0, 10);
    const userData = await noBodyPostData(`toRaceWithMe/dashboard/users/${userId}/minutes_played?period=${period}&date=${ISOdate}`, 'GET');
    return userData;
  } catch(err) {
    console.error(err);
  }
  return {};
}

export const getUserDistancePedalled = async (userId, period, currentDate) => {
  try {
    const ISOdate = currentDate.toISOString().slice(0, 10);
    const userData = await noBodyPostData(`toRaceWithMe/dashboard/users/${userId}/distance_pedalled?period=${period}&date=${ISOdate}`, 'GET');
    return userData;
  } catch(err) {
    console.error(err);
  }
  return {};
}

export const getUserFavouriteVideos = async (userId, period, currentDate) => {
  try {
    const ISOdate = currentDate.toISOString().slice(0, 10);
    const userData = await noBodyPostData(`toRaceWithMe/dashboard/users/${userId}/favourite_video_graph_data?period=${period}&date=${ISOdate}`, 'GET');
    return userData;
  } catch(err) {
    console.error(err);
  }
  return {};
}
