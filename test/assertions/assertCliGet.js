'use strict';

const Code = require('@hapi/code');
const Exec = require('child_process').exec;

const expect = Code.expect;

const BareMessage = require('../mocks/bareMessage.json');
const configurationPath = 'test/mocks/configuration.json';

const assertCliGet = async (bunnyBus, queueName, iterations) => {

    for (let i = 0; i < iterations; ++i) {
        await bunnyBus.send(BareMessage, queueName);
    }

    await new Promise((resolve) => {

        // wc - counts the lines of output
        // xargs - strips out the number only
        // tr - removes unwanted character
        Exec(`bunnybus -G -c ${configurationPath} | wc -l | xargs | tr -d "\n"`, (err, stdout) => {

            expect(err).to.be.null();
            expect(stdout).to.be.equal(iterations.toString());
            resolve();
        });
    });
};

module.exports = assertCliGet;
