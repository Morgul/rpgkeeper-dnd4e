//----------------------------------------------------------------------------------------------------------------------
// RPGKeeper DnD4e (Old) Gruntfile.
//----------------------------------------------------------------------------------------------------------------------

module.exports = function(grunt)
{
    // Project configuration.
    grunt.initConfig({
        project: {
            js: ['client/js/**/*.js', 'client/widgets/**/*.js', '!client/js/dnd4e.js'],
            less: ['client/less/**/*.less', 'client/widgets/**/*.less']
        },
        less: {
            min: {
                options: {
                    paths: ['../rpgkeeper2', '../rpgkeeper2/client/vendor'],
                    compress: true
                },
                files: {
                    'client/css/dnd4e.min.css': ['<%= project.less %>']
                }
            }
        },
        concat: {
            js: {
                files: {
                    'client/js/dnd4e.js': ['<%= project.js %>', '!client/js/dnd4e.js']
                }
            }
        },
        watch: {
            less: {
                files: ['<%= project.less %>'],
                tasks: ['less'],
                options: {
                    atBegin: true
                }
            },
            js: {
                files: ['<%= project.js %>'],
                tasks: ['concat'],
                options: {
                    atBegin: true
                }
            }
        }
    });

    // Grunt Tasks.
    grunt.loadNpmTasks('grunt-contrib-less');
    grunt.loadNpmTasks('grunt-contrib-concat');
    grunt.loadNpmTasks('grunt-contrib-watch');

    // Setup the build task.
    grunt.registerTask('build', ['less', 'concat']);
}; // module.exports

// ---------------------------------------------------------------------------------------------------------------------