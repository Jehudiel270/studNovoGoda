local sourcePath = "D:/art/studio-de-voeux/pixel-wish-box.aseprite"

local sprite = Sprite(64, 64, ColorMode.RGB)
local layer = sprite.layers[1]
layer.name = "Pixel gift and sparkles"

local image = Image(64, 64, ColorMode.RGB)
local palette = {
  outline = Color { r = 88, g = 49, b = 76, a = 255 },
  shadow = Color { r = 132, g = 65, b = 83, a = 255 },
  rose = Color { r = 220, g = 103, b = 119, a = 255 },
  lightRose = Color { r = 255, g = 157, b = 143, a = 255 },
  cream = Color { r = 255, g = 225, b = 169, a = 255 },
  gold = Color { r = 240, g = 185, b = 96, a = 255 },
  pale = Color { r = 255, g = 246, b = 211, a = 255 },
}

local function rect(x, y, width, height, color)
  for row = y, y + height - 1 do
    for column = x, x + width - 1 do
      image:drawPixel(column, row, color)
    end
  end
end

local function sparkle(x, y, color)
  rect(x + 2, y, 1, 5, color)
  rect(x, y + 2, 5, 1, color)
  image:drawPixel(x + 1, y + 1, color)
  image:drawPixel(x + 3, y + 1, color)
  image:drawPixel(x + 1, y + 3, color)
  image:drawPixel(x + 3, y + 3, color)
end

sparkle(9, 17, palette.pale)
sparkle(49, 15, palette.gold)
sparkle(12, 43, palette.gold)
sparkle(47, 45, palette.pale)
rect(16, 11, 2, 2, palette.lightRose)
rect(45, 27, 2, 2, palette.cream)

rect(15, 49, 34, 4, palette.outline)
rect(18, 48, 28, 2, palette.shadow)

rect(17, 29, 30, 7, palette.outline)
rect(19, 30, 26, 5, palette.gold)
rect(19, 30, 26, 1, palette.cream)
rect(29, 30, 6, 5, palette.rose)
rect(30, 30, 4, 4, palette.lightRose)

rect(19, 35, 26, 15, palette.outline)
rect(21, 36, 22, 12, palette.rose)
rect(21, 36, 22, 2, palette.lightRose)
rect(21, 38, 2, 10, palette.shadow)
rect(41, 38, 2, 10, palette.shadow)
rect(29, 35, 6, 14, palette.gold)
rect(30, 36, 2, 12, palette.cream)
rect(30, 48, 4, 2, palette.outline)

rect(22, 24, 5, 2, palette.outline)
rect(20, 22, 4, 3, palette.rose)
rect(22, 20, 5, 3, palette.lightRose)
rect(26, 22, 5, 4, palette.cream)
rect(27, 23, 5, 3, palette.gold)
rect(31, 22, 5, 4, palette.cream)
rect(35, 20, 5, 3, palette.lightRose)
rect(39, 22, 4, 3, palette.rose)
rect(37, 24, 5, 2, palette.outline)
rect(29, 23, 6, 5, palette.rose)
rect(30, 23, 4, 4, palette.gold)

sprite:newCel(layer, 1, image, Point(0, 0))
sprite:saveAs(sourcePath)
