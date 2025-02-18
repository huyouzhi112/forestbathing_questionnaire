import React, { useState, useEffect } from "react";
import { Button } from "react-bootstrap";
import MediaForm from "./MediaForm";
import { getS3Uri, fetchMediaByType, fetchRegions, fetchTags, fetchTagByMediaId } from "./utils";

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
        s3Key: "",
        selectedRegion: null,
        selectedTags: [],
        selectedPoster: null
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [posterData, regionsData, tagsData] = await Promise.all([
                    fetchMediaByType("image", props.token),
                    fetchRegions(props.token),
                    fetchTags(props.token)
                ]);

                setDropdownData({
                    regions: regionsData,
                    tags: tagsData,
                    posters: posterData,
                });
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [props.token]);

    useEffect(() => {
        const fetchTypeData = async () => {
            try {
                const mediaData = await fetchMediaByType(mediaType, props.token);
                setMediaList(mediaData);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchTypeData();
    }, [mediaType, props.token]);

    const handleMediaSelect = (media) => {
        setSelectedMedia(media);
        const region = dropdownData.regions.find(region => region.id === media.regionId);
        const poster = dropdownData.posters.find(poster => poster.id === media.posterId);
        fetchTagByMediaId(media.id, props.token).then(tags => {
            if (!tags || tags.length === 0) {
                tags = [];
            }
            setFormData(prev => ({ ...prev, selectedTags: tags }));
        });
        setFormData(prev => ({
            ...prev,
            name: media.name,
            type: media.type,
            description: media.description || "",
            s3Key: media.s3Key,
            selectedRegion: region,
            selectedPoster: poster,
        }));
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
                        s3Key: getS3Uri(formData.type, formData.s3Key),
                        regionId: formData.selectedRegion?.id,
                        tags: formData.selectedTags.map(tag => tag.id)
                    })
                }
            );

            if (response.ok) {
                alert("Media updated successfully!");
                fetchMediaByType(formData.type, props.token).then(setMediaList);
            } else {
                alert("Failed to update media");
            }
        } catch (error) {
            console.error("Error updating media:", error);
        }
    };

    const handleDeleteMedia = async (mediaId, e) => {
        e.stopPropagation(); // Prevent triggering the media selection
        
        if (!window.confirm('Are you sure you want to delete this media?')) {
            return;
        }

        try {
            const response = await fetch(
                `${global.config.BACKEND_URL}toRaceWithMe/metadata/media`,
                {
                    method: "DELETE",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: props.token
                    },
                    body: JSON.stringify({ id: mediaId })
                }
            );

            if (response.ok) {
                // Clear selection if deleted media was selected
                if (selectedMedia?.id === mediaId) {
                    setSelectedMedia(null);
                    setFormData({
                        name: "",
                        type: "",
                        description: "",
                        s3Key: "",
                        selectedRegion: null,
                        selectedTags: [],
                        selectedPoster: null
                    });
                }
                alert("Media deleted successfully!");
                // Refresh the media list
                fetchMediaByType(mediaType, props.token).then(setMediaList);
            } else {
                alert("Failed to delete media");
            }
        } catch (error) {
            console.error("Error deleting media:", error);
            alert("Error deleting media");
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
                            <div key={media.id} className="d-flex align-items-center">
                                <button
                                    className={`list-group-item list-group-item-action flex-grow-1 ${
                                        selectedMedia?.id === media.id ? "active" : ""
                                    }`}
                                    onClick={() => handleMediaSelect(media)}
                                >
                                    {media.name}
                                </button>
                                <button
                                    className="btn btn-danger btn-sm ml-2"
                                    onClick={(e) => handleDeleteMedia(media.id, e)}
                                    style={{ marginLeft: '8px' }}
                                >
                                    Delete
                                </button>
                            </div>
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
                                onCreateRegion={() => fetchRegions(props.token).then(regionData => { setDropdownData(prev => ({ ...prev, regions: regionData })) })}
                                onCreateTag={() => fetchTags(props.token).then(tagData => { setDropdownData(prev => ({ ...prev, tags: tagData })) })}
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