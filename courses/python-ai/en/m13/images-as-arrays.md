---
title: Pictures as arrays
status: published
packages: [numpy]
description: A digital picture is a grid of numbers. Draw pixel art with arrays, mirror, crop, invert, brighten and threshold pictures with slicing and vectorised maths, and flatten them for machine learning.
objectives:
  - "Explain how a picture is stored as a grid of pixel numbers, in grey or in colour"
  - "Draw, mirror, crop, rotate and shrink pictures with slicing"
  - "Change brightness and contrast with vectorised maths, without wrap-around errors"
  - "Flatten a picture into one row of numbers, as machine learning needs"
---
Look very closely at a phone or computer screen, perhaps with a magnifying glass. You will see that the picture is made of tiny coloured squares, packed tightly in rows and columns. Each square is called a **pixel** (short for "picture element"). A photo from a phone has millions of them.

Now imagine colouring in squared paper to make pixel art: each square gets one colour. If you wrote a **number** in each square instead, 0 for black and 255 for white, you would have described the picture completely, with a grid of numbers. And a grid of numbers is exactly what a NumPy array is.

So **a picture is an array**. Everything you learned in the last three lessons, slicing, masks and vectorised maths, works on pictures too. In this lesson you will draw, flip, crop and brighten pictures with a few lines of code, which is just what photo apps do. It is also how AI sees: the digit recogniser you will build in Module 16 reads pictures as arrays of numbers.

## Drawing with numbers

Let us start with the simplest kind of picture: each pixel is either **on** (1) or **off** (0). Here is an 8 × 8 smiley face:

```python run
import numpy as np

smile = np.array([
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 1, 0, 0, 0, 0, 1, 0],
    [1, 0, 1, 0, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 0, 0, 1, 0, 1],
    [1, 0, 0, 1, 1, 0, 0, 1],
    [0, 1, 0, 0, 0, 0, 1, 0],
    [0, 0, 1, 1, 1, 1, 0, 0],
])

def show(picture):
    for row in picture:
        print(" ".join("#" if pixel else "." for pixel in row))

show(smile)
print(smile.shape)
```

The `show` function prints a `#` for every pixel that is on, and a `.` for every pixel that is off, so we can see the picture in text. (A loop is fine here: it is only for **displaying**, not for maths.)

You can also draw with slices. Start from a blank canvas of zeros, and switch whole rows, columns or blocks on at once:

```python run
import numpy as np

def show(picture):
    for row in picture:
        print(" ".join("#" if pixel else "." for pixel in row))

canvas = np.zeros((7, 7), dtype=int)
canvas[0, :] = 1          # the top edge
canvas[-1, :] = 1         # the bottom edge
canvas[:, 0] = 1          # the left edge
canvas[:, -1] = 1         # the right edge
canvas[2:5, 2:5] = 1      # a filled square in the middle
show(canvas)
```

## Shades of grey

Real photos are not just on and off. In a **greyscale** picture, each pixel is a number from **0** (black) to **255** (white), and everything in between is a shade of grey: 128 is middle grey. Why 255? Because each pixel is stored in one **byte** of memory, and a byte can hold the 256 whole numbers from 0 to 255. NumPy calls this type `uint8`: an **u**nsigned (no minus sign) **int**eger of **8** bits.

To see a grey picture in text, we can use characters that look darker or lighter: a space for black, up to `@` for white:

```python run
import numpy as np

def show(picture):
    shades = " .:-=+*#%@"
    for row in picture:
        print("".join(shades[int(pixel) * 9 // 255] * 2 for pixel in row))

gradient = np.zeros((4, 1)) + np.linspace(0, 255, 10)
gradient = gradient.astype(np.uint8)
print(gradient)
show(gradient)
```

`np.zeros((4, 1)) + np.linspace(0, 255, 10)` uses broadcasting from the last lesson: a column of 4 zeros plus a row of 10 shades makes a 4 × 10 picture that fades from black on the left to white on the right.

## Flipping, cropping and rotating

Because a picture is an array, slicing it changes the picture:

```python run
import numpy as np

def show(picture):
    for row in picture:
        print(" ".join("#" if pixel else "." for pixel in row))

arrow = np.array([
    [0, 0, 1, 0, 0],
    [0, 1, 1, 0, 0],
    [1, 1, 1, 1, 1],
    [0, 1, 1, 0, 0],
    [0, 0, 1, 0, 0],
])
print("original"); show(arrow)
print("mirror"); show(arrow[:, ::-1])
print("upside down"); show(arrow[::-1])
print("crop"); show(arrow[1:4, 0:3])
print("rotated"); show(np.rot90(arrow))
```

- `arrow[:, ::-1]` keeps every row, but reverses the columns: a **mirror** image, like a reflection in a mirror.
- `arrow[::-1]` reverses the order of the rows: **upside down**.
- `arrow[1:4, 0:3]` cuts out a rectangle: a **crop**.
- `np.rot90(arrow)` **rotates** the picture a quarter turn, anticlockwise.

Taking every second row and column makes the picture half as wide and half as tall:

```python run
import numpy as np

big = np.arange(64).reshape(8, 8)
small = big[::2, ::2]
print(small.shape)
```

This is a simple way to **shrink** a picture: it keeps one pixel in every 2 × 2 block.

## Changing brightness

Vectorised maths changes every pixel at once. The **negative** of a picture, where black becomes white and white becomes black, is just 255 minus every pixel:

```python run
import numpy as np

pixels = np.array([0, 64, 128, 200, 255], dtype=np.uint8)
print(255 - pixels)
```

To make a picture **brighter**, add to every pixel. But careful: there is a trap!

```python run
import numpy as np

pixels = np.array([100, 200, 250], dtype=np.uint8)
print(pixels + 10)
```

100 + 10 = 110 and 200 + 10 = 210, as expected. But 250 + 10 gave **4**, not 260! A `uint8` can only hold 0 to 255, so the number **wraps around**, like a car's distance counter going from 999999 back to 000000: 260 − 256 = 4. A bright pixel suddenly turns almost black.

The safe way: convert to ordinary ints first, so there is room for big numbers, then **clip** the result into the range 0 to 255, then convert back:

```python run
import numpy as np

pixels = np.array([100, 200, 250], dtype=np.uint8)
brighter = np.clip(pixels.astype(int) + 10, 0, 255).astype(np.uint8)
print(brighter)
```

Now the 250 becomes 255, the brightest white, instead of wrapping around. Every photo app does something like this.

## Black and white with a mask

A **threshold** turns a grey picture into pure black and white: every pixel brighter than a chosen value becomes white, and the rest black. With a mask from the last lesson, it is one line:

```python run
import numpy as np

grey = np.array([[ 30, 200,  90],
                 [140,  10, 250],
                 [ 60, 180, 120]], dtype=np.uint8)

black_white = np.where(grey > 128, 255, 0)
print(black_white)
print((grey > 128).sum(), "white pixels")
```

Some useful questions you can answer with what you know:

```python run
import numpy as np

grey = np.array([[ 30, 200,  90],
                 [140,  10, 250],
                 [ 60, 180, 120]])

print(grey.mean())                  # how bright the picture is overall
print(grey.mean(axis=1))            # how bright each row is
row, col = np.unravel_index(grey.argmax(), grey.shape)
print(int(row), int(col))           # where the brightest pixel is
```

`grey.argmax()` gives the position of the biggest number as if the picture were one long row (here, 5). `np.unravel_index` turns that into a (row, column) pair: row 1, column 2.

## Colour pictures

A colour pixel needs **three** numbers: how much **red**, how much **green** and how much **blue** light to mix. Your screen mixes these three colours of light to make every colour you see. Pure red is (255, 0, 0), yellow is red plus green, (255, 255, 0), and white is all three at full strength, (255, 255, 255).

So a colour picture has **three** dimensions: (height, width, 3). The last axis holds the three colour **channels**:

```python run
import numpy as np

photo = np.zeros((2, 3, 3), dtype=np.uint8)   # 2 rows, 3 columns, 3 colours
photo[0, 0] = [255, 0, 0]       # red
photo[0, 1] = [0, 255, 0]       # green
photo[0, 2] = [0, 0, 255]       # blue
photo[1, :] = [255, 255, 0]     # the whole bottom row yellow
print(photo.shape)
print(photo[:, :, 0])           # just the red channel
grey = photo.mean(axis=2)       # average the three colours
print(grey.round())
```

`photo[:, :, 0]` takes every row and every column, but only colour 0, red. `photo.mean(axis=2)` squashes the colour axis, giving a simple greyscale version of the picture. (Real photo apps use a weighted average, because our eyes are more sensitive to green than to blue.)

## Flattening: a picture as one long row

Machine learning models usually want each example as **one row of numbers**. So a picture of 7 rows by 5 columns is **flattened** into 35 numbers, row after row, like reading a book line by line:

```python run
import numpy as np

seven = np.array([
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 1, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 1, 0, 0, 0],
])
flat = seven.reshape(-1)
print(flat.shape)
print(flat)
print(np.array_equal(flat.reshape(7, 5), seven))
```

`reshape(-1)` means "one dimension, as long as needed": 7 × 5 = 35. And `reshape(7, 5)` turns the long row back into the picture. This is exactly how the digit recogniser in Module 16 will see its digits: 35 numbers, each 0 or 1.

## Common mistakes

**Wrap-around with `uint8`.** 250 + 10 becomes 4. Convert with `.astype(int)`, do the maths, `np.clip(..., 0, 255)`, then convert back.

**Mixing up mirror and upside down.** `[:, ::-1]` reverses the columns (left and right swap); `[::-1]` reverses the rows (top and bottom swap).

**Forgetting the colour axis.** A colour picture has shape (height, width, 3). The mean of all its colours per pixel is `mean(axis=2)`, not `axis=1`.

**Using `argmax` on its own for a position.** It counts along the flattened picture. Use `np.unravel_index` to get the row and the column.

## Your turn

````exercise
title: Draw a plus sign
prompt: |
  Starting from a 5 × 5 canvas of zeros (`dtype=int`), use slices to draw a plus sign: switch on the whole middle row and the whole middle column. Call the result `plus`, then print it with the `show` function.

  ```text
  . . # . .
  . . # . .
  # # # # #
  . . # . .
  . . # . .
  ```
starter: |
  import numpy as np

  def show(picture):
      for row in picture:
          print(" ".join("#" if pixel else "." for pixel in row))
solution: |
  import numpy as np

  def show(picture):
      for row in picture:
          print(" ".join("#" if pixel else "." for pixel in row))

  plus = np.zeros((5, 5), dtype=int)
  plus[2, :] = 1
  plus[:, 2] = 1
  show(plus)
tests: |
  import numpy as np
  want = np.zeros((5, 5), dtype=int)
  want[2, :] = 1
  want[:, 2] = 1
  check(defined("plus") and isinstance(plus, np.ndarray) and np.array_equal(plus, want), "plus should be 1 on the middle row and the middle column, and 0 elsewhere.")
  check(output_lines == [". . # . .", ". . # . .", "# # # # #", ". . # . .", ". . # . ."], "Print the plus sign with show(plus).")
hints:
  - "plus = np.zeros((5, 5), dtype=int)"
  - "The middle row is plus[2, :]; the middle column is plus[:, 2]. Set each to 1."
````

```exercise
title: Mirror, negative and crop
prompt: |
  `photo` is a small 6 × 6 greyscale picture (`uint8`). Using slicing and vectorised maths (no loops), make:

  - `mirror`: the picture reflected left to right;
  - `upside_down`: the picture turned upside down;
  - `negative`: black and white swapped (255 minus every pixel);
  - `middle`: the 2 × 2 block in the very centre of the picture (rows 2 and 3, columns 2 and 3).

  Print `middle`.
starter: |
  import numpy as np

  photo = (np.arange(36).reshape(6, 6) * 7).astype(np.uint8)
solution: |
  import numpy as np

  photo = (np.arange(36).reshape(6, 6) * 7).astype(np.uint8)
  mirror = photo[:, ::-1]
  upside_down = photo[::-1]
  negative = 255 - photo
  middle = photo[2:4, 2:4]
  print(middle)
tests: |
  import numpy as np
  check(defined("mirror") and np.array_equal(mirror, np.fliplr(photo)), "mirror should reverse the columns: photo[:, ::-1].")
  check(defined("upside_down") and np.array_equal(upside_down, np.flipud(photo)), "upside_down should reverse the rows: photo[::-1].")
  check(defined("negative") and np.array_equal(negative, 255 - photo.astype(int)), "negative should be 255 minus every pixel.")
  check(defined("middle") and np.array_equal(middle, [[98, 105], [140, 147]]), "middle should be rows 2-3, columns 2-3: [[98 105] [140 147]].")
  check("for " not in source, "Use slicing and vectorised maths, not loops.")
hints:
  - "Left to right: reverse the columns, photo[:, ::-1]. Upside down: reverse the rows, photo[::-1]."
  - "negative = 255 - photo"
  - "Rows 2 and 3 are 2:4; columns 2 and 3 are 2:4 too."
```

```exercise
title: Brighten without wrapping
prompt: |
  Write `brighten(picture, amount)`. It returns a new `uint8` picture with `amount` added to every pixel, **without** wrap-around: any result above 255 must become 255, and (for a negative `amount`, which darkens) any result below 0 must become 0.

  `brighten(np.array([100, 200, 250], dtype=np.uint8), 10)` is `[110 210 255]`.
starter: |
  import numpy as np

  def brighten(picture, amount):
      return picture + amount
solution: |
  import numpy as np

  def brighten(picture, amount):
      result = picture.astype(int) + amount
      return np.clip(result, 0, 255).astype(np.uint8)
tests: |
  import numpy as np
  pixels = np.array([100, 200, 250], dtype=np.uint8)
  out = brighten(pixels, 10)
  check(out.tolist() == [110, 210, 255], "brighten([100, 200, 250], 10) should be [110, 210, 255], not wrap around to 4.")
  check(out.dtype == np.uint8, "The result should still be a uint8 picture: use .astype(np.uint8) at the end.")
  check(brighten(np.array([5, 30, 255], dtype=np.uint8), -20).tolist() == [0, 10, 235], "A negative amount darkens: [5, 30, 255] minus 20 should be [0, 10, 235].")
  check(pixels.tolist() == [100, 200, 250], "The original picture must not change.")
  big = np.full((3, 4), 240, dtype=np.uint8)
  check(np.array_equal(brighten(big, 100), np.full((3, 4), 255)), "brighten should work on a whole 2D picture.")
hints:
  - "First make room for big numbers: picture.astype(int)."
  - "Add the amount, then np.clip(..., 0, 255) keeps every value in range."
  - "Finally .astype(np.uint8) turns it back into a picture."
```

```exercise
title: Black and white, then flatten
prompt: |
  `scan` is a 7 × 5 greyscale scan of a handwritten digit. Make:

  - `ink`: a black-and-white version, as an `int` array with 1 where the pixel is **darker** than 100 (where there is ink) and 0 elsewhere;
  - `ink_count`: how many pixels have ink (an int);
  - `flat`: `ink` flattened into one row of 35 numbers;
  - `darkest`: the (row, column) position of the darkest pixel of `scan`, as a tuple of two ints.

  Print `ink_count` and `darkest`: `14 (0, 2)`
starter: |
  import numpy as np

  scan = np.array([
      [240,  30,  10,  25, 235],
      [ 20, 230, 245, 240,  35],
      [250, 245, 240,  45, 230],
      [245, 235,  60, 250, 240],
      [240,  55, 245, 240, 250],
      [ 40, 245, 250, 235, 245],
      [ 30,  20,  50,  40,  45],
  ], dtype=np.uint8)
solution: |
  import numpy as np

  scan = np.array([
      [240,  30,  10,  25, 235],
      [ 20, 230, 245, 240,  35],
      [250, 245, 240,  45, 230],
      [245, 235,  60, 250, 240],
      [240,  55, 245, 240, 250],
      [ 40, 245, 250, 235, 245],
      [ 30,  20,  50,  40,  45],
  ], dtype=np.uint8)
  ink = (scan < 100).astype(int)
  ink_count = int(ink.sum())
  flat = ink.reshape(-1)
  row, col = np.unravel_index(scan.argmin(), scan.shape)
  darkest = (int(row), int(col))
  print(ink_count, darkest)
tests: |
  import numpy as np
  want = (scan < 100).astype(int)
  check(defined("ink") and np.array_equal(ink, want), "ink should be 1 where scan < 100, and 0 elsewhere.")
  check(defined("ink_count") and ink_count == 14, "ink_count should be the number of ink pixels: 14.")
  check(defined("flat") and np.shape(flat) == (35,) and np.array_equal(flat, want.reshape(-1)), "flat should be ink as one row of 35 numbers.")
  check(defined("darkest") and tuple(darkest) == (0, 2), "The darkest pixel (10) is at row 0, column 2.")
  check(output.strip() == "14 (0, 2)", "Print ink_count and darkest: 14 (0, 2)")
hints:
  - "(scan < 100) is a mask; .astype(int) turns True and False into 1 and 0."
  - "flat = ink.reshape(-1)"
  - "scan.argmin() is the position of the darkest pixel in the flattened picture; np.unravel_index(..., scan.shape) turns it into (row, column)."
```

```quiz
- q: "In a greyscale picture stored as uint8, what does the number 0 mean?"
  options:
    - "White"
    - "Black"
    - "Middle grey"
  answer: 1
  explain: "0 is black, 255 is white, and the numbers in between are shades of grey."
- q: "Which slice mirrors a picture left to right?"
  options:
    - "`picture[::-1]`"
    - "`picture[:, ::-1]`"
    - "`picture[::2, ::2]`"
  answer: 1
  explain: "Reversing the columns swaps left and right. Reversing the rows turns it upside down."
- q: "What is `np.array([250], dtype=np.uint8) + 10`?"
  options:
    - "`[260]`"
    - "`[255]`"
    - "`[4]`"
  answer: 2
  explain: "A uint8 holds only 0 to 255, so 260 wraps around to 260 − 256 = 4. Convert and clip to avoid it."
- q: "What is the shape of a colour picture 480 pixels high and 640 pixels wide?"
  options:
    - "`(640, 480)`"
    - "`(480, 640, 3)`"
    - "`(3, 640, 480)`"
  answer: 1
  explain: "(height, width, colour channels): rows first, then columns, then red, green and blue."
- q: "A picture has shape (7, 5). What is the shape of `picture.reshape(-1)`?"
  options:
    - "`(35,)`"
    - "`(7, 5)`"
    - "`(5, 7)`"
  answer: 0
  explain: "-1 means 'as long as needed': all 7 × 5 = 35 pixels in one row."
- q: "How do you make a pure black-and-white version of a grey picture?"
  options:
    - "`picture * 2`"
    - "`np.where(picture > 128, 255, 0)`"
    - "`picture[::2]`"
  answer: 1
  explain: "A threshold: every pixel brighter than 128 becomes white (255), the rest black (0)."
```

## Key ideas

- A digital picture is a grid of **pixels**, so it is an array. Greyscale pixels are numbers from 0 (black) to 255 (white), stored as `uint8`.
- Slicing changes the picture: `[:, ::-1]` mirrors, `[::-1]` turns upside down, `[r1:r2, c1:c2]` crops, `[::2, ::2]` shrinks, `np.rot90` rotates.
- Vectorised maths changes every pixel: `255 - picture` makes a negative. To brighten safely, convert to `int`, add, `np.clip` to 0..255, and convert back to `uint8`.
- A threshold mask makes black and white: `np.where(picture > 128, 255, 0)`.
- Colour pictures have shape (height, width, 3): red, green and blue **channels**.
- Machine learning often wants pictures **flattened** into one row of numbers: `picture.reshape(-1)`.

## New words

- **Pixel**: one tiny square of a digital picture.
- **Greyscale**: a picture made only of shades of grey, one number per pixel.
- **uint8**: a whole-number type that holds 0 to 255, one byte per number.
- **Wrap-around**: when a number goes past the biggest value its type can hold and starts again from 0.
- **Threshold**: a value that splits pixels (or any data) into two groups.
- **Channel**: one colour layer of a colour picture: red, green or blue.
- **Flatten**: turn a grid into one long row of numbers.
