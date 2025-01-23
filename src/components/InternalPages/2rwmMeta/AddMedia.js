import React, { useState, useEffect, useCallback } from "react";
import { Modal, Button } from "react-bootstrap";
import SearchDropdown from "./SearchDropdown";

export default function AddMedia(props) {
    const [name, setName] = useState("");
    const [type, setType] = useState("");
    const [description, setDescription] = useState("");
    const [s3Uri, setS3Uri] = useState("");
    const [regions, setRegions] = useState([]);
    const [selectedRegion, setSelectedRegion] = useState("");
    const [tags, setTags] = useState([]);
    const [selectedTags, setSelectedTags] = useState([]);
    const [showRegionModal, setShowRegionModal] = useState(false);
    const [regionName, setRegionName] = useState("");
    const [showTagModal, setShowTagModal] = useState(false);
    const [newTag, setNewTag] = useState({ name: "", description: "" });
    const [posters, setPosters] = useState([]);
    const [selectedPoster, setSelectedPoster] = useState('');
  
    // Fetch existing regions, tags, and posters

    const fetchRegions = useCallback(async () => {
        try {
            const response = await fetch(global.config.BACKEND_URL + "toRaceWithMe/metadata/region", {
                method: "GET",
                headers: { "Content-Type": "application/json", Authorization: props.token },
            });
            const data = await response.json();
            setRegions(data.regions);
        } catch (error) {
            console.error("Error fetching regions:", error);
        }
    }, [props.token]);

    const fetchTags = useCallback(async () => {
        try {
            const response = await fetch(global.config.BACKEND_URL + "toRaceWithMe/metadata/tag", {
                method: "GET",
                headers: { "Content-Type": "application/json", Authorization: props.token },
            });
            const data = await response.json();
            setTags(data.tags);
        } catch (error) {
            console.error("Error fetching tags:", error);
        }
    }, [props.token]);

    const fetchPosters = useCallback(async () => {
        try {
            const response = await fetch(global.config.BACKEND_URL + "toRaceWithMe/metadata/media/type/image", {
                method: "GET",
                headers: { "Content-Type": "application/json", Authorization: props.token },
            });
            const data = await response.json();
            setPosters(data.media);
        } catch (error) {
            console.error("Error fetching posters:", error);
        }
    }, [props.token]);

    useEffect(() => {
        fetchRegions();
        fetchTags();
        fetchPosters();
    }, [props.token, fetchRegions, fetchTags, fetchPosters]);

    const handleSelectTag = async (tag) => {
        setSelectedTags([...selectedTags, tag]);
    };

    const handleRemoveTag = async (tagId) => {
        setSelectedTags(selectedTags.filter(tag => tag.id !== tagId));
    };

    // Add Media
    const handleAddMedia = async (e) => {
        e.preventDefault();
        if (!name || !type || !s3Uri) {
            alert("Please fill in all required fields.");
            return;
        }

        const mediaData = {
            name,
            type,
            description,
            s3Uri,
            regionId: selectedRegion?.id,
            tags: selectedTags,
        };

        try {
            const response = await fetch(global.config.BACKEND_URL + "toRaceWithMe/metadata/media", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: props.token },
                body: JSON.stringify(mediaData),
            });

            if (response.ok) {
                alert("Media added successfully!");
                setName("");
                setType("");
                setDescription("");
                setS3Uri("");
                setSelectedRegion("");
                setSelectedTags([]);
                if (type === "image") {
                    await fetchPosters(); // Refetch posters if new media is an image
                }
            } else {
                alert("Failed to add media.");
            }
        } catch (error) {
            console.error("Error adding media:", error);
        }
    };

    // Create Region
    const handleCreateRegion = async () => {
        console.log(selectedPoster);
        if (!regionName || !selectedPoster) {
            alert("Region name and poster are required.");
            return;
        }

        try {
            const response = await fetch(global.config.BACKEND_URL + "toRaceWithMe/metadata/region", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: props.token },
                body: JSON.stringify({ slug_name: regionName, poster_id: selectedPoster.id }),
            });

            if (response.ok) {
                alert("Region created successfully!");
                setShowRegionModal(false);
                setRegionName("");
                setSelectedPoster("");
                await fetchRegions(); // Refetch regions
            } else {
                alert("Failed to create region.");
            }
        } catch (error) {
            console.error("Error creating region:", error);
        }
    };

    // Create Tag
    const handleCreateTag = async () => {
        if (!newTag.name) {
            alert("Tag name is required.");
            return;
        }

        try {
            const response = await fetch(global.config.BACKEND_URL + "toRaceWithMe/metadata/tag", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: props.token },
                body: JSON.stringify(newTag),
            });

            if (response.ok) {
                alert("Tag created successfully!");
                setNewTag({ name: "", description: "" });
                setShowTagModal(false);
                await fetchTags(); // Refetch tags
            } else {
                alert("Failed to create tag.");
            }
        } catch (error) {
            console.error("Error creating tag:", error);
        }
    };

    return (
        <div className="container">
            <h3 className="text-center mt-5">Add Media</h3>
            <form onSubmit={handleAddMedia} className="row justify-content-center" style={{ padding: "20px" }}>
                <div className="col-6">
                    {/* Media Fields */}
                    <input type="text" className="form-control mb-3" placeholder="Media Name" value={name} onChange={(e) => setName(e.target.value)} required />
                    <select className="form-control mb-3" value={type} onChange={(e) => setType(e.target.value)} required>
                        <option value="">Select Type</option>
                        <option value="video">video</option>
                        <option value="image">image</option>
                        <option value="audio">audio</option>
                    </select>
                    <textarea className="form-control mb-3" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
                    <input
                        type="text"
                        className="form-control mb-3"
                        placeholder="S3 URI(e.g. s3://bucket/path/to/file)"
                        value={s3Uri}
                        onChange={(e) => setS3Uri(e.target.value)}
                        pattern="s3://.*"
                        title="Must be a valid S3 URI starting with s3://"
                        required
                    />

                    {/* Poster Selection - Only visible for video type */}
                    {type !== "image" && (
                        <div className="mb-3">
                            <SearchDropdown
                                placeholder="Select Poster Image"
                                items={posters}
                                displayField="name"
                                selected={selectedPoster}
                                onSelect={setSelectedPoster}
                            />
                        </div>
                    )}

                    {/* Region */}
                    <SearchDropdown
                        placeholder="Search Region"
                        items={regions}
                        displayField="slugName"
                        selected={selectedRegion}
                        onSelect={setSelectedRegion}
                    />
                    <Button variant="secondary" className="mb-3 w-100" onClick={() => setShowRegionModal(true)}>
                        Create Region
                    </Button>

                    {/* Tags */}
                    <SearchDropdown
                        placeholder="Search Tag"
                        items={tags}
                        displayField="slugName"
                        selected={selectedTags}
                        onSelect={handleSelectTag}
                    />
                    <div className="mb-2">
                        {selectedTags.map(tag => (
                            <span key={tag.id} style={{margin: '0 10px', backgroundColor: '#f0f0f0', padding: '5px', borderRadius: '5px'}}>
                                {tag.slugName}
                                <button
                                    type="button"
                                    className='btn btn-danger btn-sm mb-2 ml-1'
                                    onClick={() => handleRemoveTag(tag.id)}
                                    style={{ borderRadius: '50%', width: '20px', height: '20px', textAlign: 'center', padding: '0', lineHeight: '0px' }}
                                    aria-label="Remove tag"
                                >
                                    &times;
                                </button>
                                    
                            </span>
                        ))}
                    </div>
                    <Button variant="secondary" className="mb-3 w-100" onClick={() => setShowTagModal(true)}>
                        Create Tag
                    </Button>

                    <button type="submit" className="btn btn-success w-100">Add Media</button>
                </div>
            </form>

            {/* Region Modal */}
            <Modal show={showRegionModal} onHide={() => setShowRegionModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Create Region</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <input type="text" className="form-control mb-2" placeholder="Region Name" value={regionName} onChange={(e) => setRegionName(e.target.value)} />

                    {/* Poster Search */}
                    <SearchDropdown
                        placeholder="Search Poster"
                        items={posters}
                        displayField="name"
                        selected={selectedPoster}
                        onSelect={setSelectedPoster}
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowRegionModal(false)}>Close</Button>
                    <Button variant="primary" onClick={handleCreateRegion}>Create Region</Button>
                </Modal.Footer>
            </Modal>

            {/* Tag Modal */}
            <Modal show={showTagModal} onHide={() => setShowTagModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Create Tag</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <input type="text" className="form-control mb-2" placeholder="Tag Name" value={newTag.name} onChange={(e) => setNewTag({ ...newTag, name: e.target.value })} />
                    <textarea className="form-control mb-2" placeholder="Description" value={newTag.description} onChange={(e) => setNewTag({ ...newTag, description: e.target.value })} />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowTagModal(false)}>Close</Button>
                    <Button variant="primary" onClick={handleCreateTag}>Create Tag</Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}
