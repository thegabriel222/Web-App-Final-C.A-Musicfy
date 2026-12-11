/*
 * statistics.js
 * 
 * @author: Durval Gabriel, 23367024
 * 
 */


/*Reference
 *
 *@reference Eugene McLaughlin
 * 
 *Week 9 slides NPM Express and EJS SAP
 *
 * Adapted to Musicfy application the exaplme of the Express application and EJS rendering
 * (require("express") , express() and .set() )
 */

const express = require("express"); //Importing express
const app = express(); //Creating Express Application


require("dotenv").config(); //loading from .env
const mongoose = require("mongoose"); //Importing Mongoose
const Song = require("./models/song"); //Importing Song model from songs.js

app.set("view engine", "ejs"); //EJS pages rendering

/*
 *@reference Eugene McLaughlin
 *Week 12, slide 11
 *Express middleware is used to read form fields through "request.body"
 * .use(express.urlencoded({ : });
 * 
 */

//form data is read and available in request.body
app.use(express.urlencoded({extended: true}));

//serves our browser/javaScript / css
app.use(express.static("public"));

app.use("/vendor/chart.js", express.static("node_modules/chart.js/dist"));

/*
 *@reference Eugene McLaughlin
 *Week 11 Tutorial Band Hub, slide 8
 * 
 * Adapted database query aswell as EJS rendering from lecturers example
 */

//Fetch all the songs and sends them to the home page
app.get("/", (request, response) => {
    Song.find().then((songs) => {
        response.render("index", { songs: songs});
    })
    .catch((error) => {
        console.error(error);
        response.status(500).send("Couldn't load the songs");
    });
});

/*
 *@reference Eugene McLaughlin
 *Week 12 CRUD slides 8 to 12
 * 
 *Adapted version of create blog-form
 * 
 *
 */

//Fetching and displaying insertSong form page for adding a song
app.get("/songs/new", (request, response) => {
    response.render("insertSong");
});

/*
 *@reference Eugene McLaughlin
 *Week 12 CRUD: Create, Read, Update, Delete. slides 14-19
 * 
 * Route parameter and findById() is used to display a song
 * single-blog E.G
 */

//Finding a song using MongoDB ID 
app.get("/songs/:id", (request, response) => {
    Song.findById(request.params.id).then((song) => {
        if (!song){
            return response.status(404).send("Song was not found.");
        }

        response.render("song", { song: song});
    })
    .catch((error) => {
        console.error(error);
        response.status(400).send("Couldn't load this song.");
    });
});

/*
 *@reference Eugene McLaughlin
 *Week 12 CRUD, slides 11 to 12
 *
 * form processing/document saving is adapted for saving songs
 */

//Gets the form data and saves the new song input
app.post("/songs", (request, response) => {

    //favorite initiates as false (no)
    let favorite = false;

    /*
     * @reference https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality
     * 
     * Strict equality into an if statement to transmorm "yes" option into true
     * 
     * 
     */ 

    //validator for yes
    if(request.body.favorite === "yes"){
        favorite = true;
    }

    const song = new Song({
        title: request.body.title,
        artist: request.body.artist,
        album: request.body.album,
        genre: request.body.genre,
        year: request.body.year,
        favorite: favorite //boolean value to favorite field
    });

    song.save().then(() => {
        response.redirect("/");
    })
    .catch((error) => {
        console.error(error);
        response.status(400).send("Couldn't save your song");
    });
});

/*
 *@reference Eugene McLaughlin
 *Week 12 CRUD: Create, read, update, delete. Slides 31 to 35
 * 
 * edit-form processing and findByIdAndUpdate() examples are adapted into my code.
 * 
 */

//updating the song selected
app.post("/songs/:id", (request, response) => {

let favorite = false;

if(request.body.favorite === "yes"){
    favorite = true;
}

const updatedSong = {
    title: request.body.title,
    artist: request.body.artist,
    album: request.body.album,
    genre: request.body.genre,
    year: request.body.year,
    favorite: favorite
};


    Song.findByIdAndUpdate(
        request.params.id,
        updatedSong,
        { runValidators: true}
    )
    .then((song) => {
        if (!song){
            return response.status(404).send("Song was not found.");
        }

        response.redirect("/songs/" + request.params.id);
    })
    .catch((error) => {
        console.error(error);
        response.status(400).send("Couldn't update the song requested");
    });
});


//song identified by the URL is deleted
app.delete("/songs/:id", (request, response) => {
    Song.findByIdAndDelete(request.params.id).then((song) => {
        //Handling ID not matching an existing song
        if (!song){
            return response.status(404).send("Song was not found.");
        }

        //Successful deletion confirmation
        response.status(200).json({ message: "Song deleted." });
    })
    .catch((error) => {
        console.error(error);
        response.status(400).send("Couldn't delete the song");
    });
});

//statistics page display section
app.get("/statistics", (request, response) => {
    response.render("statistics");
});

/*
 *@referebce Eugene McLaughlin
 *Week 13 Data Visualisation slides, slide 15
 * 
 * blog has an aggregation example in which was adapted in Musicfy to count songs filtered by genre
 * 
 */

//returning number of songs for each genre
app.get("/api/songs/genres", (request, response) => {
    Song.aggregate([
        {
            $group: {
                _id: "$genre",
                count: { $sum: 1}
            }
        }
    ])
    .then((genres) => {
        response.json(genres);
    })
    .catch((error) => {
        console.error(error);
        response.status(500).json({ message: "Loading statistics was not possible."});
    });
});

/*
 *@reference Eugene McLaughlin
 *Week 11 Tutorial (Band Hub) Slide 5
 * 
 * When database connection is successful, start the server (environment variable is used)
 * 
 */

//Initializing hosting service port (3000 while locally)
mongoose.connect(process.env.MONGODATABASE)
.then(() => {
    console.log("MongoDB Connected");

    const port = process.env.PORT || 3000;

    app.listen(port, () => {
        console.log("Musicfy is running on port " +port);
    });
})
.catch((error) => {
    console.error("Connection to Database ha failed:", error);
});

