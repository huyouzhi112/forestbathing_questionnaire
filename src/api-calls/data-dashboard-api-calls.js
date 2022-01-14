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
            alert("User Does not have any data");
        }
        else{
            return longID.userData;
        }
  } catch (err) {
    alert(err);
  }
}