//----------------------------------------------------------------------------------------------------------------------
// Base models for DnD4e System
//
// @module models.js
//----------------------------------------------------------------------------------------------------------------------

var thinky = require('thinky')({ db: 'rpgkeeper_dnd4e' });
var db = { r: thinky.r, errors: thinky.Errors };

//----------------------------------------------------------------------------------------------------------------------
// Enums
//----------------------------------------------------------------------------------------------------------------------

var abilities = [
    'strength',
    'constitution',
    'dexterity',
    'intelligence',
    'wisdom',
    'charisma'
];

//----------------------------------------------------------------------------------------------------------------------

db.Note = thinky.createModel('Note', {
    id: String,
    name: String,
    content: String,
    char_id: String,
    created: { _type: Date, default: thinky.r.now() }
});

//----------------------------------------------------------------------------------------------------------------------

db.Condition = thinky.createModel('Condition', {
    id: String,
    char_id: String,
    description: String,
    duration: String
});

//----------------------------------------------------------------------------------------------------------------------

db.Roll = thinky.createModel('Roll', {
    id: String,
    title: String,
    roll: String
});

//----------------------------------------------------------------------------------------------------------------------

db.Race = thinky.createModel('Race', {
    name: String,
    size: String,
    vision: String,
    fly: Number,
    speed: Number,
    description: String,
    languages: [String],
    skillBonuses: [{ name: String, bonus: Number}]
}, { pk: 'name' });

//----------------------------------------------------------------------------------------------------------------------

db.Class = thinky.createModel('Class', {
    name: String,
    description: String,

    hitpoints: { initial: Number, perLevel: Number },
    surges: { perDay: Number },
    bonuses: { fortitude: Number, reflex: Number, will: Number },

    // If set, this is considered a custom class.
    owner_id: String
}, { pk: 'name' });

//----------------------------------------------------------------------------------------------------------------------

db.Skill = thinky.createModel('Skill', {
    id: String,
    char_id: String,
    name: String,
    ability: String,
    trained: { _type: Boolean, default: false },
    armorPenalty: { _type: Number, default: 0 },
    bonuses: { feat: { _type: Number, default: 0 }, misc: { _type: Number, default: 0 } }
});

//----------------------------------------------------------------------------------------------------------------------

db.Feature = thinky.createModel('Feature', {
    name: String,
    type: { _type: String, default: "Feature" },
    source: String,
    prerequisites: String,
    description: String,
    special: String,

    // If set, this is considered a custom class.
    owner_id: String
}, { pk: 'name' });

db.FeatureReference = thinky.createModel('FeatureReference', {
    id: String,
    feat_id: String,
    char_id: String,
    notes: String
});

// Relations
db.FeatureReference.belongsTo(db.Feature, "feature", "feat_id", "name");
db.Race.hasAndBelongsToMany(db.Feature, "features", "name", "source");

//----------------------------------------------------------------------------------------------------------------------

db.Power = thinky.createModel('Power', {
    name: String,
    flavor: String,
    keywords: [String],
    type: { _type: String, default: "At-Will" },
    kind: { _type: String, default: "Attack" },
    actionType: { _type: String, default: "Standard" },
    range: String,
    sections: [{ title: String, content: String }],

    // If set, this is considered a custom class.
    owner_id: String
}, { pk: 'name' });

db.PowerReference = thinky.createModel('PowerReference', {
    id: String,
    power_id: String,
    char_id: String,
    uses: { max: { _type: Number, default: 1 }, current: { _type: Number, default: 1 } },

    notes: String
});

// Relations
db.PowerReference.belongsTo(db.Power, "power", "power_id", "name");
db.PowerReference.hasAndBelongsToMany(db.Roll, "rolls", "id", "id");

//----------------------------------------------------------------------------------------------------------------------

db.Character = thinky.createModel('Character', {
    baseChar: String,
    user_id: String,

    //-----------------------------------------------------------
    // Biographic Info
    //-----------------------------------------------------------

    class_id: String,
    race_id: String,
    size: { _type: String, default: "Medium" },
    level: { _type: Number, default: 1 },
    gender: { _type: String, default: "Other" },
    alignment: { _type: String, default: "Unaligned" },
    height: String,
    weight: String,
    deity: String,
    languages: {
        _type: Array,
        schema: String,
        default: ["Common"]
    },

    paragonPath: String,
    epicDestiny: String,

    //-----------------------------------------------------------
    // Attributes
    //-----------------------------------------------------------

    abilities: {
        strength: { _type: Number, default: 10 },
        constitution: { _type: Number, default: 10 },
        dexterity: { _type: Number, default: 10 },
        intelligence: { _type: Number, default: 10 },
        wisdom: { _type: Number, default: 10 },
        charisma: { _type: Number, default: 10 }
    },

    skills: {
        _type: Array,
        default: [],
        schema: {
            name: String,
            ability: { _type: String, enum: abilities},
            trained: { _type: Boolean, default: false },
            armorPenalty: { _type: Number, default: 0 },
            bonuses: {
                _type: Object,
                default: { feat: 0, racial: 0, misc: 0 },
                schema: {
                    feat: { _type: Number, default: 0 },
                    racial: { _type: Number, default: 0 },
                    misc: { _type: Number, default: 0 }
                }
            }
        }
    },

    //-----------------------------------------------------------
    // Combat Statistics
    //-----------------------------------------------------------

    initiative: { feat: Number, misc: Number },
    passivePerception: { feat: Number, misc: Number },
    passiveInsight: { feat: Number, misc: Number },
    speed: { feat: Number, misc: Number },

    //-----------------------------------------------------------
    // Defenses
    //-----------------------------------------------------------

    defenses: {
        armorClass: { ability: String, bonus: Number, shield: Number, enhancement: Number, feat: Number, misc: Number },
        fortitude: { class: Number, enhancement: Number, feat: Number, misc: Number },
        reflex: { class: Number, shield: Number, enhancement: Number, feat: Number, misc: Number },
        will: { class: Number, enhancement: Number, feat: Number, misc: Number }
    },

    //-----------------------------------------------------------
    // Resources
    //-----------------------------------------------------------

    hitpoints: { current: Number, feat: Number, misc: Number, temp: Number },
    surges: { current: Number, feat: Number, misc: Number },
    secondWindAvailable: { _type: Boolean, default: true },

    actionPoints: { _type: Number, default: 0 },
    powerPoints: { max: Number, current: Number },
    experience: { _type: Number, default: 0 },

    //-----------------------------------------------------------
    // Armor
    //-----------------------------------------------------------

    armor_id: String,
    armorSlots: {
        head_id: String,
        neck_id: String,
        arm_id: String,
        hand_id: String,
        ring_1_id: String,
        ring_2_id: String,
        waist_id: String,
        feet_id: String
    },

    //-----------------------------------------------------------
    // Currency
    //-----------------------------------------------------------

    currency: {
        copper: { _type: Number, default: 0 },
        silver: { _type: Number, default: 0 },
        gold: { _type: Number, default: 0 },
        platinum: { _type: Number, default: 0 }
    }
}, { pk: 'baseChar' });

// Relations
db.Character.hasMany(db.Condition, "conditions", "baseChar", "char_id");
//db.Character.hasMany(db.Skill, "skills", "baseChar", "char_id");
db.Character.hasMany(db.FeatureReference, "features", "baseChar", "char_id");
db.Character.hasMany(db.PowerReference, "powers", "baseChar", "char_id");
db.Character.hasMany(db.Note, "notes", "baseChar", "char_id");
db.Character.hasAndBelongsToMany(db.Roll, "rolls", "baseChar", "id");
//----------------------------------------------------------------------------------------------------------------------

module.exports = db;

// ---------------------------------------------------------------------------------------------------------------------