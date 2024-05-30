import React, { useState, useEffect } from 'react';

export default function AddReportTask(props) {
    const [unitIds, setUnitIds] = useState([]);
    const [selectedUnits, setSelectedUnits] = useState([]);
    const [emails, setEmails] = useState([{ email: '', email_owner: '', organization: '', type: '', status: '1' }]);
    const [idType, setIdType] = useState('');

    useEffect(() => {
        const fetchUnits = async () => {
            try {
                let units = await fetch(global.config.BACKEND_URL + "/units", {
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
                }).then(response => response.json());
                units = units['units'];
                let unit_ids = units.map(unit => unit.unit_id);
                setUnitIds(unit_ids);
            } catch (error) {
                console.error('Failed to fetch units ids:', error);
            }
        };

        fetchUnits();
    }, []);

    const handleUnitSelect = (unitId) => {
        if (unitId && !selectedUnits.includes(unitId)) {
          setSelectedUnits([...selectedUnits, unitId]);
        }
    };

    const handleRemoveUnit = (unitId) => {
        setSelectedUnits(selectedUnits.filter(unit => unit !== unitId));
    };

    const handleEmailChange = (index, field, value) => {
        const newEmails = [...emails];
        newEmails[index][field] = value;
        setEmails(newEmails);
    };

    const addEmailField = () => {
        setEmails([...emails, { email: '', email_owner: '', type: '', record_id: null, status: null}]);
    };

    const handleRemoveEmail = (index) => {
        const newEmails = emails.filter((email, i) => i !== index);
        setEmails(newEmails);
    };
      
    const isValidEmail = (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };
      
    const handleSubmit = async (event) => {
        event.preventDefault();
        const emailsValid = emails.map(email => isValidEmail(email.email));
        if (!emailsValid.every(Boolean)) {
            let invalidEmails = emails.filter((email, index) => !emailsValid[index]);
            alert('Please enter valid email addresses: ' + invalidEmails.map(email => email.email).join(', '));
            return;
        }
        if (!idType) {
            alert('Please enter an ID type');
            return;
        }
        if (selectedUnits.length === 0) {
            alert('Please select at least one unit');
            return;
        }
        if (emails.length === 0) {
            alert('Please enter at least one email');
            return;
        }
        if (emails.some(email => email.status === null)) {
            alert('Please select status for all emails');
            return;
        }

        try {
            let response = await fetch(global.config.BACKEND_URL + "/task", {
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
                referrer: 'no-referrer',
                body: JSON.stringify({
                    "id_type": idType,
                    "unit_ids": selectedUnits,
                    "emails": emails
                })
            });
            if (response.ok) {
                alert('Task created successfully');
            }
        } catch (error) {
            alert('Failed to create task', error);
        }
    };

    return (
        <>
        <div className="container-fluid justify-content-center align-items-center">
                <h3 className="text-center mt-5">Add Daily Report Task</h3>
        </div>
        <form onSubmit={handleSubmit} className="row justify-content-md-center" style={{ padding: '100px' }}>
            <div className="col-6">
                <div>
                    <p>Detailed type:</p>
                    <input
                        type="text"
                        className="form-control mb-3"
                        placeholder="ID Type(Required)"
                        value={idType}
                        onChange={(e) => setIdType(e.target.value)}>
                    </input>
                </div>
                <div>
                    <p>Select Unit IDs:</p>
                    <select 
                        className="form-control mb-3"
                        onChange={(e) => handleUnitSelect(e.target.value)}
                    >
                        <option value="">Unit ID</option>
                        {unitIds.map(unit => (
                            <option key={unit} value={unit}>{unit}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <p>Selected Units:</p>
                    {selectedUnits.map(unit => (
                        <span key={unit} style={{ margin: '0 10px' }}>
                            {unit}
                            <button
                                type="button"
                                className='btn btn-danger btn-sm mb-2 ml-1'
                                onClick={() => handleRemoveUnit(unit)}
                                style={{ borderRadius: '50%', width: '20px', height: '20px', textAlign: 'center', padding: '0', lineHeight: '20px' }}
                            >
                                &times;
                            </button>
                        </span>
                    ))}
                </div>
                {emails.map((email, index) => (
                    <div key={index} className="form-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <p style={{ marginBottom: 0, marginRight: '10px' }}>Receiver Email {index}</p>
                            <button
                                type="button"
                                className="btn btn-danger btn-sm mb-1"
                                onClick={() => handleRemoveEmail(index)}
                            >
                                Delete Email
                            </button>
                        </div>
                        <input
                            type="email"
                            className="form-control mb-3"
                            value={email.email}
                            onChange={(e) => handleEmailChange(index, 'email', e.target.value)}
                            placeholder="Email address (Required)"
                        />
                        <input
                            className="form-control mb-3"
                            value={email.email_owner}
                            onChange={(e) => handleEmailChange(index, 'email_owner', e.target.value)}
                            placeholder="Email owner"
                        />
                        <input
                            className="form-control mb-3"
                            value={email.organization}
                            onChange={(e) => handleEmailChange(index, 'organization', e.target.value)}
                            placeholder="Organization (Required)"
                        />
                        <input
                            className="form-control mb-3"
                            value={email.type}
                            onChange={(e) => handleEmailChange(index, 'type', e.target.value)}
                            placeholder="Type"
                        />
                        <select 
                            className="form-control mb-3"
                            onChange={(e) => handleEmailChange(index, 'status', +e.target.value)}
                            placeholder="Status"
                            value={email.status}
                        >
                            <option value="">Please select</option>
                            <option value="1">Valid</option>
                            <option value="0">Invalid</option>
                        </select>
                        
                    </div>
                ))}
                <button
                    type="button"
                    onClick={addEmailField}
                    className="btn btn-primary w-100 mb-5"
                >
                    Add More Emails
                </button>
                <input type="submit" className="btn btn-success w-100" value="Add Daily Report Task" />
            </div>
        </form>
        </>
    );
}
