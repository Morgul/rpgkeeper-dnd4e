// ---------------------------------------------------------------------------------------------------------------------
// Main page controller
//
// @module char_controller.js
// ---------------------------------------------------------------------------------------------------------------------

function DnD4eCharController($scope, models)
{
    $scope.base = models.base;
    $scope.char = models.character;
} // end DnD4eCharController

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.controllers').controller('DnD4eCharController', [
    '$scope',
    'PageModelService',
    DnD4eCharController
]);

// ---------------------------------------------------------------------------------------------------------------------