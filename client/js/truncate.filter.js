//----------------------------------------------------------------------------------------------------------------------
// Truncates a string to a specific number of characters
//
// @module truncate.filter.js
//----------------------------------------------------------------------------------------------------------------------

function TruncateFilter()
{
    return function(string, limit)
    {
        if (!limit || string.length <= limit)
        {
            return string;
        }
        else
        {
            return string.slice(0, limit - 3) + '...'
        } // end if
    }
};

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.filters').filter('truncate', [TruncateFilter]);

//----------------------------------------------------------------------------------------------------------------------