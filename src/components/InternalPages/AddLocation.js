import React, { useState, useRef} from 'react'
import getCountries from '../../../public/static/countries';

export default function AddLocation(props) {
    const [companyName, setCompanyName] = useState("");
    const [organization, setOrganization] = useState("");
    const [division, setDivision] = useState("");
    const [department, setDepartment] = useState("");
    const [acronym, setAcronym] = useState("");
    const [country, setCountry] = useState("Afganistan");
    const [province, setProvince] = useState("");
    const [city, setCity] = useState("");
    const [street, setStreet] = useState("");
    const [postcode, setPostcode] = useState("");
    const [locationType, setLocationType] = useState("");


    let countries = getCountries();

    const addLocation = async (event) =>{
        event.preventDefault();
        try {
            let response = await fetch(global.config.BACKEND_URL + "/addLocation", {
                method: 'POST', // *GET, POST, PUT, DELETE, etc.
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
                body: JSON.stringify({
                    "company": companyName,
                    "organization": organization,
                    "division": division,
                    "department": department,
                    "acronym": acronym,
                    "country": country, 
                    "province": province,
                    "city": city,
                    "detailed_address": street,
                    "postcode": postcode,
                    "location_type": locationType
                })
            })

            const theresponse = await response.json()
            console.log(theresponse);
            if (theresponse.success) {
                alert("Location added successfully")
            } else {
                alert(theresponse.message)
            }

        } catch (e) {
            console.log(e);
            alert("Unable to add the location")
        }
    }

    return (
        <>
        <div className="container-fluid justify-content-center align-itmes-center">
        <h3 className="text-center mt-5 mb-4">Add Location</h3>
        </div>
        <form onSubmit={addLocation} className="row justify-content-md-center" style={{padding: '0 100px'}}>
            <div className="col-6">
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Company Name"
                    onChange={(e) => {
                        setCompanyName(e.target.value);
                    }}
                />
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Organization Name"
                    onChange={(e) => {
                        setOrganization(e.target.value);
                    }}
                />
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Division"
                    onChange={(e) => {
                        setDivision(e.target.value);
                    }}
                />
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Department"
                    onChange={(e) => {
                        setDepartment(e.target.value);
                    }}
                />
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Acronym"
                    onChange={(e) => {
                        setAcronym(e.target.value);
                    }}
                />
                <select 
                    placeholder='Country'
                    id="country" 
                    className="custom-select mb-3"
                    onChange={(e) => {
                        setCountry(e.target.value);
                    }}
                >
                    {
                    countries.map((x,y) => 
                        <option key={y}>{x}</option> )
                    }
                </select>
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Province"
                    onChange={(e) => {
                        setProvince(e.target.value);
                    }}
                />
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="City"
                    onChange={(e) => {
                        setCity(e.target.value);
                    }}
                />
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Street Address"
                    onChange={(e) => {
                        setStreet(e.target.value);
                    }}
                />
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="ZIP or Postal Code"
                    onChange={(e) => {
                        setPostcode(e.target.value);
                    }}
                />
                <select 
                    placeholder='Location Type'
                    id="locationType" 
                    className="custom-select mb-3"
                    onChange={(e) => {
                        setLocationType(e.target.value);
                    }}
                >
                    <option>Choose location type</option>
                    <option>2RaceWithMe</option>
                    <option>Braintagger</option>
                    <option>Both</option>
                </select>
                <input type="submit" className="btn btn-success w-100" value="Add Location" />
          </div>
        </form>
        </>
    )

}