import React, { useState, useEffect } from 'react';

export default function AddUnit(props) {
    const [unitId, setUnitId] = useState("");
    const [ipAddress, setIpAddress] = useState("");
    const [softwareVersion, setSoftwareVersion] = useState("");
    const [unitType, setUnitType] = useState("");
    const [privacyCategory, setPrivacyCategory] = useState("0");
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
            "softwareVersion": softwareVersion,
            "unitType": unitType,
            "privacyCategory": privacyCategory
        }
        console.log(result)

        try {
            let res = await fetch(global.config.BACKEND_URL + "addUnit/",{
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
            <form onSubmit={onSubmit} className="row justify-content-md-center" style={{ padding: '100px' }}>
                <div className="col-6">
                    <input
                        type="text"
                        className="form-control mb-3"
                        placeholder="Unit ID"
                        value={unitId}
                        onChange={(e) => setUnitId(e.target.value)}
                    />
                    <input
                        type="text"
                        className="form-control mb-3"
                        placeholder="IP Address"
                        value={ipAddress}
                        onChange={(e) => setIpAddress(e.target.value)}
                    />
                    <input
                        type="text"
                        className="form-control mb-3"
                        placeholder="Software Version"
                        value={softwareVersion}
                        onChange={(e) => setSoftwareVersion(e.target.value)}
                    />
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
                        <option value="0">0</option>
                        <option value="1">1</option>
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
                        <option>Choose location(acronymn)</option>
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
