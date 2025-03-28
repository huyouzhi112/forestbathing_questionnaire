import React, { useState, useEffect } from "react";
import { Button } from "react-bootstrap";
import MediaForm from "./MediaForm";
import { removePrefixFromS3Uri, fetchMediaByType, fetchRegions, fetchTags, fetchTagByMediaId } from "./utils";

export default function EditMedia(props) {
    const [mediaType, setMediaType] = useState("video");
    const [mediaList, setMediaList] = useState([]);
    const [filteredMediaList, setFilteredMediaList] = useState([]);
    const [searchKeyword, setSearchKeyword] = useState("");
    const [selectedMedia, setSelectedMedia] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [pageInput, setPageInput] = useState("1"); // Moved to top level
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
                setFilteredMediaList(mediaData);
                // Clear search when media type changes
                setSearchKeyword("");
                setCurrentPage(1); // Reset to first page when changing media type
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchTypeData();
    }, [mediaType, props.token]);

    // Filter media list when search keyword changes
    useEffect(() => {
        if (!searchKeyword) {
            setFilteredMediaList(mediaList);
        } else {
            const filtered = mediaList.filter(media =>
                media.name.toLowerCase().includes(searchKeyword.toLowerCase())
            );
            setFilteredMediaList(filtered);
        }
        setCurrentPage(1); // Reset to first page when search changes
    }, [searchKeyword, mediaList]);

    // Sync input when current page changes
    useEffect(() => {
        setPageInput(currentPage.toString());
    }, [currentPage]);

    // Get current page items
    const getCurrentPageItems = () => {
        const indexOfLastItem = currentPage * itemsPerPage;
        const indexOfFirstItem = indexOfLastItem - itemsPerPage;
        return filteredMediaList.slice(indexOfFirstItem, indexOfLastItem);
    };

    // Calculate total pages
    const totalPages = Math.ceil(filteredMediaList.length / itemsPerPage);

    // Page navigation functions
    const goToPage = (pageNumber) => {
        setCurrentPage(Math.max(1, Math.min(pageNumber, totalPages)));
    };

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
                        s3Key: removePrefixFromS3Uri(formData.type, formData.s3Key),
                        regionId: formData.selectedRegion?.id,
                        tags: formData.selectedTags.map(tag => tag.id)
                    })
                }
            );

            if (response.ok) {
                alert("Media updated successfully!");
                const mediaData = await fetchMediaByType(formData.type, props.token);
                setMediaList(mediaData);
                setFilteredMediaList(mediaData);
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
                const mediaData = await fetchMediaByType(mediaType, props.token);
                setMediaList(mediaData);
                setFilteredMediaList(mediaData);
            } else {
                alert("Failed to delete media");
            }
        } catch (error) {
            console.error("Error deleting media:", error);
            alert("Error deleting media");
        }
    };

    // Handle direct page input
    const handlePageInputChange = (e) => {
        // Allow only numbers
        const value = e.target.value.replace(/[^\d]/g, '');
        setPageInput(value);
    };

    const handlePageInputSubmit = (e) => {
        e.preventDefault();
        const pageNumber = parseInt(pageInput, 10);
        if (pageNumber >= 1 && pageNumber <= totalPages) {
            goToPage(pageNumber);
        } else {
            // Reset input to current page if invalid
            setPageInput(currentPage.toString());
        }
    };

    // Pagination UI elements
    const renderPagination = () => {
        if (totalPages <= 1) return null;

        return (
            <div className="d-flex flex-column mt-3 align-items-center">
                <nav aria-label="Media navigation">
                    <ul className="pagination mb-0">
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => goToPage(1)}>First</button>
                        </li>
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => goToPage(currentPage - 1)}> {'<'} </button>
                        </li>

                        {/* Editable page number */}
                        <li className="page-item">
                            <form onSubmit={handlePageInputSubmit} className="d-flex">
                                <input
                                    type="text"
                                    className="page-link bg-white text-center border border-gray-300 rounded-md shadow-sm text-gray-700 text-sm font-medium cursor-pointer hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    value={pageInput}
                                    onChange={handlePageInputChange}
                                    style={{ 
                                        width: '60px', 
                                        padding: '0.375rem 0.5rem',
                                        border: 'none'
                                    }}
                                    aria-label="Go to page"
                                />
                                <span className="page-link">
                                    of {totalPages}
                                </span>
                            </form>
                        </li>

                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => goToPage(currentPage + 1)}>{'>'}</button>
                        </li>
                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => goToPage(totalPages)}>Last</button>
                        </li>
                    </ul>
                </nav>
                {/* Removed items per page selector from here */}
            </div>
        );
    };

    return (
        <div className="container mt-4">
            <h3 className="mb-4">Edit Media</h3>
            <div className="row">
                <div className="col-md-4">
                    <div className="mb-3">
                        {/* Media type and items per page in same row */}
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <select
                                className="form-control mr-2"
                                value={mediaType}
                                onChange={(e) => setMediaType(e.target.value)}
                                style={{ flexGrow: 1, marginRight: '10px' }}
                            >
                                <option value="video">Video</option>
                                <option value="image">Image</option>
                                <option value="audio">Audio</option>
                            </select>
                            
                            <select
                                className="form-control"
                                style={{ width: 'auto' }}
                                value={itemsPerPage}
                                onChange={(e) => {
                                    setItemsPerPage(Number(e.target.value));
                                    setCurrentPage(1); // Reset to first page when changing items per page
                                }}
                            >
                                <option value={10}>10 per page</option>
                                <option value={25}>25 per page</option>
                                <option value={50}>50 per page</option>
                                <option value={100}>100 per page</option>
                            </select>
                        </div>

                        {/* Search input for filtering media items */}
                        <input
                            type="text"
                            className="form-control mb-3"
                            placeholder="Search media..."
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                        />
                    </div>

                    {/* Left Column - Media List with Pagination */}
                    <div className="list-group">
                        {filteredMediaList.length > 0 ? (
                            <>
                                {getCurrentPageItems().map((media) => (
                                    <div key={media.id} className="d-flex align-items-center">
                                        <button
                                            className={`list-group-item list-group-item-action flex-grow-1 ${selectedMedia?.id === media.id ? "active" : ""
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
                                {renderPagination()}
                            </>
                        ) : (
                            <div className="alert alert-info">
                                No media items found matching your search.
                            </div>
                        )}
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
