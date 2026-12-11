/*
 *@reference Eugene McLaughlin
 *Week 13 Data Visualisation Lecture Slides
 *Slide 12
 *
 *Adapting "Test Chart with made-up Numbers" example to display music genres and song count
 * 
 * Slide 17
 * Adapting the example of "Draw the real numbers" where is used fetch()
 * to request stats from the server as well as map() to build another list of genre labels
 * and song counts
 * 
 * Slide 26 
 * Example "A Message for Every Outcome" is adapted (loading, empty-data and error message)
 */

// fetching drawing area (statistics.ejs)

const canvas = document.getElementById("genreChart");

//loading from server the song count
async function loadStatistics(){

    //finding paragraph used for chartMessage
    const message = document.getElementById("chartMessage");

    //waiting for the server to connect, show this message
    message.textContent = "Loading stats";
try{
    const response = await fetch("/api/songs/genres");

    //validation for server response
    if(!response.ok){
        message.textContent = "Statistics could not be loaded.";
        return;
    }

    const genres = await response.json();

    //no songs to display validation
    if (genres.length === 0){
        message.textContent = "There are no songs yet, first add a song to see the statistics!";
        return;
    }

    //creating label and numbers
    const labels = genres.map((genre) => genre._id);
    const counts = genres.map((genre) => genre.count);

    //drawing chart using database
    new Chart(canvas, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Number of songs",
                data: counts
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { precision: 0}
                }
            }
        }
    });

    //loading message is deleted
    message.textContent = "";
} catch(error){
    //chart creating fail
    message.textContent = "Statistics could not be load, please re-try.";
    console.error(error);
}
}

//run when page loads
loadStatistics();

