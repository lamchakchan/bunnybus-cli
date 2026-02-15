'use strict';

const Lab = require('@hapi/lab');
const Code = require('@hapi/code');
const Exec = require('child_process').exec;

const lab = exports.lab = Lab.script();
const describe = lab.describe;
const it = lab.it;
const expect = Code.expect;

describe('bb-json-streamer', () => {

    const sourceObject = JSON.stringify(require('./mocks/object.json'));
    const objectPath = 'test/mocks/object.json';

    it('should pipe a single object.json to stdout', async () => {

        await new Promise((resolve, reject) => {

            Exec(`cat ${objectPath} | bb-json-streamer`, (err, stdout) => {

                if (err) {
                    return reject(err);
                }

                expect(stdout).to.be.equal(sourceObject + '\n');
                resolve();
            });
        });
    });

    it('should pipe multiple object.json to stdout', async () => {

        await new Promise((resolve, reject) => {

            Exec(`cat ${objectPath} ${objectPath} ${objectPath} | bb-json-streamer`, (err, stdout) => {

                if (err) {
                    return reject(err);
                }

                expect(stdout).to.be.equal(sourceObject + '\n' + sourceObject + '\n' + sourceObject + '\n');
                resolve();
            });
        });
    });
});
