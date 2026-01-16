// ---------------------------------------------------------------------------------------------------------------------
// Brief description of attributes.js.
//
// @module attributes.js
// ---------------------------------------------------------------------------------------------------------------------

function AttributesFactory()
{
    function AttributesController($scope)
    {
    } // end AttributesController

    return {
        restrict: 'E',
        scope: true,
        templateUrl: "/systems/dnd4e/client/widgets/attributes/attributes.html",
        controller: ['$scope', AttributesController]
    };
} // end SomeServiceFactory

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.widgets').directive('attributes', [
    AttributesFactory
]);

// ---------------------------------------------------------------------------------------------------------------------