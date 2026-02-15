'use strict';

const Path = require('path');

const pathBuilder = (path) => {

    return Path.isAbsolute(path)
        ? path
        : Path.join(process.cwd(), path);
};

module.exports = pathBuilder;
