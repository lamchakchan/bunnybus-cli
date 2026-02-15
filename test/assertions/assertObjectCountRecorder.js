'use strict';

const Code = require('@hapi/code');

const expect = Code.expect;

const Streams = require('../../lib/streams');
const ObjectReader = Streams.ObjectReader;
const ObjectCountRecorder = Streams.ObjectCountRecorder;

const assertObjectCountRecorder = async (iterations) => {

    const input = { prop1 : 'value1' };
    const objectReader = new ObjectReader(input, { repeat : iterations });
    const objectCountRecorder = new ObjectCountRecorder();

    const pipe = objectReader.pipe(objectCountRecorder);

    await new Promise((resolve) => {

        pipe.once('finish', resolve);
    });

    expect(objectCountRecorder.count).to.be.equal(iterations);
    expect(objectCountRecorder.currentObject).to.be.equal(input);
};

module.exports = assertObjectCountRecorder;
