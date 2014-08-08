// ---------------------------------------------------------------------------------------------------------------------
// Main page controller
//
// @module char_controller.js
// ---------------------------------------------------------------------------------------------------------------------

function DnD4eCharController($scope, dnd4eChar)
{
} // end DnD4eCharController

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.controllers').directive('DnD4eCharController', ['$scope', 'dnd4eChar', DnD4eCharController]);

// ---------------------------------------------------------------------------------------------------------------------
// ---------------------------------------------------------------------------------------------------------------------
// Gets the character as one nice, big, unified object, with local storage support.
//
// @module char_service.js
// ---------------------------------------------------------------------------------------------------------------------

function LocalStore(path)
{
    this.path = path + '.';
} // end LocalStore

LocalStore.prototype.get = function(key, defaultVal)
{
    var valStr = localStorage[this.path + key];

    if(valStr)
    {
        return angular.fromJson(valStr);
    }
    else
    {
        return defaultVal;
    } // end if
}; // end get

LocalStore.prototype.set = function(key, object)
{
    localStorage[this.path + key] = angular.toJson(object);
}; // end set

// ---------------------------------------------------------------------------------------------------------------------

function DnD4eCharacter($socket, $character)
{
    this.$socket = $socket.channel('/dnd4e');
    this.$charService = $character;
    this.$delta = {};
    this.$remove = [];

    //XXX: DEBUGGING
    window.char = this;

    // Local storage vars
    this.$store = new LocalStore('rpgk.dnd4e');

    // Build our properties
    this.$$buildProperties();

    // Load any local-storage character we have.
    this.$$loadFromLocal();

    if(!this._dirty)
    {
        // Merge in the system character from the database
        _.merge(this, this.$charService.system);
    } // end if
} // end DnD4eCharacterService

DnD4eCharacter.prototype = {
}; // end prototype

// ---------------------------------------------------------------------------------------------------------------------
// Internal API
// ---------------------------------------------------------------------------------------------------------------------

DnD4eCharacter.prototype.toJSON = function()
{
    return _.omit(this, [
        'portrait',
        'thumbnail',
        'description',
        'backstory'
    ]);
}; // end toJSON

DnD4eCharacter.prototype.$$buildProperties = function()
{
    var self = this;

    // Base character
    Object.defineProperties(this, {
        id: {
            enumerable: true,
            get: function(){ return self.$charService.base.id; }
        },
        name: {
            enumerable: true,
            get: function(){ return self.$charService.base.name; },
            set: function(val){ self.$charService.base.name = val; }
        },
        portrait: {
            enumerable: true,
            get: function(){ return self.$charService.base.portrait; },
            set: function(val){ self.$charService.base.portrait = val; }
        },
        thumbnail: {
            enumerable: true,
            get: function(){ return self.$charService.base.thumbnail; },
            set: function(val){ self.$charService.base.thumbnail = val; }
        },
        description: {
            enumerable: true,
            get: function(){ return self.$charService.base.description; },
            set: function(val){ self.$charService.base.description = val; }
        },
        backstory: {
            enumerable: true,
            get: function(){ return self.$charService.base.backstory; },
            set: function(val){ self.$charService.base.backstory = val; }
        }
    });
}; // end $$buildProperties

DnD4eCharacter.prototype.$$observeProperties = function()
{
    var self = this;

    // Observe all the objects and sub objects
    Object.observe(this, this.$$handleChanges.bind(this));
    _.forOwn(this, function(prop, name)
    {
        if(name[0] != '$')
        {
            if(_.isPlainObject(prop))
            {
                Object.observe(prop, self.$$handleChanges.bind(self));

                _.forOwn(prop, function(sub, name)
                {
                    if(name[0] != '$')
                    {
                        if(_.isPlainObject(sub))
                        {
                            Object.observe(sub, self.$$handleChanges.bind(self));
                        }
                        else if(_.isArray(sub))
                        {
                            Array.observe(sub, self.$$handleChanges.bind(self));
                        } // end if
                    } // end if
                })
            }
            else if(_.isArray(prop))
            {
                Array.observe(prop, self.$$handleChanges.bind(self));
            } // end if
        } // end if
    });
}; // end $$observeProperties

DnD4eCharacter.prototype.$$clearInternalChar = function()
{
    // Empty out our properties
    this.languages = [];
    this.abilities = {};
    this.initiative = {};
    this.passivePerception = {};
    this.passiveInsight = {};
    this.speed = {};
    this.defenses = {
        armorClass: {},
        fortitude: {},
        reflex: {},
        will: {}
    };
    this.hitpoints = {};
    this.surges = {};
    this.currency = {};
}; // end $$clearInternalChar

DnD4eCharacter.prototype.$$loadFromLocal = function()
{
    // Start with a fresh local object
    this.$$clearInternalChar();

    // Load from local storage
    var local = this.$store.get(this.id) || {};

    // Merge in local changes to our in-memory representation
    _.merge(this, local);

    // Start observing our object
    this.$$observeProperties();
}; // end $$loadFromLocal

DnD4eCharacter.prototype.$$handleChanges = function(changes)
{
    var self = this;

    changes.forEach(function(change)
    {
        // Ignore special properties
        if(change.name[0] == '$' || change.name == '_dirty')
        {
            return;
        } // end if

        switch(change.type)
        {
            case 'add':
            case 'update':
                if(_.isArray(change.object))
                {
                    var name;
                    _.forOwn(self, function(value, key)
                    {
                        if(value === change.object)
                        {
                            name = key;
                        } // end if
                    });

                    var tmp = {};
                    tmp[name] = change.object;
                    _.merge(self.$delta, tmp);
                    break;
                }
                else
                {
                    //TODO: It would be nice not to special case this...
                    var defName = _.findKey(self.defenses, change.object);

                    if(defName)
                    {
                        var defs = {};
                        defs[defName] = {};
                        defs[defName][change.name] = change.object[change.name];

                        _.merge(self.$delta, { defenses: defs });
                    }
                    else
                    {
                        self.$delta[change.name] = change.object[change.name];
                    } // end if
                } // end if
                break;

            case 'splice':
                var name;
                _.forOwn(self, function(value, key)
                {
                    if(value === change.object)
                    {
                        name = key;
                    } // end if
                });

                var tmp = {};
                tmp[name] = change.object;
                _.merge(self.$delta, tmp);
                break;

            case 'delete':
                self.$remove.push(change.name);
                break;
        } // end switch
    });

    // We haven't synced to the database yet.
    this._dirty = true;

    this.$syncLocal();
}; // end $$handleChanges

// ---------------------------------------------------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------------------------------------------------

DnD4eCharacter.prototype.$syncLocal = function()
{
    this.$store.set(this.id, this);
}; // end $$syncLocal

DnD4eCharacter.prototype.$save = function()
{
    this._dirty = false;

    //TODO: Send a delta update over socket.io
    if(!_.isEmpty(this.$delta) || !_.isEmpty(this.$remove))
    {
        console.log('delta:', this.$delta);
        console.log('remove:', this.$remove);

        this.$delta = {};
        this.$remove = [];
    } // end if
}; // end $save

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.services').service('dnd4eChar', ['$socket', '$character', DnD4eCharacter]);

// ---------------------------------------------------------------------------------------------------------------------
// ---------------------------------------------------------------------------------------------------------------------
// A notes service
//
// @module notes.service.js
// ---------------------------------------------------------------------------------------------------------------------

function NoteService($socket, $q, $character)
{
    this.socket = $socket.channel('/dnd4e');
    this.charService = $character;
    this.promise = $q
} // end NoteService

NoteService.prototype = {
    get character(){
        return (this.charService || {}).system;
    }
};

NoteService.prototype.getAll = function()
{
    var defer = this.promise.defer();

    this.socket.emit('get notes', this.character.baseChar, function(error, notes)
    {
        if(error)
        {
            defer.reject(error);
        }
        else
        {
            defer.resolve(notes);
        } // end if
    });

    return defer.promise;
}; // end getAll

NoteService.prototype.add = function(note)
{
    var defer = this.promise.defer();

    note.char_id = this.character.baseChar;

    this.socket.emit('add note', note, function(error, note)
    {
        if(error)
        {
            defer.reject(error);
        }
        else
        {
            defer.resolve(note);
        } // end if
    });

    return defer.promise;
}; // end add

NoteService.prototype.update = function(note)
{
    var defer = this.promise.defer();

    this.socket.emit('update note', note, function(error)
    {
        if(error)
        {
            defer.reject(error);
        }
        else
        {
            defer.resolve();
        } // end if
    });

    return defer.promise;
}; // end update

NoteService.prototype.delete = function(note)
{
    var defer = this.promise.defer();

    this.socket.emit('delete note', note.id, function(error)
    {
        if(error)
        {
            defer.reject(error);
        }
        else
        {
            defer.resolve();
        } // end if
    });

    return defer.promise;
}; // end delete

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.services').service('noteService', ['$socket', '$q', '$character', NoteService]);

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

                // Always start on the first tab
                $scope.notes[0].active = true;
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