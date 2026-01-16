//----------------------------------------------------------------------------------------------------------------------
// RPGKeeper DnD4e (Old) Gruntfile.
//----------------------------------------------------------------------------------------------------------------------

module.exports = function(grunt)
{
    // Project configuration.
    grunt.initConfig({
        project: {
            js: ['client/js/**/*.js', 'widgets/**/*.js'],
            less: ['client/less/**/*.less', 'widgets/**/*.less']
        },
        less: {
            min: {
                options: {
                    paths: ['../rpgkeeper2', '../rpgkeeper2/client/vendor'],
                    compress: true
                },
                files: {
                    'client/css/dnd4e-old.min.css': ['<%= project.less %>']
                }
            }
        },
        concat: {
            js: {
                files: {
                    'client/js/dnd4e-old.js': ['<%= project.js %>', '!client/js/dnd4e-old.js']
                }
            }
        }
    });

    // Grunt Tasks.
    grunt.loadNpmTasks('grunt-contrib-less');
    grunt.loadNpmTasks('grunt-contrib-concat');

    // Setup the build task.
    grunt.registerTask('build', ['less', 'concat']);
}; // module.exports

// ---------------------------------------------------------------------------------------------------------------------