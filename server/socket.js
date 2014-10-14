//----------------------------------------------------------------------------------------------------------------------
// Brief description for socket.js module.
//
// @module socket.js
//----------------------------------------------------------------------------------------------------------------------

var CharHandler = require('./character_handler');
var NotesHandler = require('./notes_handler');

//----------------------------------------------------------------------------------------------------------------------

function SocketHandler(socketio)
{
    socketio.channel('/dnd4e').on('connection', function (socket)
    {
        // A user model instance
        var user = socket.handshake.user;

        // Create our subhandlers
        var ch = new CharHandler(socket, user);
        var nh = new NotesHandler(socket, user);
    }); // end socketHandler.on('connection')
} // end SocketHandler

//----------------------------------------------------------------------------------------------------------------------

module.exports = SocketHandler;

//----------------------------------------------------------------------------------------------------------------------