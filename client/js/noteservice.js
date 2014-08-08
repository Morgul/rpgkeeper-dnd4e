// ---------------------------------------------------------------------------------------------------------------------
// A notes service
//
// @module notes.service.js
// ---------------------------------------------------------------------------------------------------------------------

function NoteService($socket, $q, $character)
{
    this.socket = $socket.channel('/dnd4e');
    this.charService = $character;
    this.promise = $q
} // end NoteService

NoteService.prototype = {
    get character(){
        return (this.charService || {}).system;
    }
};

NoteService.prototype.getAll = function()
{
    var defer = this.promise.defer();

    this.socket.emit('get notes', this.character.baseChar, function(error, notes)
    {
        if(error)
        {
            defer.reject(error);
        }
        else
        {
            defer.resolve(notes);
        } // end if
    });

    return defer.promise;
}; // end getAll

NoteService.prototype.add = function(note)
{
    var defer = this.promise.defer();

    note.char_id = this.character.baseChar;

    this.socket.emit('add note', note, function(error, note)
    {
        if(error)
        {
            defer.reject(error);
        }
        else
        {
            defer.resolve(note);
        } // end if
    });

    return defer.promise;
}; // end add

NoteService.prototype.update = function(note)
{
    var defer = this.promise.defer();

    this.socket.emit('update note', note, function(error)
    {
        if(error)
        {
            defer.reject(error);
        }
        else
        {
            defer.resolve();
        } // end if
    });

    return defer.promise;
}; // end update

NoteService.prototype.delete = function(note)
{
    var defer = this.promise.defer();

    this.socket.emit('delete note', note.id, function(error)
    {
        if(error)
        {
            defer.reject(error);
        }
        else
        {
            defer.resolve();
        } // end if
    });

    return defer.promise;
}; // end delete

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.services').service('noteService', ['$socket', '$q', '$character', NoteService]);

// ---------------------------------------------------------------------------------------------------------------------