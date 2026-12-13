'use strict';

var WHOLE_NUMBER = /^[+\-]?(?:(?:0|[1-9]\d*)(?:\.\d*)?|\.\d+)(?:e[+\-]?\d+)?$/i;
var WHOLE_HEX = /^0x[0-9a-f]+$/i;
var DATE = /(^([\w ]+,?[\w ]+)?[\w ]+,?[\w ]+\d+:\d+(:\d+)?[\w ]?|^\d{1,4}[\/\-]\d{1,4}[\/\-]\d{1,4}|^\w+, \w+ \d+, \d{4})/;
var PIECE = /\d+|\D+/g;
var PADDED = 0, NUMBER = 1, DATE_KIND = 2, TEXT = 3;

function pieces (s) {
	if (WHOLE_NUMBER.test(s)) { return [{ k: NUMBER, v: Number(s) }]; }
	if (WHOLE_HEX.test(s)) { return [{ k: NUMBER, v: parseInt(s, 16) }]; }
	if (DATE.test(s)) {
		var time = Date.parse(s);
		if (time === time) { return [{ k: DATE_KIND, v: time }]; }
	}
	return (s.match(PIECE) || []).map(function (p) {
		var c = p.charCodeAt(0);
		if (c < 48 || c > 57) { return { k: TEXT, v: p }; }
		if (c === 48 && p.length > 1) { return { k: PADDED, v: p }; }
		return { k: NUMBER, v: Number(p) };
	});
}

function comparePiece (x, y) {
	if (x.k !== y.k) { return x.k < y.k ? -1 : 1; }
	return x.v < y.v ? -1 : x.v > y.v ? 1 : 0;
}

module.exports = function naturalSort (a, b) {
	var x = '' + a, y = '' + b;
	if (x === y) { return 0; }
	var kx = naturalSort.insensitive ? x.toLowerCase() : x,
		ky = naturalSort.insensitive ? y.toLowerCase() : y,
		px = pieces(kx.replace(/^ +| +$/g, '')),
		py = pieces(ky.replace(/^ +| +$/g, '')),
		n = Math.min(px.length, py.length),
		c;
	for (var i = 0; i < n; i++) {
		c = comparePiece(px[i], py[i]);
		if (c) { return c; }
	}
	if (px.length !== py.length) { return px.length < py.length ? -1 : 1; }
	if (kx !== ky) { return kx < ky ? -1 : 1; }
	if (naturalSort.insensitive) { return 0; }
	return x < y ? -1 : 1;
};
