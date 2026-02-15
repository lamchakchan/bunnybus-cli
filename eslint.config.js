'use strict';

const HapiPlugin = require('@hapi/eslint-plugin');

module.exports = [
    ...HapiPlugin.configs.recommended,
    {
        rules : {
            'key-spacing' : ['error', { beforeColon : true, afterColon : true }],
            'padding-line-between-statements' : 'off',
            'require-await' : 'off',
            'no-unused-vars' : ['error', { args : 'none' }]
        }
    }
];
