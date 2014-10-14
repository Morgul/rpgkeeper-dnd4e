//----------------------------------------------------------------------------------------------------------------------
// System for Dungeons and Dragons 4th Edition
//
// @module system.js
//----------------------------------------------------------------------------------------------------------------------

var path = require('path');
var SocketHandler = require('./server/socket');

//----------------------------------------------------------------------------------------------------------------------

function DnD4eSystem()
{
    this.socketHandler = undefined;

    // Does this system supply mooks and/or characters?
    this.hasMooks = true;
    this.hasCharacters = true;

    //TODO: These are not currently used, and might really just need to be removed entirely.
    // What are the starting templates?
    //this.characterTemplate = 'partials/char.html';
    //this.mookTemplate = 'partials/mook.html';

    // System Details
    this.shortName = "dnd4e";
    this.name = "Dungeons and Dragons 4th Edition";
    this.description = "The DUNGEONS & DRAGONS game is a roleplaying game. In fact, D&D invented the roleplaying " +
        "game and started an industry.\n\n" + "A roleplaying game is a storytelling game that has elements of the " +
        "games of make-believe that many of us played as children. However, a roleplaying game such as D&D provides " +
        "form and structure, with robust gameplay and endless possibilities.\n\n" + "D&D is a fantasy-adventure " +
        "game. You create a character, team up with other characters (your friends), explore a world, and battle " +
        "monsters. While the D&D game uses dice and miniatures, the action takes place in your imagination. There, " +
        "you have the freedom to create anything you can imagine, with an unlimited special effects budget and the " +
        "technology to make anything happen.\n\n" + "What makes the D&D game unique is the Dungeon Master. The DM is " +
        "a person who takes on the role of lead storyteller and game referee. The DM creates adventures for the " +
        "characters and narrates the action for the players. The DM makes D&D infinitely flexible—he or she can " +
        "react to any situation, any twist or turn suggested by the players, to make a D&D adventure vibrant, " +
        "exciting, and unexpected.";

    // Tell rpgkeeper to serve these paths
    this.staticPaths = [
        {
            url: 'partials',
            path: path.join(__dirname, 'partials')
        },
        {
            url: 'dist',
            path: path.join(__dirname, 'dist')
        },
        {
            url: 'client',
            path: path.join(__dirname, 'client')
        }
    ];
} // end DnD4eSystem

DnD4eSystem.prototype.init = function(socketio, callback)
{
    this.socketio = socketio;
    this.socketHandler = new SocketHandler(socketio);

    callback();
}; // end init

//----------------------------------------------------------------------------------------------------------------------

module.exports = new DnD4eSystem();

//----------------------------------------------------------------------------------------------------------------------