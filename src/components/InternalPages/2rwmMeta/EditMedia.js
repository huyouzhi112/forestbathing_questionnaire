import React, { useState, useEffect, useCallback } from "react";
import { Button } from "react-bootstrap";
import SearchDropdown from "./SearchDropdown";
import MediaViewer from "./MediaViewer";

export default function EditMedia(props) {
    const [mediaType, setMediaType] = useState("video");
    const [mediaList, setMediaList] = useState([]);
    const [selectedMedia, setSelectedMedia] = useState(null);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [s3Uri, setS3Uri] = useState("");
    const [regions, setRegions] = useState([]);
    const [selectedRegion, setSelectedRegion] = useState("");
    const [tags, setTags] = useState([]);
    const [selectedTags, setSelectedTags] = useState([]);

    // Fetch media by type
    const fetchMediaByType = useCallback(async () => {
        try {
            const response = await fetch(
                `${global.config.BACKEND_URL}toRaceWithMe/metadata/media/type/${mediaType}`,
                {
                    headers: { Authorization: props.token }
                }
            );
            const data = await response.json();
            setMediaList(data.media);
        } catch (error) {
            console.error("Error fetching media:", error);
        }
    }, [mediaType, props.token]);

    // Fetch regions and tags
    const fetchRegions = useCallback(async () => {
        try {
            const response = await fetch(
                `${global.config.BACKEND_URL}toRaceWithMe/metadata/region`,
                {
                    headers: { Authorization: props.token }
                }
            );
            const data = await response.json();
            setRegions(data.regions);
        } catch (error) {
            console.error("Error fetching regions:", error);
        }
    }, [props.token]);

    const fetchTags = useCallback(async () => {
        try {
            const response = await fetch(
                `${global.config.BACKEND_URL}toRaceWithMe/metadata/tag`,
                {
                    headers: { Authorization: props.token }
                }
            );
            const data = await response.json();
            setTags(data.tags);
        } catch (error) {
            console.error("Error fetching tags:", error);
        }
    }, [props.token]);

    useEffect(() => {
        fetchMediaByType();
        fetchRegions();
        fetchTags();
    }, [mediaType, fetchMediaByType, fetchRegions, fetchTags]);

    const handleMediaSelect = (media) => {
        setSelectedMedia(media);
        setName(media.name);
        setDescription(media.description || "");
        setS3Uri(media.s3Uri);
        setSelectedRegion(media.region || "");
        setSelectedTags(media.tags || []);
    };

    const handleUpdateMedia = async () => {
        try {
            const response = await fetch(
                `${global.config.BACKEND_URL}toRaceWithMe/metadata/media/${selectedMedia.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: props.token
                    },
                    body: JSON.stringify({
                        name,
                        description,
                        s3Uri,
                        regionId: selectedRegion?.id,
                        tags: selectedTags
                    })
                }
            );

            if (response.ok) {
                alert("Media updated successfully!");
                fetchMediaByType();
            } else {
                alert("Failed to update media");
            }
        } catch (error) {
            console.error("Error updating media:", error);
        }
    };

    return (
        <div className="container-fluid mt-5">
            <div className="row mb-4">
                <div className="col-12">
                    <select 
                        className="form-control w-25"
                        value={mediaType}
                        onChange={(e) => setMediaType(e.target.value)}
                    >
                        <option value="video">Video</option>
                        <option value="image">Image</option>
                        <option value="audio">Audio</option>
                    </select>
                </div>
            </div>

            <div className="row">
                {/* Left Column - Media List */}
                <div className="col-4">
                    <div className="list-group">
                        {mediaList.map((media) => (
                            <button
                                key={media.id}
                                className={`list-group-item list-group-item-action ${
                                    selectedMedia?.id === media.id ? "active" : ""
                                }`}
                                onClick={() => handleMediaSelect(media)}
                            >
                                {media.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Right Column - Media Details */}
                <div className="col-8">
                    {selectedMedia ? (
                        <div>
                            <h4>Edit Media</h4>
                            <div className="form-group mb-3">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                            <div className="form-group mb-3">
                                <textarea
                                    className="form-control"
                                    placeholder="Description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </div>
                            <div className="form-group mb-3">
                                <input
                                    type="url"
                                    className="form-control"
                                    placeholder="S3 URL"
                                    value={s3Uri}
                                    onChange={(e) => setS3Uri(e.target.value)}
                                />
                            </div>
                            <div className="form-group mb-3">
                                <SearchDropdown
                                    placeholder="Select Region"
                                    items={regions}
                                    displayField="slugName"
                                    selected={selectedRegion}
                                    onSelect={setSelectedRegion}
                                />
                            </div>
                            <div className="form-group mb-3">
                                <SearchDropdown
                                    placeholder="Select Tags"
                                    items={tags}
                                    displayField="slugName"
                                    selected={selectedTags}
                                    onSelect={(tag) => setSelectedTags([...selectedTags, tag])}
                                />
                                <div className="mt-2">
                                    {selectedTags.map((tag) => (
                                        <span
                                            key={tag.id}
                                            className="badge bg-secondary me-2"
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                setSelectedTags(selectedTags.filter((t) => t.id !== tag.id))
                                            }
                                        >
                                            {tag.slugName} ×
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div className="form-group mb-3">
                                <h5>Preview</h5>
                                {s3Uri && (
                                    <MediaViewer 
                                        s3Uri={s3Uri} 
                                        type={mediaType}
                                        className="mb-3"
                                        token={props.token}
                                    />
                                )}
                            </div>
                            <Button variant="primary" onClick={handleUpdateMedia}>
                                Update Media
                            </Button>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p>Select a media item from the list to edit</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}