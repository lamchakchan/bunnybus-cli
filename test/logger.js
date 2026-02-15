'use strict';

const Lab = require('@hapi/lab');
const Assertions = require('./assertions');

const lab = exports.lab = Lab.script();
const describe = lab.describe;
const it = lab.it;

describe('Loggers', () => {

    describe('StreamLogger', () => {

        it('should log debug to stream', async () => {

            await Assertions.assertStreamLogger('debug', 'debug hello');
        });

        it('should log info to stream', async () => {

            await Assertions.assertStreamLogger('info', 'info hello');
        });

        it('should log warn to stream', async () => {

            await Assertions.assertStreamLogger('warn', 'warn hello');
        });

        it('should log error to stream', async () => {

            await Assertions.assertStreamLogger('error', 'error hello');
        });

        it('should log fatal to stream', async () => {

            await Assertions.assertStreamLogger('fatal', 'fatal hello');
        });
    });
});
