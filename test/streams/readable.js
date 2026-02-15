'use strict';

const Lab = require('@hapi/lab');
const Code = require('@hapi/code');
const Assertions = require('../assertions');
const BunnyBus = require('bunnybus');
const Streams = require('../../lib/streams');
const StringReader = Streams.StringReader;

const lab = exports.lab = Lab.script();
const before = lab.before;
const beforeEach = lab.beforeEach;
const afterEach = lab.afterEach;
const describe = lab.describe;
const it = lab.it;
const expect = Code.expect;

describe('Readable Streams', () => {

    let bunnyBus = undefined;

    before(async () => {

        process.setMaxListeners(50);
        bunnyBus = new BunnyBus();
    });

    describe('StringReader', () => {

        it('should return an entire buffer', async () => {

            const data = 'abcdefghijklmnopqrstuvwxyz';
            const stringReader = new StringReader(data);

            await new Promise((resolve) => {

                stringReader.once('data', (chunk) => {

                    expect(chunk).to.be.equal(data);
                    resolve();
                });
            });
        });
    });

    describe('ObjectReader', () => {

        it('should return an 1 object buffer', async () => {

            await Assertions.assertStreamObjectReader(1);
        });

        it('should return an 100 object buffer', async () => {

            await Assertions.assertStreamObjectReader(100);
        });

        it('should return an 1000 object buffer', async () => {

            await Assertions.assertStreamObjectReader(1000);
        });
    });

    describe('BunnyBusSubscriber', () => {

        const queueName = 'bunnybus-cli-bunnybus-subscriber-stream';

        describe('positive test', () => {

            beforeEach(async () => {

                await bunnyBus.createExchange(bunnyBus.config.globalExchange, 'topic');
                await bunnyBus.createQueue(queueName);
            });

            afterEach(async () => {

                await bunnyBus.deleteExchange(queueName);
                await bunnyBus.deleteQueue(queueName);
            });

            it('should subscribe 1 message with no metadata from a queue', async () => {

                await Assertions.assertStreamSubscriber(bunnyBus, 1, queueName, false, 100);
            });

            it('should subscribe 100 message with no metadata from a queue', async () => {

                await Assertions.assertStreamSubscriber(bunnyBus, 100, queueName, false, 400);
            });

            it('should subscribe 500 message with no metadata from a queue', async () => {

                await Assertions.assertStreamSubscriber(bunnyBus, 500, queueName, false, 800);
            });

            it('should subscribe 1 message with metadata from a queue', async () => {

                await Assertions.assertStreamSubscriber(bunnyBus, 1, queueName, true, 100);
            });

            it('should subscribe 100 message with metadata from a queue', async () => {

                await Assertions.assertStreamSubscriber(bunnyBus, 100, queueName, true, 400);
            });

            it('should subscribe 500 message with metadata from a queue', async () => {

                await Assertions.assertStreamSubscriber(bunnyBus, 500, queueName, true, 800);
            });
        });
    });

    describe('BunnyBusGet', () => {

        const queueName = 'bunnybus-cli-bunnybus-get-stream';

        describe('positive test', () => {

            beforeEach(async () => {

                await bunnyBus.createExchange(bunnyBus.config.globalExchange, 'topic');
                await bunnyBus.createQueue(queueName);
            });

            afterEach(async () => {

                await bunnyBus.deleteExchange(queueName);
                await bunnyBus.deleteQueue(queueName);
            });

            it('should subscribe 1 message with no metadata from a queue', async () => {

                await Assertions.assertStreamGet(bunnyBus, 1, queueName, false);
            });

            it('should subscribe 100 message with no metadata from a queue', async () => {

                await Assertions.assertStreamGet(bunnyBus, 100, queueName, false);
            });

            it('should subscribe 500 message with no metadata from a queue', async () => {

                await Assertions.assertStreamGet(bunnyBus, 500, queueName, false);
            });

            it('should subscribe 1 message with metadata from a queue', async () => {

                await Assertions.assertStreamGet(bunnyBus, 1, queueName, true);
            });

            it('should subscribe 100 message with metadata from a queue', async () => {

                await Assertions.assertStreamGet(bunnyBus, 100, queueName, true);
            });

            it('should subscribe 500 message with metadata from a queue', async () => {

                await Assertions.assertStreamGet(bunnyBus, 500, queueName, true);
            });
        });
    });
});
