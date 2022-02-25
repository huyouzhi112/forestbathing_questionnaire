import React, { useState, useEffect } from "react";
import { Table } from "react-bootstrap";
import "./Profile.css";


const ViewButton = ({ id, type, setSelectedResident, history }) => {
  return (
    <button className="view-button" onClick={() => {
      setSelectedResident({ userId: id, userType: type });
      setTimeout(() => {
        history.push('/dashboard/data')
      }, 0)
    }}>
      View
    </button>
  )
}


const Profile = ({ residentList, setSelectedResident, history }) => {

  const unitDataList = residentList.filter(r => r.type === "unit");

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