'use strict';

const Writable = require('stream').Writable;
const StreamLogger = require('../loggers').StreamLogger;
const BunnyBus = require('bunnybus');
const defaults = {
    highWaterMark : 50,
    objectMode : true
};

class BunnyBusPublisher extends Writable {

    constructor(options, logger = new StreamLogger()) {

        super(Object.assign({}, options, defaults));

        let bunnyBusOptions = null;
        bunnyBusOptions = options ? options.bunnyBus || {} : {};

        this._logger = logger;
        this._bunnyBus = new BunnyBus(bunnyBusOptions.server);
        this._tee = options ? options.tee || false : false;
        this._metaData = options ? options.metaData || false : false;
        this._buffer = [];
        this._active = true;
        this._closeSemaphore = 0;
        this._flushSemaphore = 0;
    }

    _write(chunk, encoding, callback) {

        this._buffer.push(chunk);
        return this._tryFlush('_write', false, callback);
    }

    _writev(chunks, callback) {

        this._buffer.push(...chunks.map((item) => item.chunk));
        return this._tryFlush('_writev', false, callback);
    }

    end(chunk, encoding, callback) {

        this._active = false;
        this._tryFlush('end', true, callback);
    }

    _tryFlush(caller, force, callback) {

        const cbReducer = (err) => {

            if (callback) {
                callback(err);
            }
        };

        const belowHighWaterMark = this._buffer.length < defaults.highWaterMark;

        if (!force && belowHighWaterMark && this._active) {
            cbReducer();
        }
        else {
            ++this._flushSemaphore;

            const batch = this._buffer.splice(0, defaults.highWaterMark);

            Promise.all(
                batch.map(async (chunk) => {

                    if (this._metaData) {
                        await this._bunnyBus.publish(
                            chunk.message,
                            {
                                transactionId : chunk.metaData.headers.transactionId,
                                source : chunk.metaData.headers.source
                            });
                    }
                    else {
                        await this._bunnyBus.publish(chunk);
                    }

                    if (this._tee) {
                        process.stdout.write(JSON.stringify(chunk) + '\n');
                    }
                })
            )
                .then(() => {

                    this.emit('drain');
                    --this._flushSemaphore;

                    if (!this._active && this._flushSemaphore === 0 && this._closeSemaphore++ === 0) {
                        this._bunnyBus.connections.close(BunnyBus.DEFAULT_CONNECTION_NAME)
                            .then(() => {

                                --this._closeSemaphore;
                                this.emit('close');
                                cbReducer();
                            })
                            .catch((err) => {

                                --this._closeSemaphore;
                                this.emit('close');
                                cbReducer(err);
                            });
                    }
                    else {
                        cbReducer();
                    }
                })
                .catch((err) => {

                    --this._flushSemaphore;
                    cbReducer(err);
                });
        }

        return belowHighWaterMark;
    }
}

module.exports = BunnyBusPublisher;
