import React, { useEffect, useState } from "react";
import { getResidentsOfEPAU } from "../api-calls/data-api-calls";
import { Table } from "react-bootstrap";
import "./Profile.css";


const ViewButton = ({ id }) => {
  return (
    <button className="view-button" onClick={() => console.log(`Click with id ${id}`)}>
      View
    </button>
  )
}


const Profile = ({ }) => {

  const [residentData, setResidentData] = useState([]);
  const [unitData, setUnitData] = useState([]);

  useEffect(() => {
    getResidentsOfEPAU()
    .then(data => {
      if (data.residentProfiles) {
        const lst = [];
        data.residentProfiles.forEach(resident => {
          lst.push({
            id: resident.id,
            type: resident.user_type,
            username: resident.username
          });
        });
        setResidentData(lst);
      }
      if (data.unitDetails) {
        const lst = [];
        data.unitDetails.forEach(unit => {
          lst.push({
            id: unit.id,
            type: 'unit'
          });
        });
        setUnitData(lst);
      }
    })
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
            {residentData.map(r => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.username}</td>
                <td>{<ViewButton id={r.id} />}</td> 
              </tr>
            ))}
          </tbody>
        </Table>
        <h3 className="title">Unit Profiles</h3>
        <Table striped hover>
          <thead>
            <tr>
              <th>Unit ID</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {unitData.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{<ViewButton id={u.id} />}</td> 
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  )
};

export default Profile;