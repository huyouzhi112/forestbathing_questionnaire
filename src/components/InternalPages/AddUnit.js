import React, { useState, useEffect } from 'react';

export default function AddUnit(props) {
    const [unitId, setUnitId] = useState("");
    const [ipAddress, setIpAddress] = useState("");
    const [unitType, setUnitType] = useState("");
    const [privacyCategory, setPrivacyCategory] = useState("");
    const [buttonBox, setButtonBox] = useState("");
    const [pedal, setPedal] = useState("");
    const [wirelessPedals, setWirelessPedals] = useState("");
    const [basePlate, setBasePlate] = useState("");
    const [webCamera, setWebCamera] = useState("");
    const [monitor, setMonitor] = useState("");
    const [locations, setLocations] = useState([]);
    const [location, setLocation] = useState("");

    const getLocations = async () => {
        try {
            let res = await fetch(global.config.BACKEND_URL + "getLocations", {
                method: 'GET', // *GET, POST, PUT, DELETE, etc.
                mode: 'cors', // no-cors, cors, *same-origin
                cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
                credentials: 'same-origin', // include, *same-origin, omit
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': props.token,
                },
                redirect: 'follow', // manual, *follow, error
                referrer: 'no-referrer', // no-referrer, *client,
            }).then( response => response.json());

            setLocations(res.locations)

        } catch (e) {
            console.log(e);
            alert("Unable to get locations")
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

    const handleGetIpAddressClick = () => {
        getUserIpAddress();
    };

    const onSubmit = async (e) => {
        e.preventDefault()
        let loc = await fetch(global.config.BACKEND_URL + "getLocationByAcronym/" + location
                , {
                    method: "GET",
                    mode: 'cors', // no-cors, cors, *same-origin
                    cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
                    credentials: 'same-origin', // include, *same-origin, omit
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': props.token,
                        // 'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    redirect: 'follow', // manual, *follow, error
                    referrer: 'no-referrer'
                }).then( response => response.json());
        let location_id = loc.locationId;

        const result = {
            "unitId": unitId,
            "locationId": location_id,
            "ipAddress": ipAddress,
            "unitType": unitType,
            "privacyCategory": privacyCategory,
            "buttonBox": buttonBox,
            "pedal": pedal,
            "wirelessPedals": wirelessPedals,
            "basePlate": basePlate,
            "webCamera": webCamera,
            "monitor": monitor
        }
        console.log(result)

        try {
            let res = await fetch(global.config.BACKEND_URL + "unit/",{
                    method: "POST",
                    mode: 'cors', // no-cors, cors, *same-origin
                    cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
                    credentials: 'same-origin', // include, *same-origin, omit
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': props.token,
                        // 'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    redirect: 'follow', // manual, *follow, error
                    referrer: 'no-referrer', // no-referrer, *client,
                    body: JSON.stringify(result)
                }).then( response => response.json());
        if (res.success) {
            alert("Unit added succesfully")
        } else {
            alert(res.message)
        }
        } catch (error) {
            console.log(e)
            alert("Unable to add unit")
        }
    }

    return (
        <>
            <div className="container-fluid justify-content-center align-items-center">
                <h3 className="text-center mt-5 mb-4">Add Unit</h3>
            </div>
            <form onSubmit={onSubmit} className="row justify-content-md-center" style={{ padding: '0 100px' }}>
                <div className="col-6">
                    <input
                        type="text"
                        className="form-control mb-3"
                        placeholder="Unit ID"
                        value={unitId}
                        onChange={(e) => setUnitId(e.target.value)}
                    />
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
                    <input
                        type="text"
                        className="form-control mb-3"
                        placeholder="Unit Type"
                        value={unitType}
                        onChange={(e) => setUnitType(e.target.value)}
                    />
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
                    <select 
                        placeholder='Country'
                        id="country" 
                        className="custom-select mb-3"
                        onChange={(e) => {
                            let value = e.target.value;
                            setLocation(value);
                            console.log(value)
                        }}
                        onClick={(e)=>{
                            getLocations();
                        }}
                    >
                        <option>Location(acronymn)</option>
                        {
                        locations.map((x,y) => 
                            <option key={y}>{x["acronym"]}</option> )
                        }
                    </select>
                    <input type="submit" className="btn btn-success w-100" value="Add Unit" />
                </div>
            </form>
        </>
    );
}
