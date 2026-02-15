'use strict';

const Readable = require('stream').Readable;
const Helpers = require('../helpers');
const Exceptions = require('../exceptions');
const StreamLogger = require('../loggers').StreamLogger;
const BunnyBus = require('bunnybus');
const BunnyHelpers = require('bunnybus/lib/helpers');

const defaults = {
    encoding : 'utf8',
    objectMode : false
};

class BunnyBusGet extends Readable {

    constructor(options, logger = new StreamLogger()) {

        super(Object.assign({}, options, defaults));

        let bunnyBusOptions = null;
        bunnyBusOptions = options ? options.bunnyBus || {} : {};

        if (!bunnyBusOptions.queue) {
            throw new Exceptions.QueueConfigMissingError();
        }

        if (!bunnyBusOptions.queue.name) {
            throw new Exceptions.QueueNameMissingError();
        }

        this._logger = logger;
        this._bunnyBus = new BunnyBus(bunnyBusOptions.server);
        this._queueName = bunnyBusOptions.queue.name;
        this._channelName = BunnyBus.QUEUE_CHANNEL_NAME(this._queueName);
        this._metaData = options ? options.metaData || false : false;
        this._initialized = false;
        this._closed = false;

        this._allocate();

        process.once('SIGINT', this._destroy.bind(this));
    }

    _read() {

        this._tryPush();
    }

    _tryPush() {

        const batchSize = 20;

        const fetch = async () => {

            try {
                const payloads = [];

                for (let i = 0; i < batchSize; ++i) {
                    const payload = await this._bunnyBus.get(this._queueName);
                    payloads.push(payload);
                }

                let payloadCounter = 0;

                for (const payload of payloads) {
                    if (payload) {
                        ++payloadCounter;
                        await this._bunnyBus._ack(payload, this._channelName);
                        const parsedPayload = BunnyHelpers.parsePayload(payload);

                        if (this._metaData) {
                            parsedPayload.process = Helpers.processInfo('get');
                            this.push(JSON.stringify(parsedPayload));
                        }
                        else {
                            this.push(JSON.stringify(parsedPayload.message));
                        }
                    }
                }

                if (payloadCounter < batchSize) {
                    this._destroy();
                }
            }
            catch (err) {
                this._logger.error(err);
                this.destroy(new Exceptions.OperationError('BUNNYBUS GET'));
            }
        };

        const retryFetch = () => {

            const ref = setInterval(() => {

                if (this._initialized) {
                    fetch();
                    clearInterval(ref);
                }
            }, 10);
        };

        if (this._initialized && !this._closed) {
            fetch();
        }
        else if (!this._closed) {
            retryFetch();
        }
    }

    _allocate() {

        this._bunnyBus._autoBuildChannelContext(this._channelName, this._queueName)
            .then(() => {

                this._initialized = true;
            })
            .catch((err) => {

                this._logger.error(err);
                this.destroy(new Exceptions.OperationError('BUNNYBUS AUTOCONNECT'));
            });
    }

    _destroy() {

        if (this._closed) {
            return;
        }

        this._closed = true;

        this._bunnyBus.connections.close(BunnyBus.DEFAULT_CONNECTION_NAME)
            .then(() => {

                this.push(null);
                this.emit('close');
            })
            .catch(() => {

                this.push(null);
                this.emit('close');
            });
    }
}

module.exports = BunnyBusGet;
