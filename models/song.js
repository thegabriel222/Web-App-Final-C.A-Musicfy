
/*
 * song.js
 * 
 * @author: Durval Gabriel, 23367024
 * 
 */

 /*
  *@reference Eugene McLaughlin
  *Week 11 Band Hub Tutorial. Slide 6
  * 
  * Pattern schema was used as reference.
  */



const mongoose = require("mongoose"); //Mangoose Imported

const songSchema = new mongoose.Schema({
    title: {
        type: String,
        required : true,
        trim: true
    },
    artist: {
        type: String,
        required: true,
        trim: true
    },
    album: {
        type: String,
        required: true,
        trim: true
    },
    genre: {
        type: String,
        required: true,
        trim: true
    },
    year: {
        type: Number,
        required: true,
        min: 1
    },
    favorite: {
        type: Boolean,
        default: false
    }
});

const Song = mongoose.model("Song", songSchema); //creating a model using the defined schema

module.exports = Song; //model is available to all files
