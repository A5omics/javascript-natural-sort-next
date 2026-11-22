# javascript-natural-sort-next

[javascript-natural-sort](https://github.com/Bill4Time/javascript-natural-sort) with a real ES module build. It is the same algorithm with the same results, published as both ESM and CommonJS.

The original has had no release since 2014 and ships CommonJS only, so Angular, Vite and other ESM bundlers warn about it:

```
▲ [WARNING] Module 'javascript-natural-sort' used by '...' is not ESM
  CommonJS or AMD dependencies can cause optimization bailouts.
```

## Install

```bash
npm install javascript-natural-sort-next
```

```js
import naturalSort from 'javascript-natural-sort-next'

['10', 9, 2, '1', '4'].sort(naturalSort) // ['1', 2, '4', 9, '10']

naturalSort.insensitive = true // case-insensitive, as in the original
```

`require('javascript-natural-sort-next')` returns the same function, as before.

### Keep the old name, no code changes

```json
"dependencies": {
  "javascript-natural-sort": "npm:javascript-natural-sort-next@^0.8.0"
}
```

## Same results, verified

- The CommonJS file is the original `naturalSort.js`, byte for byte. The ESM file is that same code with `export default` in place of `module.exports`, and a test fails if the two drift apart.
- The original's 53 `unit-tests.html` cases give the same results as published 0.7.1. That includes the one case 0.7.1 itself gets "wrong" (issue #2, `undefined` ordering). It's kept on purpose, so nothing reorders when you switch.
- 300,000 random comparisons, in both case modes, return the same sign as published 0.7.1. The inputs mix numbers, dates, hex, IP addresses, unicode, whitespace, `null`, `undefined` and objects.
- Types ship for both entry points.

The `insensitive` flag is set separately on the ESM and the CommonJS entry, so set it on the one you import.

---

## Original README

### Simple numerics

```javascript
>>> ['10',9,2,'1','4'].sort(naturalSort)
['1',2,'4',9,'10']
```

### Floats

```javascript
>>> ['10.0401',10.022,10.042,'10.021999'].sort(naturalSort)
['10.021999',10.022,'10.0401',10.042]
```

### Float & decimal notation

```javascript
>>> ['10.04f','10.039F','10.038d','10.037D'].sort(naturalSort)
['10.037D','10.038d','10.039F','10.04f']
```

### Scientific notation

```javascript
>>> ['1.528535047e5','1.528535047e7','1.528535047e3'].sort(naturalSort)
['1.528535047e3','1.528535047e5','1.528535047e7']
```

### IP addresses

```javascript
>>> ['192.168.0.100','192.168.0.1','192.168.1.1'].sort(naturalSort)
['192.168.0.1','192.168.0.100','192.168.1.1']
```

### Filenames

```javascript
>>> ['car.mov','01alpha.sgi','001alpha.sgi','my.string_41299.tif'].sort(naturalSort)
['001alpha.sgi','01alpha.sgi','car.mov','my.string_41299.tif'
```

### Dates

```javascript
>>> ['10/12/2008','10/11/2008','10/11/2007','10/12/2007'].sort(naturalSort)
['10/11/2007', '10/12/2007', '10/11/2008', '10/12/2008']
```

### Money

```javascript
>>> ['$10002.00','$10001.02','$10001.01'].sort(naturalSort)
['$10001.01','$10001.02','$10002.00']
```

### Movie Titles

```javascript
>>> ['1 Title - The Big Lebowski','1 Title - Gattaca','1 Title - Last Picture Show'].sort(naturalSort)
['1 Title - Gattaca','1 Title - Last Picture Show','1 Title - The Big Lebowski']
```

### By default - case-sensitive sorting

```javascript
>>> ['a', 'B'].sort(naturalSort);
['B', 'a']
```

### To enable case-insensitive sorting
```javascript
>>> naturalSort.insensitive = true;
>>> ['a', 'B'].sort(naturalSort);
['a', 'B']
```
