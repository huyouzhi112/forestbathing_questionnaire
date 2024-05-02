import React, { useState, useEffect } from 'react';
import getCountries from '../../../public/static/countries';

export default function EditUnit(props) {
    const [unitId, setUnitId] = useState("");
    const [locationId, setLocationId] = useState("");
    const [ipAddress, setIpAddress] = useState("");
    const [privacyCategory, setPrivacyCategory] = useState("");
    const [buttonBox, setButtonBox] = useState("");
    const [pedal, setPedal] = useState("");
    const [wirelessPedals, setWirelessPedals] = useState("");
    const [basePlate, setBasePlate] = useState("");
    const [webCamera, setWebCamera] = useState("");
    const [monitor, setMonitor] = useState("");
    const [unitArr, setUnitArr] = useState([]);
    const [locArr, setLocArr] = useState([]);
    const [selectedLocationUnits, setSelectedLocationUnits] = useState([]);
    const [paginatedUnits, setPaginatedUnits] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);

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
            setSelectedLocationUnits(responseJson.units);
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

    async function getUserIpAddress() {
        try {
            const response = await fetch('https://api.ipify.org?format=json');
            const data = await response.json();
            setIpAddress(data.ip);
        } catch (error) {
            console.error('Error fetching IP address:', error);
        }
    }

    useEffect(() => {
        getUnits();
        getLocations();
    }, []);

    useEffect(() => {
        const indexOfLastItem = currentPage * itemsPerPage;
        const indexOfFirstItem = indexOfLastItem - itemsPerPage;
        setPaginatedUnits(selectedLocationUnits.slice(indexOfFirstItem, indexOfLastItem));
    }, [currentPage, selectedLocationUnits]);

    const handleGetIpAddressClick = () => {
        getUserIpAddress();
    };

    const handleLocationChange = (e) => {
        const selectedLocationId = e.target.value;
        setLocationId(selectedLocationId);
        if (selectedLocationId === "") {
            setSelectedLocationUnits(unitArr);
        } else {
            const filteredUnits = unitArr.filter(unit => unit.location_id === selectedLocationId);
            setSelectedLocationUnits(filteredUnits);
        }
        setCurrentPage(1); // Reset current page when location changes
    };

    const editUnit = async (event) => {
        event.preventDefault();
        const result = {
            locationId,
            ipAddress,
            privacyCategory,
            buttonBox, 
            pedal,
            wirelessPedals,
            basePlate,
            webCamera,
            monitor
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
                <div className="mb-3">
                    <label htmlFor="location">Select Location:</label>
                    <select
                        id="location"
                        className="custom-select"
                        onChange={handleLocationChange}
                        value={locationId}
                    >
                        <option value="">All Locations</option>
                        {locArr.map((loc) => (
                            <option key={loc.location_id} value={loc.location_id}>{loc.acronym}</option>
                        ))}
                    </select>
                </div>
                <table className="table table-striped table-bordered">
                    <thead>
                        <tr>
                            <th>Unit ID</th>
                            <th>Location</th>
                            <th>IP Address</th>
                            <th>Privacy Category</th>
                            <th>Button Box</th> 
                            <th>Pedal</th> 
                            <th>Wireless Pedals</th> 
                            <th>Base Plate</th> 
                            <th>Web Camera</th> 
                            <th>Monitor</th> 
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedUnits.map((item) => (
                            <tr key={item.unit_id}>
                                <td>{item.unit_id}</td>
                                <td>{locArr.find(loc => loc.location_id === item.location_id)?.acronym}</td>
                                <td>{item.ip_address}</td>
                                <td>{item.privacy_category}</td>
                                <td>{item.buttonBox}</td> 
                                <td>{item.pedal}</td> 
                                <td>{item.wirelessPedals}</td> 
                                <td>{item.basePlate}</td> 
                                <td>{item.webCamera}</td> 
                                <td>{item.monitor}</td> 
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="d-flex justify-content-center">
                    <button
                        className="btn btn-primary m-1"
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                    >
                        Previous
                    </button>
                    <div className="m-1">
                        Page {currentPage} of {Math.ceil(selectedLocationUnits.length / itemsPerPage)}
                    </div>
                    <button
                        className="btn btn-primary m-1"
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === Math.ceil(selectedLocationUnits.length / itemsPerPage)}
                    >
                        Next
                    </button>
                </div>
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
                        <div className="d-flex align-items-center">
                            <input
                                type="text"
                                className="form-control mb-3"
                                placeholder="IP Address"
                                value={ipAddress}
                                onChange={(e) => {
                                    setIpAddress(e.target.value);
                                }}
                            />
                            <button
                                type="button"
                                className="btn btn-primary btn-sm ml-2"
                                onClick={handleGetIpAddressClick}
                            >
                                Get IP Address
                            </button>
                        </div>
                        <select
                        className="custom-select mb-3"
                        value={privacyCategory}
                        onChange={(e) => setPrivacyCategory(e.target.value)}
                        >
                        <option value="">Privacy category</option>
                        <option value="0">0</option>
                        <option value="1">1</option>
                        </select>
                        <select
                            className="custom-select mb-3"
                            value={buttonBox}
                            onChange={(e) => setButtonBox(e.target.value)}
                        >
                            <option value="">Button box</option>
                            <option value="RFID">RFID</option>
                            <option value="Regular">Regular</option>
                        </select>
                        <select
                            className="custom-select mb-3"
                            value={pedal}
                            onChange={(e) => setPedal(e.target.value)}
                        >
                            <option value="">Pedal</option>
                            <option value="Crossover Stepper">Crossover Stepper</option>
                            <option value="Regular">Regular</option>
                        </select>
                        <select
                            className="custom-select mb-3"
                            value={wirelessPedals}
                            onChange={(e) => setWirelessPedals(e.target.value)}
                        >
                            <option value="">Wireless pedals</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                        </select>
                        <select
                            className="custom-select mb-3"
                            value={basePlate}
                            onChange={(e) => setBasePlate(e.target.value)}
                        >
                            <option value="">Base plate</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                        </select>
                        <select
                            className="custom-select mb-3"
                            value={webCamera}
                            onChange={(e) => setWebCamera(e.target.value)}
                        >
                            <option value="">Web camera</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                        </select>
                        <select
                            className="custom-select mb-3"
                            value={monitor}
                            onChange={(e) => setMonitor(e.target.value)}
                        >
                            <option value="">Monitor</option>
                            <option value="Centivizer-provided">Centivizer-provided</option>
                            <option value="Their own">Their own</option>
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
