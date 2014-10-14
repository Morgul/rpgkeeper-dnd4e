// ---------------------------------------------------------------------------------------------------------------------
// Directive for the biography page
//
// @module bio.js
// ---------------------------------------------------------------------------------------------------------------------
function BioPageFactory()
{
    function BioController($scope, $timeout)
    {
        $scope.genderChoices = [
            "Female",
            "Male",
            "Other"
        ];
        $scope.sizeChoices = [
            "Tiny",
            "Small",
            "Medium",
            "Large",
            "Huge",
            "Gargantuan"
        ];
        $scope.alignmentChoices = [
            "Lawful Good",
            "Good",
            "Unaligned",
            "Evil",
            "Chaotic Evil"
        ];
    } // end BioController

    return {
        restrict: 'E',
        scope: true,
        templateUrl: '/systems/dnd4e/client/widgets/biography/bio.html',
        controller: ['$scope', '$timeout', BioController]
    }
} // end BioPageFactory
// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.widgets').directive('bioPage', [BioPageFactory]);

// ---------------------------------------------------------------------------------------------------------------------