'use strict';

const Code = require('@hapi/code');
const Exec = require('child_process').exec;

const expect = Code.expect;

const BareMessage = require('../mocks/bareMessage.json');
const configurationPath = 'test/mocks/configuration.json';
const bareMessagePath = 'test/mocks/bareMessage.json';

const assertCliPublish = async (bunnyBus, queueName, iterations, isTee) => {

    const handlers = {};
    let fileList = '';
    let counter = 0;

    await new Promise((resolve) => {

        let finishCounter = 0;

        const finish = () => {

            if (++finishCounter === 2) {
                resolve();
            }
        };

        handlers[BareMessage.event] = async (message, ack) => {

            expect(message).to.be.equal(BareMessage);
            await ack();

            if (++counter === iterations) {
                finish();
            }
        };

        for (let i = 0; i < iterations; ++i) {
            fileList += bareMessagePath + ' ';
        }

        bunnyBus.subscribe(queueName, handlers).then(() => {

            Exec(`cat ${fileList} | bunnybus -P ${isTee ? '-t' : ''} -c ${configurationPath}`, (err, stdout) => {

                if (isTee) {
                    expect(err).to.be.null();
                    expect(stdout.length).to.be.above(0);
                }

                finish();
            });
        });
    });
};

module.exports = assertCliPublish;
