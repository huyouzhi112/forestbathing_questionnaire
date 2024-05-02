import React, { useEffect } from "react";
import { Table } from "react-bootstrap";
import "./Profile.css";
import { useLocation } from "react-router-dom";
import { postData } from "../api-calls/api-helper";

const useQuery = () => {
  return new URLSearchParams(useLocation().search);
}


const ViewButton = ({ id, type, setSelectedResident, history }) => {
  return (
    <button className="view-button" onClick={() => {
      setSelectedResident({ userId: id, userType: type });
      setTimeout(() => {
        history.push('/video-conferencing-call/dashboard/data')
      }, 0)
    }}>
      View
    </button>
  )
}


const Profile = ({ residentList, setSelectedResident, history }) => {

  const query = useQuery();

  const unitDataList = residentList.filter(r => r.type === "unit");

  useEffect(() => {

    const claimResidentToken = query.get('token') ? query.get('token') : localStorage.getItem("__CLAIM_RESIDENT_TOKEN");

    if (claimResidentToken) {
      postData("signup-resident/accept-request-for-ownership", "POST", { ResidentEPAUToken: claimResidentToken })
      .then(res => {
        alert(res.message);
      })
      .catch(err => {
        alert(`Error: ${err.message}`);
      })
      .finally(() => {
        // Clear the __CLAIM_RESIDENT_TOKEN
        localStorage.removeItem("__CLAIM_RESIDENT_TOKEN");
        window.history.replaceState(null, null, window.location.pathname);
        location.reload();
      })
    }
  }, []);

  return (
    <div className="profile-wrapper">
      <div className="profile-content">
        <h3 className="title">Resident Profiles</h3>
        <Table striped hover>
          <thead>
            <tr>
              <th>Resident ID</th>
              <th>Username</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {residentList.filter(r => r.type !== "unit").map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.username}</td>
                <td>{<ViewButton id={r.id} type='user-data' setSelectedResident={setSelectedResident} history={history} />}</td> 
              </tr>
            ))}
          </tbody>
        </Table>
        {unitDataList.length > 0 && 
          <React.Fragment>
            <h3 className="title">Unit Profiles</h3>
            <Table striped hover>
              <thead>
                <tr>
                  <th>Unit ID</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {residentList.filter(r => r.type === "unit").map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{<ViewButton id={u.id} type='unit-data' setSelectedResident={setSelectedResident} history={history} />}</td> 
                  </tr>
                ))}
              </tbody>
            </Table>
          </React.Fragment>
        }
      </div>
    </div>
  )
};

export default Profile;