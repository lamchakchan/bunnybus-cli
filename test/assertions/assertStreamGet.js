'use strict';

const Code = require('@hapi/code');
const Streams = require('../../lib/streams');
const ObjectCountRecorder = Streams.ObjectCountRecorder;
const BunnyBusGet = Streams.BunnyBusGet;

const expect = Code.expect;

const ConfigurationFile = require('../mocks/configuration.json');
const BareMessage = require('../mocks/bareMessage.json');

const assertStreamGet = async (bunnyBus, iterations, queueName, metaData) => {

    const config = Object.assign({}, ConfigurationFile);
    config.queue.name = queueName;
    const bunnyBusGet = new BunnyBusGet({ bunnyBus : config, metaData });
    const objectCountRecorder = new ObjectCountRecorder();

    for (let i = 0; i < iterations; ++i) {
        await bunnyBus.send(BareMessage, queueName);
    }

    bunnyBusGet.pipe(objectCountRecorder);

    await new Promise((resolve) => {

        bunnyBusGet.once('close', () => {

            expect(objectCountRecorder.count).to.equal(iterations);
            const result = JSON.parse(objectCountRecorder.currentObject);

            if (metaData) {
                expect(result.message).to.be.equal(BareMessage);
                expect(result.metaData).to.exist();
                expect(result.process).to.exist();
            }
            else {
                expect(result).to.be.equal(BareMessage);
            }

            resolve();
        });
    });
};

module.exports = assertStreamGet;
