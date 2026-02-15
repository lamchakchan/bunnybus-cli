'use strict';

const Lab = require('@hapi/lab');
const Code = require('@hapi/code');
const Assertions = require('../assertions');
const BunnyBus = require('bunnybus');
const Streams = require('../../lib/streams');
const ObjectReader = Streams.ObjectReader;
const StringWriter = Streams.StringWriter;
const BunnyBusPublisher = Streams.BunnyBusPublisher;

const lab = exports.lab = Lab.script();
const before = lab.before;
const beforeEach = lab.beforeEach;
const after = lab.after;
const describe = lab.describe;
const it = lab.it;
const expect = Code.expect;

describe('Writable Streams', () => {

    describe('ObjectCountRecorder', () => {

        it('should return a count of 1', async () => {

            await Assertions.assertObjectCountRecorder(1);
        });

        it('should return a count of 99', async () => {

            await Assertions.assertObjectCountRecorder(99);
        });
    });

    describe('StringWriter', () => {

        it('should return the input', async () => {

            const input = 'hello world text';
            const stringWriter = new StringWriter();

            await new Promise((resolve) => {

                stringWriter.once('data', (chunk) => {

                    expect(chunk).to.equal(input);
                    resolve();
                });

                stringWriter.write(input, 'utf8');
            });
        });
    });

    describe('BunnyBusPublisher', () => {

        const BareMessage = require('../mocks/bareMessage.json');
        const queueName = 'bunnybus-cli-bunnybus-publisher-stream';
        let bunnyBus = undefined;

        before(async () => {

            bunnyBus = new BunnyBus();
        });

        describe('positive test', () => {

            before(async () => {

                await bunnyBus.createExchange(bunnyBus.config.globalExchange, 'topic');
                await bunnyBus.createQueue(queueName);
                const channelContext = await bunnyBus._autoBuildChannelContext(BunnyBus.MANAGEMENT_CHANNEL_NAME());
                await channelContext.channel.bindQueue(queueName, bunnyBus.config.globalExchange, BareMessage.event);
            });

            beforeEach(async () => {

                try {
                    await bunnyBus.unsubscribe(queueName);
                }
                catch {
                    // ignore if not subscribed
                }
            });

            after(async () => {

                await bunnyBus.deleteExchange(queueName);
                await bunnyBus.deleteQueue(queueName);
            });

            it('should publish a message with no metadata to a subscribing queue', async () => {

                const objectReader = new ObjectReader(BareMessage);
                const bunnyBusPublisher = new BunnyBusPublisher();

                const handlers = {};
                handlers[BareMessage.event] = async (message, ack) => {

                    expect(message).to.be.equal(BareMessage);
                    await ack();
                };

                bunnyBusPublisher.once('close', () => {});

                await bunnyBus.subscribe(queueName, handlers);

                await new Promise((resolve) => {

                    bunnyBusPublisher.once('close', resolve);
                    objectReader.pipe(bunnyBusPublisher);
                });
            });

            it('should publish a message with metadata to a subscribing queue', async () => {

                const payload = {
                    message : BareMessage,
                    metaData : {
                        headers : {
                            transactionId : 'abc123xyz',
                            source : 'bunnybus-cli-publish-test'
                        }
                    }
                };

                const objectReader = new ObjectReader(payload);
                const bunnyBusPublisher = new BunnyBusPublisher({ metaData : true });

                const handlers = {};
                handlers[BareMessage.event] = async (message, metaData, ack) => {

                    expect(message).to.be.equal(BareMessage);
                    expect(metaData).to.exist();
                    expect(metaData.headers.transactionId).to.be.equal(payload.metaData.headers.transactionId);
                    expect(metaData.headers.source).to.be.equal(payload.metaData.headers.source);
                    await ack();
                };

                await bunnyBus.subscribe(queueName, handlers, { meta : true });

                await new Promise((resolve) => {

                    bunnyBusPublisher.once('close', resolve);
                    objectReader.pipe(bunnyBusPublisher);
                });
            });
        });
    });
});
