//----------------------------------------------------------------------------------------------------------------------
// SocketHandler for Notes
//
// @module notes_handler.js
//----------------------------------------------------------------------------------------------------------------------

var models = require('./../models');

//----------------------------------------------------------------------------------------------------------------------

function NotesHandler(socket, user)
{
    socket.on('get notes', function(charID, callback)
    {
        models.Note.filter({ char_id: charID }).orderBy(models.r.row('created')).run()
            .then(function(notes)
            {
                callback(undefined, notes);
            })
            .error(function(error)
            {
                callback({ type: 'danger', message: "Error encountered while getting notes:"
                    + error.stack || error.message || error.toString() });
            });
    }); // end get notes

    socket.on('add note', function(note, callback)
    {
        var noteInst = new models.Note(note);
        noteInst.save()
            .then(function()
            {
                callback(undefined, noteInst);
            })
            .error(function(error)
            {
                callback({ type: 'danger', message: "Error encountered while saving note:"
                    + error.stack || error.message || error.toString() });
            });
    }); // end add note

    socket.on('update note', function(note, callback)
    {
        models.Note.get(note.id).run()
            .then(function(noteInst)
            {
                noteInst.name = note.name;
                noteInst.content = note.content;

                return noteInst.save();
            })
            .then(function()
            {
                callback();
            })
            .error(function(error)
            {
                callback({ type: 'danger', message: "Error encountered while updating note:"
                    + error.stack || error.message || error.toString() });
            });
    }); // end update note

    socket.on('delete note', function(noteID, callback)
    {
        models.Note.get(noteID).run()
            .then(function(note)
            {
                return note.deleteAll();
            })
            .then(function()
            {
                callback();
            })
            .error(function(error)
            {
                callback({ type: 'danger', message: "Error encountered while deleting note:"
                    + error.stack || error.message || error.toString() });
            });
    }); // end delete note
} // end NotesHandler

//----------------------------------------------------------------------------------------------------------------------

module.exports = NotesHandler;

//----------------------------------------------------------------------------------------------------------------------