import React, { useState, useEffect, useCallback } from "react";
import { Button } from "react-bootstrap";
import MediaForm from "./MediaForm";

export default function EditMedia(props) {
    const [mediaType, setMediaType] = useState("video");
    const [mediaList, setMediaList] = useState([]);
    const [selectedMedia, setSelectedMedia] = useState(null);
    const [dropdownData, setDropdownData] = useState({
        regions: [],
        tags: [],
        posters: [] // You'll need to add poster fetching logic
    });
    const [formData, setFormData] = useState({
        name: "",
        type: "",
        description: "",
        s3Uri: "",
        selectedRegion: null,
        selectedTags: [],
        selectedPoster: null
    });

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
            setDropdownData(prev => ({ ...prev, regions: data.regions }));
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
            setDropdownData(prev => ({ ...prev, tags: data.tags }));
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
        setFormData({
            name: media.name,
            type: media.type,
            description: media.description || "",
            s3Uri: media.s3Uri,
            selectedRegion: media.region || null,
            selectedTags: media.tags || [],
            selectedPoster: media.poster || null
        });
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
                        name: formData.name,
                        description: formData.description,
                        s3Uri: formData.s3Uri,
                        regionId: formData.selectedRegion?.id,
                        tags: formData.selectedTags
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
        <div className="container mt-4">
            <h3 className="mb-4">Edit Media</h3>
            <div className="row">
                <div className="col-md-4">
                    <div className="mb-3">
                        <select 
                            className="form-control mb-3"
                            value={mediaType}
                            onChange={(e) => setMediaType(e.target.value)}
                        >
                            <option value="video">Video</option>
                            <option value="image">Image</option>
                            <option value="audio">Audio</option>
                        </select>
                    </div>

                    {/* Left Column - Media List */}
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

                {/* Right Column - Media Form */}
                <div className="col-md-8">
                    {selectedMedia ? (
                        <div>
                            <MediaForm
                                formData={formData}
                                onFormChange={setFormData}
                                dropdownData={dropdownData}
                                token={props.token}
                                onCreateRegion={fetchRegions}
                                onCreateTag={fetchTags}
                            />
                            <div className="mt-3">
                                <Button variant="primary" onClick={handleUpdateMedia}>
                                    Update Media
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="alert alert-info">
                            <p className="mb-0">Select a media item from the list to edit</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}