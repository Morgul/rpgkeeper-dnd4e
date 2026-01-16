//----------------------------------------------------------------------------------------------------------------------
// A control for detail tabs
//
// @module detail-tabs.js
//----------------------------------------------------------------------------------------------------------------------

module.controller('RollButtonCtrl', function($scope, $timeout, $rolls)
{
    $scope.result = false;

    var title = $scope.rollTitle() || $scope.roll.title || $scope.title;

    $scope.doRoll = function(event)
    {
        if(!$scope.result)
        {
            //console.log('roll', $scope.context);
            $scope.result = $rolls.rollDice(title, $scope.roll().roll, $scope.context());

            $timeout(function()
            {
                if($scope.result)
                {
                    $(event.target).click();
                } // end if
            }, 10000);
        }
        else
        {
            // Delay, so we don't notice the value changing to 'false'
            $timeout(function()
            {
                // Clear result
                $scope.result = false;
            }, 200);
        }  // end if
    }; // end doRoll
});

//----------------------------------------------------------------------------------------------------------------------

var module = angular.module('rpgkeeper.systems.widgets');

module.directive('rollButton', function() {
    return {
        restrict: 'E',
        scope: {
            roll: "&",
            context: "&",
            title: "=",
            rollTitle: "&",
            class: "@",
            icon: "="
        },
		templateUrl: '/systems/dnd4e-old/widgets/rollbutton/rollbutton.html',
        controller: 'RollButtonCtrl'
    }
});

//----------------------------------------------------------------------------------------------------------------------
