//----------------------------------------------------------------------------------------------------------------------
// Brief description for socket.js module.
//
// @module socket.js
//----------------------------------------------------------------------------------------------------------------------

var CharHandler = require('./handlers/character');
var CondHandler = require('./handlers/conditions');
var NotesHandler = require('./handlers/notes');

//----------------------------------------------------------------------------------------------------------------------

function SocketHandler(socketio)
{
    socketio.channel('/dnd4e').on('connection', function (socket)
    {
        // A user model instance
        var user = socket.handshake.user;

        // Create our subhandlers
        var ch = new CharHandler(socket, user);
        var cnh = new CondHandler(socket, user);
        var nh = new NotesHandler(socket, user);
    }); // end socketHandler.on('connection')
} // end SocketHandler

//----------------------------------------------------------------------------------------------------------------------

module.exports = SocketHandler;

//----------------------------------------------------------------------------------------------------------------------