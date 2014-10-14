// ---------------------------------------------------------------------------------------------------------------------
// A notes service
//
// @module notes.service.js
// ---------------------------------------------------------------------------------------------------------------------

function NoteServiceFactory($socket, models)
{
    var socket = $socket.channel('/dnd4e');
    function NoteService()
    {
    } // end NoteService

    NoteService.prototype.getAll = function()
    {
        return new Promise(function(resolve, reject)
        {
            socket.emit('get notes', models.base.id, function(error, notes)
            {
                if(error)
                {
                    reject(error);
                }
                else
                {
                    resolve(notes);
                } // end if
            });
        });
    }; // end getAll

    NoteService.prototype.add = function(note)
    {
        note.char_id = models.base.id;

        return new Promise(function(resolve, reject)
        {
            socket.emit('add note', note, function(error, note)
            {
                if(error)
                {
                    reject(error);
                }
                else
                {
                    resolve(note);
                } // end if
            });
        });
    }; // end add

    NoteService.prototype.update = function(note)
    {
        return new Promise(function(resolve, reject)
        {
            socket.emit('update note', note, function(error)
            {
                if(error)
                {
                    reject(error);
                }
                else
                {
                    resolve();
                } // end if
            });
        });
    }; // end update

    NoteService.prototype.delete = function(note)
    {
        return new Promise(function(resolve, reject)
        {
            socket.emit('delete note', note.id, function(error)
            {
                if(error)
                {
                    reject(error);
                }
                else
                {
                    resolve();
                } // end if
            });
        });
    }; // end delete

    return new NoteService();
} // end NoteServiceFactory

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.services').service('noteService', [
    '$socket',
    'PageModelService',
    NoteServiceFactory
]);

// ---------------------------------------------------------------------------------------------------------------------