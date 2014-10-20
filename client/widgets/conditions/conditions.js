// ---------------------------------------------------------------------------------------------------------------------
// This widget display the current conditions affecting the character at the moment.
//
// @module conditions.js
// ---------------------------------------------------------------------------------------------------------------------

function ConditionsFactory($modal, $socket)
{
    var socket = $socket.channel('/dnd4e');

    function ConditionsController($scope)
    {
        socket.emit('get conditions', $scope.char.baseChar, function(error, conditions)
        {
            if(error)
            {
                //TODO: Handle errors.
                console.error(error);
            }
            else
            {
                $scope.conditions = conditions;
            } // end if
        });

        //--------------------------------------------------------------------------------------------------------------
        // Functions
        //--------------------------------------------------------------------------------------------------------------

        $scope.addCondition = function()
        {
            var opts = {
                backdrop: true,
                keyboard: true,
                backdropClick: true,
                templateUrl: '/systems/dnd4e/client/widgets/conditions/newcond/newcond.html'
            };

            var dlg = $modal.open(opts);
            dlg.result.then(function(result)
            {
                if(result)
                {
                    socket.emit('add condition', $scope.char.baseChar, result, function(error, condition)
                    {
                        if(error)
                        {
                            //TODO: Handle errors
                            console.error(error);
                        }
                        else
                        {
                            $scope.conditions.push(condition);
                        } // end if
                    });
                } // end if
            });
        }; // end addCondition

        $scope.removeCondition = function(index)
        {
            var cond = $scope.conditions[index];

            socket.emit('delete condition', cond.id, function(error)
            {
                if(error)
                {
                    //TODO: Handle errors
                    console.error(error);
                }
                else
                {
                    $scope.conditions.splice(index, 1);
                } // end if
            });
        }; // end removeCondition
    } // end ConditionsController

    // Directive declaration
    return {
        restrict: 'E',
        scope: true,
        templateUrl: '/systems/dnd4e/client/widgets/conditions/conditions.html',
        controller: ['$scope', ConditionsController]
    }
} // end ConditionsFactory

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.widgets').directive('conditions', [
    '$modal',
    '$socket',
    ConditionsFactory
]);

// ---------------------------------------------------------------------------------------------------------------------