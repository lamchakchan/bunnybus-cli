'use strict';

const Code = require('@hapi/code');
const Streams = require('../../lib/streams');
const StringReader = Streams.StringReader;

const expect = Code.expect;

const assertTransform = async (object, transform, assertJson, overrideInput, overrideExpectedOutput, assertException) => {

    const inputString = overrideInput || JSON.stringify(object);

    const stringReader = new StringReader(inputString);
    const pipe = stringReader.pipe(transform);

    if (assertException) {
        const err = await new Promise((resolve) => {

            transform.once('error', resolve);
        });

        expect(err).to.be.an.error(assertException);
    }
    else {
        const chunk = await new Promise((resolve) => {

            pipe.once('data', resolve);
        });

        if (assertJson) {
            expect(chunk).to.be.equal(overrideExpectedOutput || inputString);
        }
        else {
            expect(chunk).to.be.equal(overrideExpectedOutput || object);
        }
    }
};

module.exports = assertTransform;
