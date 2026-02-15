'use strict';

const Code = require('@hapi/code');

const expect = Code.expect;

const StreamLogger = require('../../lib/loggers').StreamLogger;
const Streams = require('../../lib/streams');
const StringWriter = Streams.StringWriter;

const assertStreamsLogger = async (level, input) => {

    const stringWriter = new StringWriter();
    const logger = new StreamLogger(stringWriter);

    const result = await new Promise((resolve) => {

        stringWriter.once('data', (chunk) => {

            resolve(chunk);
        });

        logger[level](input);
    });

    expect(result).to.include(input);
};

module.exports = assertStreamsLogger;
