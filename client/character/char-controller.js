// ---------------------------------------------------------------------------------------------------------------------
// Main page controller
//
// @module char_controller.js
// ---------------------------------------------------------------------------------------------------------------------

function DnD4eCharController($scope, charService, models)
{
    // Ensure our character has appropriate defaults
    charService.buildDefaults();

    // Expose these to the scope
    $scope.base = models.base;
    $scope.char = models.character;
    $scope.charSVC = charService;
} // end DnD4eCharController

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.controllers').controller('DnD4eCharController', [
    '$scope',
    'CharacterService',
    'PageModelService',
    DnD4eCharController
]);

// ---------------------------------------------------------------------------------------------------------------------