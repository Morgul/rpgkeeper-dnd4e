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