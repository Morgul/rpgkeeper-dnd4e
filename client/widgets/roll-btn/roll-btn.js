// ---------------------------------------------------------------------------------------------------------------------
// Directive for roll buttons
//
// @module roll-btn.js
// ---------------------------------------------------------------------------------------------------------------------
function RollBtnFactory()
{
    function RollBtnController($scope, $timeout)
    {
    } // end RollBtnController

    return {
        restrict: 'E',
        scope: true,
        templateUrl: '/systems/dnd4e/client/widgets/roll-btn/roll-btn.html',
        controller: ['$scope', '$timeout', RollBtnController],
        replace: true
    }
} // end RollBtnFactory
// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.widgets').directive('rollBtn', [
    RollBtnFactory
]);

// ---------------------------------------------------------------------------------------------------------------------