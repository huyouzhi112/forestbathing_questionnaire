import React, { useState, useRef, useEffect} from 'react'
import getCountries from '../../../public/static/countries';

export default function EditLocation(props) {
    const [locArr, setLocArr] = useState([]);
    const [companyName, setCompanyName] = useState("");
    const [organization, setOrganization] = useState("");
    const [division, setDivision] = useState("");
    const [department, setDepartment] = useState("");
    const [acronym, setAcronym] = useState("");
    const [country, setCountry] = useState("");
    const [province, setProvince] = useState("");
    const [city, setCity] = useState("");
    const [street, setStreet] = useState("");
    const [postcode, setPostcode] = useState("");
    const [locationId, setLocationId] = useState("");
    const [locationIdDel, setLocationIdDel] = useState("");
    const [locationType, setLocationType] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);

    let countries = getCountries();

    async function getLocations() {
        try {
            let response = await fetch(global.config.BACKEND_URL + "getLocations", {
                method: 'GET',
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
            })
            let responseJson = await response.json();
            setLocArr(responseJson.locations)
        } catch (e) {
            console.log(e);
        }
    }

    useEffect(() => {
        getLocations();
    }, [])

    const editLocation = async (event) =>{
        event.preventDefault();
        let result = {}
        companyName && (result["company"] = companyName);
        organization && (result["organization"] = organization);
        division && (result["division"] = division);
        department && (result["department"] = department);
        acronym && (result["acronym"] = acronym);
        country && (result["country"] = country);
        province && (result["province"] = province);
        city && (result["city"] = city);
        street && (result["detailed_address"] = street);
        postcode && (result["postcode"] = postcode);
        locationType && (result["location_type"] = locationType);

        if(locationId == ""){
            alert("Please choose a location to edit")
            return;
        }
        try {
            let response = await fetch(global.config.BACKEND_URL + "editLocation/" + locationId, {
                method: 'PUT', // *GET, POST, PUT, DELETE, etc.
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
            })
            let responseJson = await response.json();
            console.log(responseJson)
            if (responseJson.success) {
                alert(responseJson.message)
                getLocations();
            } else {
                alert(responseJson.message)
            }
        } catch (e) {
            alert("Location could not be edited")
        }
    }

    const deleteLocation = async (event) =>{
        event.preventDefault();
        try {
            let response = await fetch(global.config.BACKEND_URL + "deleteLocation/" + locationIdDel, {
                method: 'DELETE', // *GET, POST, PUT, DELETE, etc.
                mode: 'cors', // no-cors, cors, *same-origin
                cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
                credentials: 'same-origin', // include, *same-origin, omit
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': props.token,
                    // 'Content-Type': 'application/x-www-form-urlencoded',
                },
                redirect: 'follow', // manual, *follow, error
                referrer: 'no-referrer' // no-referrer, *client,
            })
            let responseJson = await response.json();
            console.log(responseJson)
            if (responseJson.success) {
                alert(responseJson.message)
                getLocations();
            } else {
                alert("This location is being used for one of the external admins. Please remove the location reference before deleting it")
            }
        } catch (e) {
            console.log(e);
        }
    }

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = locArr.slice(indexOfFirstItem, indexOfLastItem);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        
        <>
        <div className="container">
        <h3 className="p-3 text-center">Locations</h3>
        <table className="table table-striped table-bordered">
          <thead>
            <tr>
              <th>ID</th>
              <th>Company</th>
              <th>Organization</th>
              <th>Division</th>
              <th>Department</th>
              <th>Acronym</th>
              <th>Country</th>
              <th>Province</th>
              <th>City</th>
              <th>Street Address</th>
              <th>Postal Code</th>
              <th>Location Type</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((item) => (
                  <tr key={item.location_id}>
                    <td>{item.location_id}</td>
                    <td>{item.company}</td>
                    <td>{item.organization}</td>
                    <td>{item.division}</td>
                    <td>{item.department}</td>
                    <td>{item.acronym}</td>
                    <td>{item.country}</td>
                    <td>{item.province}</td>
                    <td>{item.city}</td>
                    <td>{item.detailed_address}</td>
                    <td>{item.postcode}</td>
                    <td>{item.location_type}</td>
                  </tr>
                ))}
          </tbody>
        </table>
        <div className="d-flex justify-content-center">
                <button
                    className="btn btn-primary m-1"
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                >
                    Previous
                </button>
                <div className="m-1">
                    Page {currentPage} of {Math.max(1, Math.ceil(locArr.length / itemsPerPage))}
                </div>
                <button
                    className="btn btn-primary m-1"
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === Math.max(1, Math.ceil(locArr.length / itemsPerPage))}
                >
                    Next
                </button>
        </div>
        <hr />
        <h3 className="p-3 text-center" style={{marginBottom: '50px'}}>Edit Location</h3>
        <form onSubmit={editLocation} className="row justify-content-md-center" style={{padding: '120px'}}>
        <div className="col-6">
            <select
                className="custom-select mb-3"
                onChange={(e) => {
                    setLocationId(e.target.value);
                }}
            >
                <option value="">Select a location(acronymn) to edit</option>
                {locArr && locArr.map((loc, index) => (
                    <option key={index} value={loc.location_id}>{loc.acronym}</option>
                ))}
            </select>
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
                    <option value="">Select a country to edit</option>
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
                    <option>Choose game type</option>
                    <option>2RaceWithMe</option>
                    <option>Braintagger</option>
                    <option>Both</option>
            </select>
                <input type="submit" className="btn btn-primary w-100" value="UPDATE" />
            </div>
        </form>

        <hr />
        <h3 className="p-3 text-center">Delete Location</h3>
        <form onSubmit={deleteLocation} className="row justify-content-md-center">
        <div className="col-6">
            <select
                className="custom-select mb-3"
                onChange={(e) => {
                    setLocationIdDel(e.target.value);
                }}
            >
                <option value="">Select a location(acronymn) to delete</option>
                {locArr && locArr.map((loc, index) => (
                    <option key={index} value={loc.location_id}>{loc.acronym}</option>
                ))}
            </select>
            <input type="submit" className="btn btn-danger w-100 mb-5" value="DELETE" />
        </div>
        </form>
        </div>
        </>
    )

}
