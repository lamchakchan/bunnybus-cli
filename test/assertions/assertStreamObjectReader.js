'use strict';

const Code = require('@hapi/code');
const Streams = require('../../lib/streams');
const ObjectReader = Streams.ObjectReader;

const expect = Code.expect;
const data = { event : 'systemA.message-created', body : 'some text we want to send' };

const assertStreamObjectReader = async (iterations) => {

    const objectReader = new ObjectReader(data, { repeat : iterations });

    await new Promise((resolve) => {

        let counter = 0;

        objectReader.on('data', (chunk) => {

            expect(chunk).to.be.equal(data);

            if (++counter === iterations) {
                resolve();
            }
        });
    });
};

module.exports = assertStreamObjectReader;
