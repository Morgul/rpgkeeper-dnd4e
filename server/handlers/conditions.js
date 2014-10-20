//----------------------------------------------------------------------------------------------------------------------
// Socket handler for character conditions
//
// @module conditions_handler.js
//----------------------------------------------------------------------------------------------------------------------

var models = require('./../models');

//----------------------------------------------------------------------------------------------------------------------

function ConditionsHandler(socket, user)
{
    socket.on('get conditions', function(charID, callback)
    {
        models.Condition.filter({ char_id: charID }).run()
            .then(function(conditions)
            {
                callback(null, conditions);
            })
            .error(function(error)
            {
                callback({ type: 'danger', message: "Error encountered while getting conditions:"
                    + error.stack || error.message || error.toString() });
            });
    }); // end 'get conditions'

    socket.on('add condition', function(charID, condition, callback)
    {
        var cond = new models.Condition({
            char_id: charID,
            description: condition.description,
            duration: condition.duration
        });

        cond.save().then(function()
        {
            callback(null, cond);
        });
    }); // end 'add condition'

    socket.on('delete condition', function(condID, callback)
    {
        models.Condition.get(condID).run()
            .then(function(condition)
            {
                condition.delete();
                callback();
            })
            .catch(models.errors.DocumentNotFound, function()
            {
                callback({ type: 'danger', message: "Error encountered while removing condition: condition not found." });
            })
            .catch(function(error)
            {
                callback({ type: 'danger', message: "Error encountered while removing condition:"
                    + error.stack || error.message || error.toString() });
            });
    }); // end 'delete condition'
} // end ConditionsHandler

//----------------------------------------------------------------------------------------------------------------------

module.exports = ConditionsHandler;

//----------------------------------------------------------------------------------------------------------------------