async function fetchRegions(token) {
    try {
        const response = await fetch(`${global.config.BACKEND_URL}toRaceWithMe/metadata/region`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: token
            }
        });
        const data = await response.json();
        return data.data || [];
    } catch (error) {
        console.error("Error fetching regions:", error);
        return [];
    }
}

async function fetchTags(token) {
    try {
        const response = await fetch(`${global.config.BACKEND_URL}toRaceWithMe/metadata/tag`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: token
            }
        });
        const data = await response.json();
        return data.data || [];
    } catch (error) {
        console.error("Error fetching tags:", error);
        return [];
    }
}

async function fetchMediaByType(mediaType, token) {
    try {
        const response = await fetch(
            `${global.config.BACKEND_URL}toRaceWithMe/metadata/media/type/${mediaType}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token
                }
            }
        );
        const data = await response.json();
        return data.data || [];
    } catch (error) {
        console.error("Error fetching media:", error);
        return [];
    }
}

async function fetchTagByMediaId(mediaId, token) {
    try {
        const response = await fetch(
            `${global.config.BACKEND_URL}toRaceWithMe/metadata/tag/media/${mediaId}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token
                }
            }
        );
        const data = await response.json();
        return data.data || [];
    } catch (error) {
        console.error("Error fetching media:", error);
        return [];
    }
}

const BASE_PREFIX = 'centivizerWeb/public';

function getS3Uri(fileType, s3Key) {
    // Return early if s3Key already has the prefix
    if (s3Key.startsWith(BASE_PREFIX)) {
        return s3Key;
    }

    let prefix = BASE_PREFIX;
    switch(fileType) {
        case 'image':
            prefix = `${BASE_PREFIX}/images`;
            break;
        case 'audio':
            prefix = `${BASE_PREFIX}/sounds`;
            break;
        case 'video':
            prefix = `${BASE_PREFIX}/videos`;
            break;
        default:
            break;
    }
    return `${prefix}/${s3Key}`;
}

function removePrefixFromS3Uri(fileType, s3Key) {
    let prefix = BASE_PREFIX;
    switch(fileType) {
        case 'image':
            prefix = `${BASE_PREFIX}/images/`;
            break;
        case 'audio':
            prefix = `${BASE_PREFIX}/sounds/`;
            break;
        case 'video':
            prefix = `${BASE_PREFIX}/videos/`;
            break;
        default:
            break;
    }
    return s3Key.replace(prefix, '');
}

export {
    fetchRegions,
    fetchTags,
    fetchMediaByType,
    fetchTagByMediaId,
    getS3Uri,
    removePrefixFromS3Uri
};
