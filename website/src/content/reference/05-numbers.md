---
title: Numbers
description: Whole numbers and decimals, how they are printed, and their limits.
order: 5
group: Values
---

miniLang has one kind of number, which can be whole or a decimal.

```minilang
print 42
print 2.5
print -7
print 7 / 2
--- output
42
2.5
-7
3.5
```

## Writing numbers

- A number is written with digits, and a decimal with a dot: `3.14`.
- There must be a digit on each side of the dot: `0.5`, not `.5`, and `5.0`
  or `5`, not `5.`.
- A minus sign makes a number negative: `-3`. It is really the
  [minus operator](/reference/arithmetic), so `- 3` works too.
- There are no commas or underscores in numbers: write `1000000`.

```minilang
print .5
--- output
Error on line 1: unexpected character '.'
```

## Whole numbers are exact

Whole numbers can be as big as you like, and calculations with them are exact:

```minilang
print 123456789 * 987654321
print 99999999999 * 99999999999
--- output
121932631112635269
9999999999800000000001
```

A number written in a program can have at most 300 digits before the dot.

## Decimals are rounded to 15 digits

Computers store most decimals with a tiny error: `0.1 + 0.2` is really
`0.30000000000000004`. miniLang hides this by rounding decimals to 15 digits
whenever it prints or compares them. So decimals behave the way they look:

```minilang
print 0.1 + 0.2
print 0.1 + 0.2 == 0.3
print 2 / 3
--- output
0.3
true
0.666666666666667
```

When two decimals cancel out exactly, as in `0.3 - 0.1 - 0.1 - 0.1`, the answer
is exactly 0, not a tiny leftover.

The cost of rounding is that two decimals which differ only after the 15th
digit count as equal.

## How numbers are printed

- A decimal that is a whole number prints without `.0`: `6 / 3` prints `2`.
- There is never an exponent: `0.0000001` prints as it is, not as `1e-07`.
- Negative zero prints as `0`.

```minilang
print 6 / 3
print 1 / 10000000
print 10000000000000000 * 1.0
--- output
2
0.0000001
10000000000000000
```

## Numbers and other values

A number is never equal to text or to `true` and `false`, even if they look
alike: `5 == "5"` and `1 == true` are both `false`. `+` joins a number to text:
`"Age: " + 25` gives `"Age: 25"`. See [Text](/reference/text).

## Errors

Decimals have a limit, about 1.8 followed by 308 zeros. A calculation that goes
past it is an error:

```minilang
x = 2.5
for i from 1 to 400 {
    x = x * 10
}
--- output
Error on line 3: number too large
```

See also [Arithmetic](/reference/arithmetic) for dividing by zero, and the
other errors of `+`, `-`, `*` and `/`.
