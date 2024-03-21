import React, { useState, useEffect } from 'react';
import getCountries from '../../../public/static/countries';

export default function EditUnit(props) {
    const [unitId, setUnitId] = useState("");
    const [locationId, setLocationId] = useState("");
    const [ipAddress, setIpAddress] = useState("");
    const [softwareVersion, setSoftwareVersion] = useState("");
    const [unitType, setUnitType] = useState("");
    const [privacyCategory, setPrivacyCategory] = useState("");
    const [unitArr, setUnitArr] = useState([]);
    const [locArr, setLocArr] = useState([]);

    async function getUnits() {
        try {
            const response = await fetch(global.config.BACKEND_URL + "units", {
                method: 'GET',
                mode: 'cors',
                cache: 'no-cache',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': props.token,
                },
                redirect: 'follow',
                referrer: 'no-referrer'
            });
            const responseJson = await response.json();
            setUnitArr(responseJson.units);
        } catch (e) {
            console.log(e);
        }
    }

    async function getLocations() {
        try {
            const response = await fetch(global.config.BACKEND_URL + "getLocations", {
                method: 'GET',
                mode: 'cors',
                cache: 'no-cache',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': props.token,
                },
                redirect: 'follow',
                referrer: 'no-referrer'
            });
            const responseJson = await response.json();
            setLocArr(responseJson.locations);
        } catch (e) {
            console.log(e);
        }
    }

    useEffect(() => {
        getUnits();
        getLocations();
    }, []);

    const editUnit = async (event) => {
        event.preventDefault();
        const result = {
            locationId,
            ipAddress,
            softwareVersion,
            unitType,
            privacyCategory
        };

        if (!unitId) {
            alert("Please choose a unit to edit");
            return;
        }

        try {
            const response = await fetch(global.config.BACKEND_URL + "unit/" + unitId, {
                method: 'PUT',
                mode: 'cors',
                cache: 'no-cache',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': props.token,
                },
                redirect: 'follow',
                referrer: 'no-referrer',
                body: JSON.stringify(result)
            });
            const responseJson = await response.json();
            if (responseJson.success) {
                alert(responseJson.message);
                getUnits();
            } else {
                alert(responseJson.message);
            }
        } catch (e) {
            alert("Unit could not be edited");
        }
    };

    const deleteUnit = async (event) => {
        event.preventDefault();
        if (!unitId) {
            alert("Please choose a unit to delete");
            return;
        }

        try {
            const response = await fetch(global.config.BACKEND_URL + "unit/" + unitId, {
                method: 'DELETE',
                mode: 'cors',
                cache: 'no-cache',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': props.token,
                },
                redirect: 'follow',
                referrer: 'no-referrer'
            });
            const responseJson = await response.json();
            if (responseJson.success) {
                alert(responseJson.message);
                getUnits();
            } else {
                alert(responseJson.message);
            }
        } catch (e) {
            alert("Failed to delete unit");
        }
    };

    return (
        <>
        <div className="container">
        <h3 className="p-3 text-center">Units</h3>
        <table className="table table-striped table-bordered">
            <thead>
                <tr>
                    <th>Unit ID</th>
                    <th>Location</th>
                    <th>IP Address</th>
                    <th>Software Version</th>
                    <th>Unit Type</th>
                    <th>Privacy Category</th>
                </tr>
            </thead>
        <tbody>
        {unitArr &&
            unitArr
            .map((item) => (
                <tr key={item.unit_id}>
                <td>{item.unit_id}</td>
                <td>{locArr.find(loc => loc.location_id === item.location_id)?.acronym}</td>
                <td>{item.ip_address}</td>
                <td>{item.software_version}</td>
                <td>{item.unit_type}</td>
                <td>{item.privacy_category}</td>
                </tr>
            ))}
        </tbody>
    </table>
                <hr />

                <h3 className="p-3 text-center">Edit Unit</h3>
                <form onSubmit={editUnit} className="row justify-content-md-center" style={{ padding: '0 100px' }}>
                    <div className="col-6">
                        <select
                            className="custom-select mb-3"
                            onChange={(e) => {
                                setUnitId(e.target.value);
                            }}
                        >
                            <option value="">Select a unit to edit</option>
                            {unitArr && unitArr.map((loc) => (
                                <option key={loc.unit_id} value={loc.unit_id}>{loc.unit_id}</option>
                            ))}
                        </select>
                        <select
                            className="custom-select mb-3"
                            onChange={(e) => {
                                setLocationId(e.target.value);
                            }}
                        >
                            <option value="">Select a location</option>
                            {locArr && locArr.map((loc) => (
                                <option key={loc.location_id} value={loc.location_id}>{loc.acronym}</option>
                            ))}
                        </select>
                        <input
                            type="text"
                            className="form-control mb-3"
                            placeholder="IP Address"
                            onChange={(e) => {
                                setIpAddress(e.target.value);
                            }}
                        />
                        <input
                            type="text"
                            className="form-control mb-3"
                            placeholder="Software Version"
                            onChange={(e) => {
                                setSoftwareVersion(e.target.value);
                            }}
                        />
                        <input
                            type="text"
                            className="form-control mb-3"
                            placeholder="Unit Type"
                            onChange={(e) => {
                                setUnitType(e.target.value);
                            }}
                        />
                        <select
                            className="custom-select mb-3"
                            value={privacyCategory}
                            onChange={(e) => setPrivacyCategory(e.target.value)}
                        >
                            <option value="0">0</option>
                            <option value="1">1</option>
                        </select>
                        <input type="submit" className="btn btn-primary w-100" value="UPDATE" />
                    </div>
                </form>

                <hr />
                <h3 className="p-3 text-center">Delete Unit</h3>
                <form onSubmit={deleteUnit} className="row justify-content-md-center">
                    <div className="col-6">
                        <select
                            className="custom-select mb-3"
                            onChange={(e) => {
                                setUnitId(e.target.value);
                            }}
                        >
                            <option value="">Select a unit to delete</option>
                            {unitArr && unitArr.map((loc) => (
                                <option key={loc.unit_id} value={loc.unit_id}>{loc.unit_id}</option>
                            ))}
                        </select>
                        <input type="submit" className="btn btn-danger w-100 mb-5" value="DELETE" />
                    </div>
                </form>
            </div>
        </>
    );
}
