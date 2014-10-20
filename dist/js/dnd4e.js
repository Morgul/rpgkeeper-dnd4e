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
// ---------------------------------------------------------------------------------------------------------------------
// A notes service
//
// @module notes.service.js
// ---------------------------------------------------------------------------------------------------------------------

function NoteServiceFactory($socket, models)
{
    var socket = $socket.channel('/dnd4e');
    function NoteService()
    {
    } // end NoteService

    NoteService.prototype.getAll = function()
    {
        return new Promise(function(resolve, reject)
        {
            socket.emit('get notes', models.base.id, function(error, notes)
            {
                if(error)
                {
                    reject(error);
                }
                else
                {
                    resolve(notes);
                } // end if
            });
        });
    }; // end getAll

    NoteService.prototype.add = function(note)
    {
        note.char_id = models.base.id;

        return new Promise(function(resolve, reject)
        {
            socket.emit('add note', note, function(error, note)
            {
                if(error)
                {
                    reject(error);
                }
                else
                {
                    resolve(note);
                } // end if
            });
        });
    }; // end add

    NoteService.prototype.update = function(note)
    {
        return new Promise(function(resolve, reject)
        {
            socket.emit('update note', note, function(error)
            {
                if(error)
                {
                    reject(error);
                }
                else
                {
                    resolve();
                } // end if
            });
        });
    }; // end update

    NoteService.prototype.delete = function(note)
    {
        return new Promise(function(resolve, reject)
        {
            socket.emit('delete note', note.id, function(error)
            {
                if(error)
                {
                    reject(error);
                }
                else
                {
                    resolve();
                } // end if
            });
        });
    }; // end delete

    return new NoteService();
} // end NoteServiceFactory

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.services').service('noteService', [
    '$socket',
    'PageModelService',
    NoteServiceFactory
]);

// ---------------------------------------------------------------------------------------------------------------------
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
        controller: ['$scope', '$timeout', RollBtnController]
    }
} // end RollBtnFactory
// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.widgets').directive('roll-btn', [RollBtnFactory]);

// ---------------------------------------------------------------------------------------------------------------------