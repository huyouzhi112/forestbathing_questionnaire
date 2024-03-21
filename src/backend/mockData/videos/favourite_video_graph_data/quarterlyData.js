const QUARTERLY_FAV_VIDEOS = [];

const generateFavVideosGraphData = (favouriteVideoName, timePlayed) => {
  return {
    favouriteVideoName,
    timePlayed,
  };
};

QUARTERLY_FAV_VIDEOS.push(generateFavVideosGraphData("Paris 1", 97));
QUARTERLY_FAV_VIDEOS.push(generateFavVideosGraphData("San Francisco 1", 82));
QUARTERLY_FAV_VIDEOS.push(generateFavVideosGraphData("Sphinx 1", 81));
QUARTERLY_FAV_VIDEOS.push(generateFavVideosGraphData("Queen Street 2", 78));

export default QUARTERLY_FAV_VIDEOS;
