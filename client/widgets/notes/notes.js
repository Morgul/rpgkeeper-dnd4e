// ---------------------------------------------------------------------------------------------------------------------
// Notes widget.
//
// @module notes.js
// ---------------------------------------------------------------------------------------------------------------------

function NotesPageFactory(noteService)
{
    function NotesController($scope, $timeout) {
        $scope.editing = false;
        $scope.newPageInst = {};

        $scope.editor = {
            refresh: false,
            options: {
                lineWrapping : true,
                mode: 'gfm'
            }
        };

        $scope.notes = [];
        noteService.getAll()
            .then(function(notes)
            {
                $scope.notes = notes || [];

                if($scope.notes[0])
                {
                    // Always start on the first tab
                    $scope.notes[0].active = true;
                } // end if
            });

        //--------------------------------------------------------------------------------------------------------------
        // Functions
        //--------------------------------------------------------------------------------------------------------------

        $scope.initTab = function(index, page)
        {
            // Reset our state flags
            $scope.isNew = false;
            $scope.editing = false;

            $scope.editPage = angular.copy(page);
            $scope.editPage.index = index;
        };

        $scope.newPage = function()
        {
            $scope.isNew = true;
            $scope.edit();

            $scope.newPageInst.index = $scope.notes.length;
        }; // end newPage

        $scope.refreshCodeMirror = function()
        {
            $timeout(function()
            {
                $scope.editor.refresh = !$scope.editor.refresh;
            }, 250);
        }; // end refreshCodemirror

        $scope.edit = function()
        {
            $scope.editing = true;
            $scope.refreshCodeMirror();
        }; // end edit

        $scope.save = function()
        {
            $scope.editing = false;

            if($scope.isNew)
            {
                noteService.add($scope.newPageInst)
                    .then(function(note)
                    {
                        $scope.notes.push(note);
                        $scope.newPageInst = {};
                    });
            }
            else
            {
                noteService.update($scope.editPage)
                    .then(function()
                    {
                        // Copy editPage to page
                        var page = $scope.notes[$scope.editPage.index];
                        page.name = $scope.editPage.name;
                        page.content = $scope.editPage.content;
                    });
            } // end if
        }; // end save

        $scope.cancel = function()
        {
            var page = angular.copy($scope.notes[$scope.editPage.index]);
            $scope.editPage.name = page.name;
            $scope.editPage.content = page.content;

            $scope.editing = false;
        }; // end save

        $scope.delete = function(index)
        {
            noteService.delete($scope.notes[index])
                .then(function()
                {
                    $scope.notes.splice(index, 1);
                });
        }; // end delete

        //--------------------------------------------------------------------------------------------------------------
    } // end NotesController

    return {
        restrict: 'E',
        scope: true,
        templateUrl: '/systems/dnd4e/client/widgets/notes/notes.html',
        controller: ['$scope', '$timeout', NotesController]
    }
} // end NotesPageFactory

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.widgets').directive('notesPage', ['noteService', NotesPageFactory]);

// ---------------------------------------------------------------------------------------------------------------------