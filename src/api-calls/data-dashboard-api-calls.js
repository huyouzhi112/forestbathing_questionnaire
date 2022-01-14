import { API_PREFIX, noBodyPostData } from "./api-helper"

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