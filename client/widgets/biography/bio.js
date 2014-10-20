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

        $scope.chooseDropboxImage = function(type)
        {
            Dropbox.choose({
                extensions: ["images"],
                success: function(files)
                {
                    $scope.$apply(function()
                    {
                        // This is a little obnoxious. Dropbox does not support non-expiring direct links from their
                        // chooser api, however, any file in dropbox can be directly linked to. The solution? Rewrite
                        // the url. Thankfully their 'preview' url is almost exactly the same format as url we need.
                        var link = files[0].link.replace('https://www.', 'https://dl.');
                        $scope.base[type] = link;
                    });
                } // end success
            });
        }; // end chooseDropboxImage

        $scope.clearDropboxImage = function(type)
        {
            $scope.base[type] = "";
        }; // end clearDropboxImage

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