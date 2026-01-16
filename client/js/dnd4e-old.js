// ---------------------------------------------------------------------------------------------------------------------
// The different calculation functions for dnd4e characters, as a service.
//
// @module dnd4e.char.service.js
// ---------------------------------------------------------------------------------------------------------------------

function Dnd4eCharacter($character, $socket) {
    this.character = $character;
    var self = this;

    //TODO: Turn these into socket.io calls to get these lists from the fields themselves.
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

    this.powerTypes = ["At-Will", "Encounter", "Daily"];
    this.powerKinds = ["Basic Attack", "Attack", "Utility", "Class Feature", "Racial"];
    this.actionTypes = ["Standard", "Move", "Immediate Interrupt", "Immediate Reaction", "Opportunity", "Minor", "Free", "No Action"];

    // Get the possible choices for class
    $socket.channel('/dnd4e-old').emit('get classes', function(error, classes)
    {
        self.classChoices = _.sortBy(classes, 'name');
    });

    // Get the possible choices for feat
    $socket.channel('/dnd4e-old').emit('get feats', function(error, feats)
    {
        self.featChoices = _.sortBy(feats, 'name');
    });

    // Get the possible choices for power
    $socket.channel('/dnd4e-old').emit('get powers', function(error, powers)
    {
        self.powerChoices = _.sortBy(powers, 'name');
    });
} // end Dnd4eCharacter

Dnd4eCharacter.prototype = {
    get sysChar() {
        return (this.character || {}).system;
    }
};

Dnd4eCharacter.prototype.addClass = function(classInst) {
    this.classChoices.push(classInst);
    this.classChoices = _.sortBy(this.classChoices, 'name');
}; // end addClass

Dnd4eCharacter.prototype.addFeat = function(feat) {
    this.featChoices.push(feat);
    this.featChoices = _.sortBy(this.featChoices, 'name');
}; // end addFeat

Dnd4eCharacter.prototype.addPower = function(power) {
    this.powerChoices.push(power);
    this.powerChoices = _.sortBy(this.powerChoices, 'name');
}; // end addPower

//------------------------------------------------------------------------------------------------------------------
// Abilities
//------------------------------------------------------------------------------------------------------------------

Dnd4eCharacter.prototype.calcAbilityMod = function(abilityScore)
{
    var origAbility;
    if(typeof abilityScore == 'string')
    {
        origAbility = angular.copy(abilityScore);
        abilityScore = (this.sysChar || {})[abilityScore];
    } // end if

    abilityScore = abilityScore || 0;
    var score = Math.floor((abilityScore - 10) / 2);

    // If we've calculated a named ability, let's save that off in our character.
    if(origAbility)
    {
        this.sysChar[origAbility + 'Mod'] = score;
    } // end if

    return score;
};

//------------------------------------------------------------------------------------------------------------------
// Combat Statistics
//------------------------------------------------------------------------------------------------------------------

Dnd4eCharacter.prototype.calcInitiative = function()
{
    return this.sysChar.halfLevel + this.calcAbilityMod('dexterity')
        + parseInt(this.sysChar.initiativeMisc || 0) + parseInt(this.sysChar.initiativeFeat || 0);
};

//------------------------------------------------------------------------------------------------------------------
// Defenses
//------------------------------------------------------------------------------------------------------------------

Dnd4eCharacter.prototype.calcArmorClass = function()
{
    // This lets the UI use 'none' for the case where you don't get your armor bonus
    var abilityMod = this.sysChar.armorAbility != 'none' ? this.calcAbilityMod(this.sysChar.armorAbility) : 0;

    return 10 + this.sysChar.halfLevel + abilityMod + parseInt(this.sysChar.armorBonus || 0)
        + parseInt(this.sysChar.armorShieldBonus || 0) + parseInt(this.sysChar.armorEnh || 0)
        + parseInt(this.sysChar.armorMisc || 0);
};

Dnd4eCharacter.prototype.calcFortDef = function()
{
    var abilityMod = Math.max(this.calcAbilityMod('strength'), this.calcAbilityMod('constitution'));
    return 10 + this.sysChar.halfLevel + abilityMod + parseInt(this.sysChar.fortClassBonus || 0)
        + parseInt(this.sysChar.fortEnh || 0) + parseInt(this.sysChar.fortMisc || 0);
};

Dnd4eCharacter.prototype.calcRefDef = function()
{
    var abilityMod = Math.max(this.calcAbilityMod('dexterity'), this.calcAbilityMod('intelligence'));
    return 10 + this.sysChar.halfLevel + abilityMod + parseInt(this.sysChar.refClassBonus || 0)
        + parseInt(this.sysChar.refShieldBonus || 0) + parseInt(this.sysChar.refEnh || 0)
        + parseInt(this.sysChar.refMisc || 0);
};

Dnd4eCharacter.prototype.calcWillDef = function()
{
    var abilityMod = Math.max(this.calcAbilityMod('wisdom'), this.calcAbilityMod('charisma'));
    return 10 + this.sysChar.halfLevel + abilityMod + parseInt(this.sysChar.willClassBonus || 0)
        + parseInt(this.sysChar.willEnh || 0) + parseInt(this.sysChar.willMisc || 0);
};

//------------------------------------------------------------------------------------------------------------------
// Skills
//------------------------------------------------------------------------------------------------------------------

Dnd4eCharacter.prototype.calcSkill = function(skill)
{
    var abilityMod = this.calcAbilityMod(skill.ability);

    return this.sysChar.halfLevel + abilityMod + (skill.trained ? 5 : 0) + parseInt(skill.racial || 0)
        + parseInt(skill.misc || 0) - parseInt(skill.armorPenalty || 0);
};


// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.services').service('$dnd4echar', ['$character', '$socket', Dnd4eCharacter]);

// ---------------------------------------------------------------------------------------------------------------------
// ---------------------------------------------------------------------------------------------------------------------
// Controllers for the various modals we pop.
//
// @module dnd4e.modals.controllers.js
// ---------------------------------------------------------------------------------------------------------------------

// Put this at the top so I don't have to massively rewrite this file. Honestly, it's not worth it.
var module = angular.module('rpgkeeper.systems.controllers');

// ---------------------------------------------------------------------------------------------------------------------

module.controller('RollHelpCtrl', function($scope, $modalInstance, sysChar)
{
    $scope.sysChar = sysChar;
    $scope.close = function()
    {
        $modalInstance.dismiss('cancel');
    }; // end close
});

//----------------------------------------------------------------------------------------------------------------------

module.controller('AddClassModalCtrl', function($scope, $modalInstance)
{
    $scope.newClass = {};

    $scope.cancel = function()
    {
        $modalInstance.dismiss('cancel');
    }; // end cancel

    $scope.add = function(global)
    {
        $scope.newClass.global = global;
        $modalInstance.close($scope.newClass);
    }; // end add
});

module.controller('EditClassModalCtrl', function($scope, $dnd4echar, $modalInstance)
{
    $scope.class = $dnd4echar.classChoices[0];
    $scope.classChoices = $dnd4echar.classChoices;

    $scope.cancel = function()
    {
        $modalInstance.dismiss('cancel');
    }; // end cancel

    $scope.save = function(dndClass)
    {
        $modalInstance.close(dndClass);
    }; // end save
});

//----------------------------------------------------------------------------------------------------------------------

module.controller('AddSkillModalCtrl', function($scope, $modalInstance)
{
    $scope.newSkill = {};
    $scope.abilities = [
        {
            name: "Strength",
            value: "strength"
        },
        {
            name: "Constitution",
            value: "constitution"
        },
        {
            name: "Dexterity",
            value: "dexterity"
        },
        {
            name: "Intelligence",
            value: "intelligence"
        },
        {
            name: "Wisdom",
            value: "wisdom"
        },
        {
            name: "Charisma",
            value: "charisma"
        }
    ];

    $scope.cancel = function()
    {
        $modalInstance.dismiss('cancel');
    }; // end close

    $scope.add = function()
    {
        $modalInstance.close($scope.newSkill);
    }; // end add
});

//----------------------------------------------------------------------------------------------------------------------

module.controller('EditFeatModalCtrl', function($scope, $dnd4echar, $modalInstance, feat)
{
    $scope.featChoices = $dnd4echar.featChoices;
    $scope.feat = feat || $dnd4echar.featChoices[0];

    $scope.cancel = function()
    {
        $modalInstance.dismiss('cancel');
    }; // end close

    $scope.save = function(feat)
    {
        $modalInstance.close(feat);
    }; // end save
});

//----------------------------------------------------------------------------------------------------------------------

module.controller('EditFeatRefModalCtrl', function($scope, $modalInstance, featRef, editFeat)
{
    $scope.featRef = featRef;

    $scope.edit = function(feat, event)
    {
        $modalInstance.dismiss('cancel');
        editFeat(feat, event);
    }; // end edit

    $scope.cancel = function()
    {
        $modalInstance.dismiss('cancel');
    }; // end cancel

    $scope.add = function()
    {
        $modalInstance.close($scope.featRef);
    }; // end save
});

//----------------------------------------------------------------------------------------------------------------------

module.controller('AddFeatModalCtrl', function($scope, $dnd4echar, $modalInstance)
{
    $scope.featChoices = $dnd4echar.featChoices;
    $scope.chosenFeat = "";
    $scope.newFeat = {};

    $scope.cancel = function()
    {
        $modalInstance.dismiss('cancel');
    }; // end close

    $scope.add = function(chosenFeat, global)
    {
        // If we pick one from the list, we simply set newFeat to the one we selected
        if(chosenFeat)
        {
            // Specify that we're using an existing feat
            chosenFeat.exists = true;

            // Copy over the notes object
            chosenFeat.notes = $scope.newFeat.notes;

            // Copy the feats object over newFeat
            $scope.newFeat = chosenFeat;
        } // end if

        // Store whether or not this should be added globally.
        $scope.newFeat.global = global;

        $modalInstance.close($scope.newFeat);
    }; // end save
});

//----------------------------------------------------------------------------------------------------------------------

module.controller('EditPowerModalCtrl', function($scope, $dnd4echar, $modalInstance, power)
{
    $scope.powerChoices = $dnd4echar.powerChoices;
    $scope.powerKinds = $dnd4echar.powerKinds;
    $scope.powerTypes = $dnd4echar.powerTypes;
    $scope.actionTypes = $dnd4echar.actionTypes;

    $scope.power = power || {};
    $scope.power.keywords = $scope.power.keywords || [];

    $scope.cancel = function()
    {
        $modalInstance.dismiss('cancel');
    }; // end cancel

    $scope.save = function(power)
    {
        $modalInstance.close(power);
    }; // end save
});

//----------------------------------------------------------------------------------------------------------------------

module.controller('EditPowerRefModalCtrl', function($scope, $modalInstance, powerRef, editPower)
{
    $scope.powerRef = powerRef;

    $scope.edit = function(power, event)
    {
        $modalInstance.dismiss('cancel');
        editPower(power, event);
    }; // end edit

    $scope.cancel = function()
    {
        $modalInstance.dismiss('cancel');
    }; // end cancel

    $scope.add = function()
    {
        if(!$scope.powerRef.notes)
        {
            $scope.powerRef.notes = "";
        } // end if

        $modalInstance.close($scope.powerRef);
    }; // end save
});

//----------------------------------------------------------------------------------------------------------------------

module.controller('AddPowerModalCtrl', function($scope, $dnd4echar, $modalInstance)
{
    $scope.powerChoices = $dnd4echar.powerChoices;
    $scope.powerKinds = $dnd4echar.powerKinds;
    $scope.powerTypes = $dnd4echar.powerTypes;
    $scope.actionTypes = $dnd4echar.actionTypes;

    $scope.chosenPower = "";
    $scope.newPower = {
        keywords: [],
        sections: [{}],
        maxUses: 1
    };

    $scope.removeSection = function(index)
    {
        $scope.newPower.sections.splice(index, 1);
    }; // end removeSection

    $scope.cancel = function()
    {
        $modalInstance.dismiss('cancel');
    }; // end close

    $scope.add = function(chosenPower, global)
    {
        // If we pick one from the list, we simply set newPower to the one we selected
        if(chosenPower)
        {
            // Specify that we're using an existing power
            chosenPower.exists = true;

            // Copy over the notes object
            chosenPower.notes = $scope.newPower.notes;
            chosenPower.maxUses = $scope.newPower.maxUses;

            // Copy the powers object over newPower
            $scope.newPower = chosenPower;
        }
        else
        {
            /*
            if($scope.newPower.keywords)
            {
                // Split the keywords field
                $scope.newPower.keywords = $scope.newPower.keywords.trim().split(/[, ]+/g);
            } // end if
            */

            // Handle the case of it being 0, null, or ''; the DB needs it to be undefined in those cases.
            if(!$scope.newPower.level)
            {
                $scope.newPower.level = undefined;
            } // end if
        } // end if

        // Store whether or not this should be added globally.
        $scope.newPower.global = global;

        $modalInstance.close($scope.newPower);
    }; // end save
});

//----------------------------------------------------------------------------------------------------------------------

//----------------------------------------------------------------------------------------------------------------------
// Controllers for the simple DnD4e System
//
// @module controllers.js
//----------------------------------------------------------------------------------------------------------------------

function PageController($scope, $timeout, $socket, $character, $dnd4echar, $alerts, $modal)
{
    var self = this;

    this.$scope = $scope;
    this.character = $character;
    this.dnd4echar = $dnd4echar;
    $scope.collapse = {};

    // Setup ignored fields for the character
    $character.ignoreFields(['skills', 'powers', 'feats', 'conditions', 'rolls']);

   //------------------------------------------------------------------------------------------------------------------
    // Watches
    //------------------------------------------------------------------------------------------------------------------

    var skillsRunning = false;

    // Setup watches for skills
    this.sysChar.skills.forEach(function(skill, index)
    {
        $scope.$watch(function(){ return self.sysChar.skills[index]; }, function(newSkill, oldSkill)
        {
            if(oldSkill && oldSkill != newSkill && !skillsRunning)
            {
                skillsRunning = true;
                $timeout(function()
                {
                    // Handle the possibility of empty fields
                    newSkill.misc = newSkill.misc || 0;
                    newSkill.armorPenalty = newSkill.armorPenalty || 0;

                    $scope.updateSkill(newSkill);
                    skillsRunning = false;
                }, 1000);
            } // end if
        }, true);
    });

    //------------------------------------------------------------------------------------------------------------------
    // Roll Help
    //------------------------------------------------------------------------------------------------------------------

    $scope.rollHelp = function() {
        var opts = {
            backdrop: 'static',
            keyboard: true,
            windowClass: "wide",
            resolve: { sysChar: function(){ return $character.system; } },
            templateUrl: '/systems/dnd4e-old/partials/modals/rollhelp.html',
            controller: 'RollHelpCtrl'
        };

        $modal.open(opts);
    }; // end addClass

    //------------------------------------------------------------------------------------------------------------------
    // Classes
    //------------------------------------------------------------------------------------------------------------------

    $scope.addClass = function() {
        var opts = {
            backdrop: 'static',
            keyboard: true,
            templateUrl: '/systems/dnd4e-old/partials/modals/addclass.html',
            controller: 'AddClassModalCtrl'
        };

        $modal.open(opts).result.then(function(result)
        {
            if(result)
            {
                self.dnd4echar.addClass(result);
                self.sysChar.class = result;
                $socket.channel('/dnd4e-old').emit("add class", result, $character.system.baseChar, function(error, character)
                {
                    if(error) {
                        $alerts.addAlert('danger', 'Error adding Class: ' + error.toString());
                    } // end if
                });
            } // end if
        });
    }; // end addClass

    $scope.editClass = function() {
        var opts = {
            backdrop: 'static',
            keyboard: true,
            windowClass: "wide",
            templateUrl: '/systems/dnd4e-old/partials/modals/editclass.html',
            controller: 'EditClassModalCtrl'
        };

        $modal.open(opts).result.then(function(result)
        {
            if(result)
            {
                var idx = self.dnd4echar.classChoices.indexOf(result);
                self.dnd4echar.classChoices.splice(idx, 1, result);
                $socket.channel('/dnd4e-old').emit("update class", result, function(error, classRet)
                {
                    if(error) {
                        $alerts.addAlert('danger', 'Error editing Class: ' + error.toString());
                    } // end if
                });
            } // end if
        });
    }; // end addClass

    //------------------------------------------------------------------------------------------------------------------
    // Skills
    //------------------------------------------------------------------------------------------------------------------

    $scope.getSkill = function(name)
    {
        return _.find($character.system.skills, { name: name });
    }; // end findSkill

    $scope.updateSkill = function(skill)
    {
        var idx = self.sysChar.skills.indexOf(skill);
        self.sysChar.skills.splice(idx, 1, skill);
        $socket.channel('/dnd4e-old').emit("update skill", skill, function(error, skill)
        {
            if(error) {
                $alerts.addAlert('danger', 'Error editing skill: ' + error.toString());
            } // end if
        });
    };

    $scope.addSkill = function() {
        var opts = {
            backdrop: 'static',
            keyboard: true,
            templateUrl: '/systems/dnd4e-old/partials/modals/addskill.html',
            controller: 'AddSkillModalCtrl'
        };

        $modal.open(opts).result.then(function(result)
        {
            if(result)
            {
                self.sysChar().skills.push(result);
                $socket.channel('/dnd4e-old').emit("add skill", result, $character.system.baseChar, function(error, character)
                {
                    if(error) {
                        $alerts.addAlert('danger', 'Error adding skill: ' + error.toString());
                    } // end if
                });
            } // end if
        });
    }; // end addSkill

    //------------------------------------------------------------------------------------------------------------------
    // Feats
    //------------------------------------------------------------------------------------------------------------------

    $scope.addFeat = function() {
        var opts = {
            backdrop: 'static',
            keyboard: true,
            windowClass: "wide",
            templateUrl: '/systems/dnd4e-old/partials/modals/addfeat.html',
            controller: 'AddFeatModalCtrl'
        };

        $modal.open(opts).result.then(function(result)
        {
            if(result)
            {
                self.dnd4echar.addFeat(result);
                self.sysChar.feats.push({ feat: result });
                $socket.channel('/dnd4e-old').emit("add feat", result, $character.system.baseChar, function(error, character)
                {
                    if(error) {
                        $alerts.addAlert('danger', 'Error adding feat: ' + error.toString());
                    } // end if
                });
            } // end if
        });
    }; // end addFeat

    //TODO: Pull out into service.
    $scope.$root.editFeat = function(feat, event) {
        if(feat && feat.stopPropagation !== undefined)
        {
            event = feat;
            feat = undefined;
        } // end if

        if(event && event.stopPropagation)
        {
            event.stopPropagation();
        } // end if

        var opts = {
            backdrop: 'static',
            keyboard: true,
            windowClass: "wide",
            resolve: { feat: function(){ return angular.copy(feat) } },
            templateUrl: '/systems/dnd4e-old/partials/modals/editfeat.html',
            controller: 'EditFeatModalCtrl'
        };

        $modal.open(opts).result.then(function(result)
        {
            if(result)
            {
                // Find the feat in our list of feats, and update it.
                _.assign(_.find(self.sysChar.feats, { feat: { name: feat.name } }).feat, result);
                $socket.channel('/dnd4e-old').emit("update feat", result, function(error, featRet)
                {
                    if(error) {
                        $alerts.addAlert('danger', 'Error adding feat: ' + error.toString());
                    } // end if
                });
            } // end if
        });
    }; // end editFeat

    //------------------------------------------------------------------------------------------------------------------
    // Powers
    //------------------------------------------------------------------------------------------------------------------

    $scope.addPower = function() {
        var opts = {
            backdrop: 'static',
            keyboard: true,
            windowClass: "wide",
            templateUrl: '/systems/dnd4e-old/partials/modals/addpower.html',
            controller: 'AddPowerModalCtrl'
        };

        $modal.open(opts).result.then(function(result)
        {
            if(result)
            {
                self.dnd4echar.addPower(result);
                self.sysChar.powers.push({ power: result });
                $socket.channel('/dnd4e-old').emit("add power", result, $character.system.baseChar, function(error, character)
                {
                    if(error) {
                        $alerts.addAlert('danger', 'Error adding power: ' + error.toString());
                    } // end if
                });
            } // end if
        });
    }; // end addPower

    //TODO: Pull out into service.
    $scope.$root.editPower = function(power, event) {
        if(power && power.stopPropagation !== undefined)
        {
            event = power;
            power = undefined;
        } // end if

        if(event && event.stopPropagation)
        {
            event.stopPropagation();
        } // end if

        var opts = {
            backdrop: 'static',
            keyboard: true,
            windowClass: "wide",
            resolve: { power: function(){ return angular.copy(power) } },
            templateUrl: '/systems/dnd4e-old/partials/modals/editpower.html',
            controller: 'EditPowerModalCtrl'
        };

        $modal.open(opts).result.then(function(result)
        {
            if(result)
            {
                // Find the power in our list of powers, and update it.
                _.assign(_.find(self.sysChar.powers, { power: { name: result.name } }).power, result);

                // Clean the object before updating
                var id = result.$id;
                result = JSON.parse(angular.toJson(result));
                result.$id = id;

                // Apply the update
                $socket.channel('/dnd4e-old').emit("update power", result, function(error)
                {
                    if(error) {
                        $alerts.addAlert('danger', 'Error editing power: ' + error.toString());
                    } // end if
                });
            } // end if
        });
    }; // end editPower

    //------------------------------------------------------------------------------------------------------------------
    // Dropbox
    //------------------------------------------------------------------------------------------------------------------

    $scope.chooseDropboxImage = function()
    {
        Dropbox.choose({
            linkType: "preview",
            extensions: ["images"],
            success: function(files)
            {
                $scope.$apply(function()
                {
                    // This is a little obnoxious. Dropbox does not support non-expiring direct links from their
                    // chooser api, however, any file in dropbox can be directly linked to. The solution? Rewrite
                    // the url. Thankfully their 'preview' url is almost exactly the same format as url we need.
                    var link = files[0].link.replace('https://www.', 'https://dl.');
                    self.baseChar.portrait = link;
                    $socket.emit('update_character', self.baseChar, function(error)
                    {
                        if(error)
                        {
                            console.error(error);
                        } // end if
                    });
                });
            } // end success
        });
    }; // end chooseDropboxImage
} // endPageController

PageController.prototype = {
    get sysChar() {
        return this.character.system;
    },
    set sysChar(val) {
        this.character.system = val;
    },
    get baseChar() {
        return this.character.base;
    },
    set baseChar(val) {
        this.character.base = val;
    },
    get armorClass() {
        return this.dnd4echar.calcArmorClass();
    },
    get fortDef() {
        return this.dnd4echar.calcFortDef();
    },
    get refDef() {
        return this.dnd4echar.calcRefDef();
    },
    get willDef() {
        return this.dnd4echar.calcWillDef();
    },
    get passivePerception() {
        var skill = _.find(this.sysChar.skills, { name: 'perception' });
        return 10 + this.dnd4echar.calcSkill(skill);
    },
    get passiveInsight() {
        var skill = _.find(this.sysChar.skills, { name: 'insight' });
        return 10 + this.dnd4echar.calcSkill(skill);
    },
    get initiative() {
        return this.dnd4echar.calcInitiative();
    }
};

//----------------------------------------------------------------------------------------------------------------------
// Helpers
//----------------------------------------------------------------------------------------------------------------------

function FormatModifierFilter()
{
    return function(value)
    {
        if(parseInt(value) >= 0)
        {
            return "+" + value;
        } // end if

        return value;
    };
} // end FormatModifierFilter

//----------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.controllers').controller('DnD4ePageCtrl', PageController);
angular.module('rpgkeeper.systems.filters').filter('formatModifier', [FormatModifierFilter]);

//----------------------------------------------------------------------------------------------------------------------
//----------------------------------------------------------------------------------------------------------------------
// Truncates a string to a specific number of characters
//
// @module truncate.filter.js
//----------------------------------------------------------------------------------------------------------------------

function TruncateFilter()
{
    return function(string, limit)
    {
        if (!limit || string.length <= limit)
        {
            return string;
        }
        else
        {
            return string.slice(0, limit - 3) + '...'
        } // end if
    }
};

// ---------------------------------------------------------------------------------------------------------------------

angular.module('rpgkeeper.systems.filters').filter('truncate', [TruncateFilter]);

//----------------------------------------------------------------------------------------------------------------------
//----------------------------------------------------------------------------------------------------------------------
// A DnD 4e conditions widget
//
// @module conditions.js
//----------------------------------------------------------------------------------------------------------------------

function ConditionsController($scope, $socket, $character, $alerts, $modal)
{
    this.character = $character;

    $scope.addCondition = function()
    {
        var opts = {
            backdrop: true,
            keyboard: true,
            backdropClick: true,
            templateUrl: '/systems/dnd4e-old/widgets/conditions/addcond.html',
            controller: 'AddCondDialogCtrl'
        };

        $modal.open(opts).result.then(function(result)
        {
            if(result)
            {
                $socket.channel('/dnd4e-old').emit("add condition", result, $character.system.baseChar, function(error, character)
                {
                    if(error) {
                        $alerts.addAlert('danger', 'Error adding condition: ' + error);
                    } // end if
                });

                $character.system.conditions.push(result);
            } // end if
        });
    }; // end addCondition

    $scope.removeCondition = function(cond)
    {
        $socket.channel('/dnd4e-old').emit("remove condition", cond.$id, $character.system.baseChar, function(error, character)
        {
            if(error) {
                $alerts.addAlert('danger', 'Error adding condition: ' + error);
            } // end if
        });

        var idx = $character.system.conditions.indexOf(cond);
        $character.system.conditions.splice(idx, 1);
    }; // end removeCondition
}

ConditionsController.prototype = {
    get sysChar() {
        return this.character.system;
    }
};

//----------------------------------------------------------------------------------------------------------------------

var module = angular.module('rpgkeeper.systems.widgets');

module.controller('AddCondDialogCtrl', function($scope, $modalInstance)
{
    $scope.newCond = {};
    $scope.cancel = function()
    {
        $modalInstance.dismiss('cancel');
    }; // end close

    $scope.add = function()
    {
        $modalInstance.close($scope.newCond);
    }; // end save
}); // end AddCondDialogCtrl

//----------------------------------------------------------------------------------------------------------------------

module.controller('ConditionsCtrl', ['$scope', '$socket', '$character', '$alerts', '$modal', ConditionsController]);

module.directive('conditions', function() {
    return {
        restrict: 'E',
        templateUrl: '/systems/dnd4e-old/widgets/conditions/conditions.html',
        controller: 'ConditionsCtrl',
        controllerAs: 'condsCtrl'
    }
});

//----------------------------------------------------------------------------------------------------------------------

//----------------------------------------------------------------------------------------------------------------------
// A control for detail tabs
//
// @module detail-tabs.js
//----------------------------------------------------------------------------------------------------------------------

function DetailTabsController($scope, $attrs, $character, $rolls, $alerts, $socket)
{
    var self = this;

    this.character = $character;
    this.rollsService = $rolls;

    $scope.newRoll = {
        title: '',
        roll: ''
    };

    $scope.rollEdits = [];
    $scope.showAttributes = $attrs.attributes == "true";

    //------------------------------------------------------------------------------------------------------------------
    // Powers Tab
    //------------------------------------------------------------------------------------------------------------------

    $scope.sortPowerLevel = function(powerRef)
    {
        if(powerRef.power)
        {
            if(!powerRef.power.level)
            {
                // Sort undefineds to the top.
                return 0;
            } // end if
            return powerRef.power.level;
        } // end if
    };

    $scope.sortPowerKind = function(powerRef)
    {
        if(powerRef.power && powerRef.power.type)
        {
            switch(powerRef.power.kind)
            {
                case 'Basic Attack':
                    return 0;
                case 'Attack':
                    return 1;
                case 'Utility':
                    return 2;
                case 'Class Feature':
                    return 3;
                case 'Racial':
                    return 4;
                default:
                    return 999;
            } // end switch
        } // end if
    };

    $scope.sortPowerType = function(powerRef)
    {
        if(powerRef.power && powerRef.power.type)
        {
            switch(powerRef.power.type)
            {
                case 'At-Will':
                    return 0;
                case 'Encounter':
                    return 1;
                case 'Daily':
                    return 2;
                default:
                    return 999;
            } // end switch
        } // end if
    };

    //------------------------------------------------------------------------------------------------------------------
    // Rolls Tab
    //------------------------------------------------------------------------------------------------------------------

    $scope.startAddRoll = function()
    {
        $scope.addStage = 'roll';
    }; // end startAddRoll

    $scope.addRoll = function()
    {
        self.sysChar.rolls.push($scope.newRoll);

        $socket.channel('/dnd4e-old').emit("add roll", $scope.newRoll, self.sysChar.baseChar, function(error, character)
        {
            if(error) {
                $alerts.addAlert('danger', 'Error adding roll: ' + error);
            } // end if
        });

        $scope.newRoll = { title: '', roll: '' };
        $scope.addStage = undefined;
    }; // end addRoll

    $scope.editRoll = function(index)
    {
        $scope.rollEdits[index] = true;
    }; // end editRoll

    $scope.startUpdateRoll = function(index)
    {
        $scope.rollEdits[index] = 'roll';
    }; // end editRoll

    $scope.updateRoll = function(roll, index)
    {
        self.sysChar.rolls[index] = roll;

        $socket.channel('/dnd4e-old').emit("update roll", roll, function(error, rollRet)
        {
            if(error) {
                $alerts.addAlert('danger', 'Error updating roll: ' + error);
            } // end if
        });

        $scope.rollEdits[index] = false;
    }; // end editRoll

    $scope.removeRoll = function(roll)
    {
        var idx = self.sysChar.rolls.indexOf(roll);
        self.sysChar.rolls.splice(idx, 1);

        $socket.channel('/dnd4e-old').emit("remove roll", roll, self.sysChar.baseChar, function(error, character)
        {
            if(error) {
                $alerts.addAlert('danger', 'Error removing roll: ' + error);
            } // end if
        });
    }; // end removeRoll

    //------------------------------------------------------------------------------------------------------------------
}

DetailTabsController.prototype = {
    get sysChar() {
        return this.character.system;
    }
};

//----------------------------------------------------------------------------------------------------------------------

var module = angular.module('rpgkeeper.systems.widgets');

module.controller('DetailTabsCtrl', ['$scope', '$attrs', '$character', '$rolls', '$alerts', '$socket', DetailTabsController]);

module.directive('detailTabs', function() {
    return {
        restrict: 'E',
        scope: true,
		templateUrl: '/systems/dnd4e-old/widgets/detail-tabs/detail-tabs.html',
        controller: 'DetailTabsCtrl',
        controllerAs: 'detailCtrl'
    }
});

//----------------------------------------------------------------------------------------------------------------------

// ---------------------------------------------------------------------------------------------------------------------
// Brief Description of feats.js.
//
// @module feats.js
// ---------------------------------------------------------------------------------------------------------------------

function FeatController($scope, $rootScope, $socket, $character, $alerts, $modal)
{
    var self = this;
    this.character = $character;

    $scope.collapse = angular.copy($scope.toggle);

    // Only disable this if it's explicitly set to false.
    if($scope.editable != false)
    {
        $scope.editable = true;
    } // end if

    // Only disable this if it's explicitly set to false.
    if($scope.removable != false)
    {
        $scope.removeable = true;
    } // end if

    $scope.collapseClick = function()
    {
        if($scope.toggle != undefined) {
            $scope.collapse = !$scope.collapse;
        } // end if
    };

    $scope.editFeatRef = function(featRef, event) {
        event.stopPropagation();

        var opts = {
            backdrop: 'static',
            keyboard: true,
            windowClass: "wide",
            resolve: { featRef: function(){ return angular.copy(featRef); } , editFeat: function(){ return $rootScope.editFeat; }},
            templateUrl: '/systems/dnd4e-old/partials/modals/editfeatref.html',
            controller: 'EditFeatRefModalCtrl'
        };

        $modal.open(opts).result.then(function(result)
        {
            if(result)
            {
                $socket.channel('/dnd4e-old').emit("update featRef", result, function(error, featRefRet)
                {
                    if(error) {
                        $alerts.addAlert('danger', 'Error updating feat: ' + error);
                    } // end if
                });

                var idx = self.sysChar.feats.indexOf(featRef);
                self.sysChar.feats.splice(idx, 1, result);
            } // end if
        });
    }; // end editFeatRef

    $scope.removeFeat = function(featRef, event)
    {
        // Prevent the event from triggering a collapse/expand event.
        event.stopPropagation();

        // Tell the system to remove the reference
        $socket.channel('/dnd4e-old').emit("remove featRef", featRef.$id, $character.system.baseChar, function(error, character)
        {
            if(error) {
                $alerts.addAlert('danger', 'Error removing feat: ' + error);
            } // end if
        });

        var idx = self.sysChar.feats.indexOf(featRef);
        self.sysChar.feats.splice(idx, 1);
    }; // end removeFeat
}

FeatController.prototype = {
    get sysChar() {
        return this.character.system;
    }
};

// ---------------------------------------------------------------------------------------------------------------------

var module = angular.module('rpgkeeper.systems.widgets');

module.controller('FeatController', ['$scope', '$rootScope', '$socket', '$character', '$alerts', '$modal', FeatController]);

module.directive('feat', function()
{
    return {
        restrict: 'E',
        scope: {
            toggle: "=",
            featRef: "&",
            editable: "@",
            removable: "@"
        },
        templateUrl: '/systems/dnd4e-old/widgets/feats/feat.html',
        controller: 'FeatController',
        controllerAs: 'featCtrl',
        replace: true
    };
});

// ---------------------------------------------------------------------------------------------------------------------
//----------------------------------------------------------------------------------------------------------------------
// A DnD 4e hitpoints calculator widget
//
// @module hpcalc.js
//----------------------------------------------------------------------------------------------------------------------

HPCalcController = function($scope, $character)
{
    this.character = $character;

    $scope.maxHP = function()
    {
        try
        {
            return (parseInt($character.system.class.initialHP) + parseInt($character.system.constitution) + parseInt($character.system.miscHitPoints) +
                (($character.system.level - 1) * $character.system.class.hpPerLevel)) || 0;
        }
        catch(ex)
        {
            return 0;
        } // end try/catch
    };

    $scope.bloodiedValue = function() { return Math.floor($scope.maxHP() / 2) };
    $scope.surgeValue = function() { return Math.floor($scope.maxHP() / 4) };

    //------------------------------------------------------------------------------------------------------------------

    $scope.hpText = function()
    {
        var currentHP = $character.system.curHitPoints;

        if(currentHP <= $scope.bloodiedValue() && currentHP > 0)
        {
            return 'bloodied';
        }
        else if(currentHP <= 0 && currentHP >= -$scope.bloodiedValue())
        {
            return 'unconscious';
        }
        else if(currentHP < -$scope.bloodiedValue())
        {
            return 'dead';
        } // end if

        return '';
    };

    $scope.damage = function(dmg)
    {
        if($character.system.tmpHitPoints > 0)
        {
            var tmpHitPoints = $character.system.tmpHitPoints;
            $character.system.tmpHitPoints = Math.max(tmpHitPoints - dmg, 0);

            dmg = Math.max(dmg - tmpHitPoints, 0);
        } // end if

        if(dmg)
        {
            $character.system.curHitPoints -= dmg;
        } // end if

        // Clear damage
        $scope.damageInput = "";
    }; // end $scope.damage

    $scope.heal = function(hp)
    {
        hp = parseInt(hp);
        if($character.system.curHitPoints < 0 && hp > 0)
        {
            $character.system.curHitPoints = 0;
        } // end if

        $character.system.curHitPoints += hp;

        if($character.system.curHitPoints > $scope.maxHP())
        {
            $character.system.curHitPoints = $scope.maxHP();
        } // end if

        // Clear heal
        $scope.healInput = "";
    }; // end $scope.heal

    $scope.temp = function(hp)
    {
        hp = parseInt(hp);
        $character.system.tmpHitPoints += hp;

        // Clear heal
        $scope.healInput = "";
    }; // end $scope.temp

    $scope.secondWind = function()
    {
        $character.system.secondWindAvailable = false;
        $scope.surge();

        // Inform anything else interested that we took our second wind.
        $scope.$root.$broadcast('second wind');
    }; // end $scope.secondWind

    $scope.addSurge = function()
    {
        $character.system.currentSurges += 1;
    }; // end $scope.addSurge

    $scope.surge = function()
    {
        $scope.heal($scope.surgeValue());
        $scope.removeSurge();
    }; // end $scope.surge

    $scope.removeSurge = function()
    {
        $character.system.currentSurges -= 1;
        $character.system.currentSurges = Math.max($character.system.currentSurges, 0);
    }; // end $scope.removeSurge

    $scope.checkSurge = function()
    {
        return $character.system.currentSurges < 1; // || ($character.system.curHitPoints > ($scope.maxHP() - $scope.surgeValue()));
    };

    $scope.shortRest = function()
    {
        $character.system.secondWindAvailable = true;
        $character.system.tmpHitPoints = 0;

        // Inform anything else interested that an extended rest has been taken.
        $scope.$root.$broadcast('short rest');
    }; // end $scope.shortRest

    $scope.extendedRest = function()
    {
        $character.system.secondWindAvailable = true;
        $character.system.currentSurges = Math.max($character.system.currentSurges, $character.system.surgesPerDay);
        $character.system.curHitPoints = $scope.maxHP();
        $character.system.tmpHitPoints = 0;

        // Inform anything else interested that an extended rest has been taken.
        $scope.$root.$broadcast('extended rest');
    }; // end $scope.extendedRest
};

HPCalcController.prototype = {
    get sysChar() {
        return this.character.system;
    }
};

//----------------------------------------------------------------------------------------------------------------------

var module = angular.module('rpgkeeper.systems.widgets');

module.controller('HPCalcCtrl', ['$scope', '$character', HPCalcController]);

module.directive('hpcalc', function() {
    return {
        restrict: 'E',
		templateUrl: '/systems/dnd4e-old/widgets/hpcalc/hpcalc.html',
        controller: 'HPCalcCtrl',
        controllerAs: 'hpCtrl'
    }
});

//----------------------------------------------------------------------------------------------------------------------

// ---------------------------------------------------------------------------------------------------------------------
// An extension for supporting templates in popovers.
// Taken from: https://gist.github.com/jbruni/6629714
//
// @module popover-template
// ---------------------------------------------------------------------------------------------------------------------

angular.module( 'ui.bootstrap.popover' )
    .directive( 'popoverTemplatePopup', [ '$templateCache', '$compile', function ( $templateCache, $compile ) {
        return {
            restrict: 'EA',
            replace: true,
            scope: { title: '@', content: '@', placement: '@', animation: '&', isOpen: '&' },
            templateUrl: '/systems/dnd4e-old/widgets/popover-template/popover-template.html',
            link: function( scope, iElement ) {

                var content = angular.fromJson( scope.content ),
                    template = $templateCache.get( content.templateUrl ),
                    templateScope = scope,
                    scopeElements = document.getElementsByClassName( 'ng-scope' );

                angular.forEach( scopeElements, function( element ) {
                    var aScope = angular.element( element ).scope();
                    if ( aScope.$id == content.scopeId ) {
                        templateScope = aScope;
                    }
                });

                iElement.find('div.popover-content').html( $compile( template )( templateScope ) );
            }
        };
    }])
    .directive( 'popoverTemplate', [ '$tooltip', function ( $tooltip ) {
        var tooltip = $tooltip( 'popoverTemplate', 'popover', 'click' );

        tooltip.compile = function() {
            return {
                'pre': function( scope, iElement, iAttrs ) {
                    iAttrs.$set( 'popoverTemplate', { templateUrl: iAttrs.popoverTemplate, scopeId: scope.$id } );
                },
                'post': tooltip.link
            };
        };

        return tooltip;
    }]);

// ---------------------------------------------------------------------------------------------------------------------
// ---------------------------------------------------------------------------------------------------------------------
// Brief Description of powers.js.
//
// @module powers.js
// ---------------------------------------------------------------------------------------------------------------------

function PowerController($scope, $rootScope, $socket, $character, $alerts, $modal)
{
    var self = this;
    this.character = $character;

    $scope.collapse = angular.copy($scope.toggle);

    // Only disable this if it's explicitly set to false.
    if($scope.editable != false)
    {
        $scope.editable = true;
    } // end if

    // Only disable this if it's explicitly set to false.
    if($scope.removable != false)
    {
        $scope.removeable = true;
    } // end if

    function updatePowerRef(powerRef)
    {
        $socket.channel('/dnd4e-old').emit('update powerRef', powerRef, function(error, powerRefRet)
        {
            _.apply(powerRef, powerRefRet);
        });
    } // end updatePowerRef

    $rootScope.$on('short rest', function()
    {
        self.sysChar.powers.forEach(function(powerRef)
        {
            var power = powerRef.power;
            if(power.type == 'Encounter')
            {
                powerRef.currentUses = 0;

                updatePowerRef(powerRef);
            } // end if
        });
    });

    $rootScope.$on('extended rest', function()
    {
        self.sysChar.powers.forEach(function(powerRef)
        {
            var power = powerRef.power;
            if(power.type == 'Encounter' || power.type == 'Daily')
            {
                powerRef.currentUses = 0;

                updatePowerRef(powerRef);
            } // end if
        });
    });

    $scope.range = function(n)
    {
        return new Array(n);
    }; // end range

    $scope.collapseClick = function()
    {
        if($scope.toggle != undefined) {
            $scope.collapse = !$scope.collapse;
        } // end if
    };

    $scope.getPowerRollSize = function($index, $last)
    {
        if($index % 2 != 1 && $last)
        {
            // For whatever reason, this breaks if it's not forced to float left.
            return "col-xs-12 pull-left"
        } // end if

        return "col-xs-6";
    }; // end getPowerRollSize

    $scope.getUseIcon = function(powerRef, index)
    {
        // Make index 1 based
        index += 1;

        if(index <= powerRef.currentUses)
        {
            return "icon-check";
        } // end if

        return "icon-check-empty";
    };

    $scope.handleUse = function(powerRef, index, event)
    {
        event.stopPropagation();

        // Make index 1 based
        index += 1;

        if(index > powerRef.currentUses)
        {
            powerRef.currentUses += 1;
            updatePowerRef(powerRef);
        }
        else if(powerRef.currentUses > 0)
        {
            powerRef.currentUses -= 1;
            updatePowerRef(powerRef);
        } // end if
    };

    $scope.editPowerRef = function(powerRef, event) {
        event.stopPropagation();

        var opts = {
            backdrop: 'static',
            keyboard: true,
            windowClass: "wide",
            resolve: { powerRef: function(){ return angular.copy(powerRef); }, editPower: function(){ return $rootScope.editPower; } },
            templateUrl: '/systems/dnd4e-old/partials/modals/editpowerref.html',
            controller: 'EditPowerRefModalCtrl'
        };

        $modal.open(opts).result.then(function(result)
        {
            if(result)
            {
                 $socket.channel('/dnd4e-old').emit("update powerRef", result, function(error, powerRefRet)
                 {
                     if(error) {
                         $alerts.addAlert('danger', 'Error updating power: ' + error);
                     } // end if
                 });

                var idx = self.sysChar.powers.indexOf(powerRef);
                self.sysChar.powers.splice(idx, 1, result);
            } // end if
        });
    }; // end editPowerRef

    $scope.removePower = function(powerRef, event)
    {
        // Prevent the event from triggering a collapse/expand event.
        event.stopPropagation();

        // Tell the system to remove the reference
        $socket.channel('/dnd4e-old').emit("remove powerRef", powerRef.$id, self.sysChar.baseChar, function(error, character)
        {
            if(error) {
                $alerts.addAlert('danger', 'Error removing power: ' + error);
            } // end if
        });

        var idx = self.sysChar.powers.indexOf(powerRef);
        self.sysChar.powers.splice(idx, 1);
    }; // end removePower
}

PowerController.prototype = {
    get sysChar() {
        return this.character.system;
    }
};

// ---------------------------------------------------------------------------------------------------------------------

var module = angular.module('rpgkeeper.systems.widgets');

module.controller('PowerController', ['$scope', '$rootScope', '$socket', '$character', '$alerts', '$modal', PowerController]);

module.directive('power', function()
{
    return {
        restrict: 'E',
        scope: {
            toggle: "=",
            powerRef: "&",
            editable: "@",
            removable: "@"
        },
        templateUrl: '/systems/dnd4e-old/widgets/powers/power.html',
        controller: 'PowerController',
        controllerAs: 'powerCtrl',
        replace: true
    };
});

// ---------------------------------------------------------------------------------------------------------------------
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
