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
// ---------------------------------------------------------------------------------------------------------------------
// Provides common functions one needs to perform on the character.
//
// @module character-service.js
// ---------------------------------------------------------------------------------------------------------------------

function CharacterServiceFactory(models)
{
    var character = models.character;

    function CharacterService()
    {
        this.genderChoices = [
            "Female",
            "Male",
            "Other"
        ];

        this.sizeChoices = [
            "Tiny",
            "Small",
            "Medium",
            "Large",
            "Huge",
            "Gargantuan"
        ];

        this.alignmentChoices = [
            "Lawful Good",
            "Good",
            "Unaligned",
            "Evil",
            "Chaotic Evil"
        ];

        this.abilityChoices = [
            "none",
            "strength",
            "constitution",
            "dexterity",
            "intelligence",
            "wisdom",
            "charisma"
        ];

        this.powerTypes = [
            "At-Will",
            "Encounter",
            "Daily"
        ];

        this.powerKinds = [
            "Basic Attack",
            "Attack",
            "Utility",
            "Class Feature",
            "Racial"
        ];

        this.actionTypes = [
            "Standard",
            "Move",
            "Immediate Interrupt",
            "Immediate Reaction",
            "Opportunity",
            "Minor",
            "Free",
            "No Action"
        ];

        this.abilities = [
            'strength',
            'constitution',
            'dexterity',
            'intelligence',
            'wisdom',
            'charisma'
        ];
    } // end CharacterService

    // -----------------------------------------------------------------------------------------------------------------

    CharacterService.prototype._buildDefaultSkills = function()
    {
        var skills = [];

        skills.push({name: 'athletics', ability: 'strength', trained: false, armorPenalty: 0});
        skills.push({name: 'endurance', ability: 'constitution', trained: false, armorPenalty: 0});
        skills.push({name: 'acrobatics', ability: 'dexterity', trained: false, armorPenalty: 0});
        skills.push({name: 'stealth', ability: 'dexterity', trained: false, armorPenalty: 0});
        skills.push({name: 'thievery', ability: 'dexterity', trained: false, armorPenalty: 0});
        skills.push({name: 'arcana', ability: 'intelligence', trained: false, armorPenalty: 0});
        skills.push({name: 'history', ability: 'intelligence', trained: false, armorPenalty: 0});
        skills.push({name: 'religion', ability: 'intelligence', trained: false, armorPenalty: 0});
        skills.push({name: 'dungeoneering', ability: 'wisdom', trained: false, armorPenalty: 0});
        skills.push({name: 'heal', ability: 'wisdom', trained: false, armorPenalty: 0});
        skills.push({name: 'insight', ability: 'wisdom', trained: false, armorPenalty: 0});
        skills.push({name: 'nature', ability: 'wisdom', trained: false, armorPenalty: 0});
        skills.push({name: 'perception', ability: 'wisdom', trained: false, armorPenalty: 0});
        skills.push({name: 'bluff', ability: 'charisma', trained: false, armorPenalty: 0});
        skills.push({name: 'diplomacy', ability: 'charisma', trained: false, armorPenalty: 0});
        skills.push({name: 'intimidate', ability: 'charisma', trained: false, armorPenalty: 0});
        skills.push({name: 'streetwise', ability: 'charisma', trained: false, armorPenalty: 0});

        character.skills = skills;
    }; // end _buildDefaultSkills

    CharacterService.prototype.buildDefaults = function()
    {
        // Setup some properties
        Object.defineProperties(character, {
            halfLevel: {
                enumerable: false,
                get: function(){ return Math.floor(character.level / 2); }
            }
        });

        // Check our skills
        if(_.isEmpty(character.skills))
        {
            console.log('building skills!');
            this._buildDefaultSkills();
        } // end if

        // Ensure we have an abilities object
        character.abilities = character.abilities || {};

        // Populate our abilities, if they don't exist
        _.each(this.abilities, function(ability)
        {
            if(!_.isNumber(character.abilities[ability]))
            {
                character.abilities[ability] = 10;
            } // end if
        }); // end _.each

        //FIXME: DEBUGGING
        console.log('character:', character);
        window.character = character;
    }; // end buildDefaults

    // -----------------------------------------------------------------------------------------------------------------
    // Abilities
    // -----------------------------------------------------------------------------------------------------------------

    CharacterService.prototype.calcAbilityMod = function(abilityName)
    {
        var ability = character.abilities[abilityName];

        if(!_.isNumber(ability))
        {
            // This is the same as saying non existent abilities are 10. (This seems like a sane default to me.)
            return 0;
        } // end if

        return Math.floor((ability - 10) / 2);
    }; // end calcAbilityMod

    //------------------------------------------------------------------------------------------------------------------
    // Skills
    //------------------------------------------------------------------------------------------------------------------

    CharacterService.prototype.calcSkill = function(skillName)
    {
        var skill = _.filter(character.skills, { name: skillName })[0];

        if(!skill)
        {
            return 0;
        } // end if

        // Get the ability mod
        var abilityMod = this.calcAbilityMod(skill.ability);

        return character.halfLevel
            + abilityMod
            + (skill.trained ? 5 : 0)
            + (skill.bonuses.feat || 0)
            + (skill.bonuses.racial || 0)
            + (skill.bonuses.misc || 0)
            - (skill.armorPenalty || 0);
    };

    //------------------------------------------------------------------------------------------------------------------

    return new CharacterService();
} // end CharacterServiceFactory

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.services').service('CharacterService', [
    'PageModelService',
    CharacterServiceFactory
]);

// ---------------------------------------------------------------------------------------------------------------------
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
        controller: ['$scope', '$timeout', RollBtnController],
        replace: true
    }
} // end RollBtnFactory
// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.widgets').directive('rollBtn', [
    RollBtnFactory
]);

// ---------------------------------------------------------------------------------------------------------------------
// ---------------------------------------------------------------------------------------------------------------------
// Directive for the biography page
//
// @module bio.js
// ---------------------------------------------------------------------------------------------------------------------
function RPPageFactory()
{
    function RPController($scope, $timeout)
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
    } // end RPController

    return {
        restrict: 'E',
        scope: true,
        templateUrl: '/systems/dnd4e/client/widgets/rp_page/rp.html',
        controller: ['$scope', '$timeout', RPController]
    }
} // end RPPageFactory
// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.widgets').directive('rpPage', [RPPageFactory]);

// ---------------------------------------------------------------------------------------------------------------------