'use strict';

const Lab = require('@hapi/lab');
const Code = require('@hapi/code');
const Fs = require('fs');
const Exec = require('child_process').exec;
const Assertions = require('./assertions');
const BunnyBus = require('bunnybus');

const lab = exports.lab = Lab.script();
const before = lab.before;
const beforeEach = lab.beforeEach;
const after = lab.after;
const afterEach = lab.afterEach;
const describe = lab.describe;
const it = lab.it;
const expect = Code.expect;

let bunnyBus = undefined;

describe('bunnybus', () => {

    const ConfigurationFile = require('./mocks/configuration.json');
    const BareMessage = require('./mocks/bareMessage.json');

    before(async () => {

        bunnyBus = new BunnyBus();
    });

    describe('-c', () => {

        it('should stdout config when prepended "./"', (done) => {

            Assertions.assertCliConfig('./', true, done);
        });

        it('should stdout config when nothing is prepended', (done) => {

            Assertions.assertCliConfig('', true, done);
        });

        it('should stdout config when prepended "$PWD/"', (done) => {

            Assertions.assertCliConfig('$PWD/', true, done);
        });

        it('should stderr when no path is provided with config flag', (done) => {

            Assertions.assertCliConfig(null, false, done);
        });
    });

    describe('-c -v', () => {

        const logFilePath = '/tmp/bunnybus-cli-logs.json';
        const configurationPath = 'test/mocks/configuration.json';

        beforeEach(async () => {

            if (Fs.existsSync(logFilePath)) {
                Fs.unlinkSync(logFilePath);
            }
        });

        it('should write configs to a log file', (done) => {

            Exec(`bunnybus -c ${configurationPath} -v ${logFilePath}`, () => {

                expect(Fs.existsSync(logFilePath)).to.be.true();
                done();
            });
        });
    });

    describe('-P -c', () => {

        const queueName = 'bunnybus-cli-bunnybus-publisher';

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

        it('should publish a 1 object', async () => {

            await Assertions.assertCliPublisher(bunnyBus, queueName, 1, false);
        });

        it('should publish a 35 objects', async () => {

            await Assertions.assertCliPublisher(bunnyBus, queueName, 51, false);
        });

        it('should publish a 51 objects', async () => {

            await Assertions.assertCliPublisher(bunnyBus, queueName, 51, false);
        });

        it('should publish a 60 objects', async () => {

            await Assertions.assertCliPublisher(bunnyBus, queueName, 60, false);
        });

        it('should publish a 75 objects', async () => {

            await Assertions.assertCliPublisher(bunnyBus, queueName, 75, false);
        });

        it('should publish a 100 objects', async () => {

            await Assertions.assertCliPublisher(bunnyBus, queueName, 100, false);
        });
    });

    describe('-P -c -t', () => {

        const queueName = 'bunnybus-cli-bunnybus-publisher';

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

        it('should publish 1 object', async () => {

            await Assertions.assertCliPublisher(bunnyBus, queueName, 1, true);
        });
    });

    describe('-S -c -d', () => {

        const queueName = ConfigurationFile.queue.name;

        beforeEach(async () => {

            await bunnyBus.createExchange(bunnyBus.config.globalExchange, 'topic');
            await bunnyBus.createQueue(queueName);
        });

        afterEach(async () => {

            await bunnyBus.deleteExchange(queueName);
            await bunnyBus.deleteQueue(queueName);
        });

        it('should subscribe 1 object', async () => {

            await Assertions.assertCliSubscriber(bunnyBus, queueName, 1, 200);
        });

        it('should subscribe 100 object', async () => {

            await Assertions.assertCliSubscriber(bunnyBus, queueName, 100, 400);
        });

        it('should subscribe 500 object', async () => {

            await Assertions.assertCliSubscriber(bunnyBus, queueName, 500, 800);
        });
    });

    describe('-G -c', () => {

        const queueName = ConfigurationFile.queue.name;

        beforeEach(async () => {

            await bunnyBus.createExchange(bunnyBus.config.globalExchange, 'topic');
            await bunnyBus.createQueue(queueName);
        });

        afterEach(async () => {

            await bunnyBus.deleteExchange(queueName);
            await bunnyBus.deleteQueue(queueName);
        });

        it('should subscribe 1 object', async () => {

            await Assertions.assertCliGet(bunnyBus, queueName, 1);
        });

        it('should subscribe 100 object', async () => {

            await Assertions.assertCliGet(bunnyBus, queueName, 100);
        });

        it('should subscribe 500 object', { timeout : 4000 }, async () => {

            await Assertions.assertCliGet(bunnyBus, queueName, 500);
        });
    });
});
