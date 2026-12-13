# javascript-natural-sort-next

A natural sort comparator that is a real total order, so `Array.prototype.sort` gives the same answer whatever order the input is in. It keeps the API of [javascript-natural-sort](https://github.com/Bill4Time/javascript-natural-sort), ships ESM and CommonJS, and has no dependencies.

```js
import naturalSort from 'javascript-natural-sort-next'

['10', 9, 2, '1', '4'].sort(naturalSort) // ['1', 2, '4', 9, '10']

naturalSort.insensitive = true // case-insensitive, as in the original
```

`require('javascript-natural-sort-next')` returns the same function.

## Why 1.0

The original comparator is not consistent. For some pairs, `naturalSort(a, b)` and `naturalSort(b, a)` return the same sign, and some triples loop:

```js
// javascript-natural-sort 0.7.1
naturalSort('.a', '0xa')  // -1
naturalSort('0xa', '.a')  // -1

naturalSort('0.5', '1e-7') // -1
naturalSort('1e-7', '1e-6') // -1
naturalSort('1e-6', '0.5')  // -1, a cycle
```

With a comparator like that, `sort` depends on the input order. This was reported for mathjs's `compareNatural` in [josdejong/mathjs#3855](https://github.com/josdejong/mathjs/issues/3855).

1.0 fixes it by construction. Each string becomes a list of pieces (a whole number, a whole date, or runs of digits and text), and lists are compared piece by piece with one fixed rule. Ties fall back to plain string order, so two different strings never compare equal (except for case in insensitive mode).

## What changed from 0.8 / javascript-natural-sort 0.7.1

- Results are the same for most inputs. 51 of the original's 53 `unit-tests.html` cases pass (0.7.1 passes 52). The one it loses is the order of `''` against `0` and `'0'`; `''` now sorts first.
- On random strings, 94.7% of the pairs 0.7.1 orders consistently get the same answer. The rest are mostly odd mixes of zero-padded numbers with negatives or `0`.
- `'0.5'` is read as the number 0.5. 0.7.1 read it as text because of the leading zero, which is where the cycles above came from.
- It is about twice as fast.

If you need 0.7.1's exact results, stay on 0.8.x, which is the original code with an ESM build.

## Tested

- A consistency check sorts random arrays of numbers, dates, hex, versions, unicode, whitespace, `null` and objects, then checks every pair in the result (both case modes), and that shuffling the input doesn't change the output.
- The cycles from mathjs#3855 are covered.
- mathjs's full unit test suite (6,723 tests) passes with this comparator in place of javascript-natural-sort.

---

## Examples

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
