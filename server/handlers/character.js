//----------------------------------------------------------------------------------------------------------------------
// SocketHandler for Character.
//
// @module character_handler
//----------------------------------------------------------------------------------------------------------------------

var models = require('./../models');

//----------------------------------------------------------------------------------------------------------------------

function CharHandler(socket, user)
{
    socket.on('get character', function(charID, callback)
    {
        models.Character.filter({ baseChar: charID, user_id: user.email }).run()
            .then(function(chars)
            {
                var char;
                if(chars.length)
                {
                    char = chars[0];
                    callback(null, char);
                }
                else
                {
                    // Build our new character
                    char = new models.Character({ baseChar: charID });
                    char.user_id = user.email;
                    char.save()
                        .then(function()
                        {
                            callback(null, char);
                        })
                        .error(function(error)
                        {
                            callback({ type: 'danger', message: "Error encountered while building character:"
                                + error.stack || error.message || error.toString() });
                        });
                } // end if
            })
            .error(function(error)
            {
                callback({ type: 'danger', message: "Error encountered while getting character:"
                    + error.stack || error.message || error.toString() });
            });
    }); // end 'get character'

    socket.on('update character', function(character, callback)
    {
        callback = callback || function(){};

        models.Character.get(character.baseChar).run()
            .then(function(charModel)
            {
                if(character.user_id == user.email)
                {
                    charModel.merge(character);
                    charModel.save().then(function()
                    {
                        callback();
                    });
                }
                else
                {
                    console.error("Attempt to update character that does not belong to the user!");
                    callback({ type: 'danger', message: "Attempt to update character that does not belong to the user!" });
                } // end if
            });
    }); // end 'update character'
} // end CharHandler

//----------------------------------------------------------------------------------------------------------------------

module.exports = CharHandler;

//----------------------------------------------------------------------------------------------------------------------