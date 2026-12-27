local artworkRoot = os.getenv("STUDIO_ARTWORK_ROOT") or "D:/art/studio-de-voeux"
local sourceDir = artworkRoot .. "/collection-2d"

local motifs = {
  "heart-note", "balloon", "envelope", "cake", "blossom",
  "crescent-moon", "camera", "storybook", "wishing-star", "lantern",
  "paper-plane", "orbit-planet", "trophy", "key", "leaf",
  "music-note", "snowflake", "seashell", "puzzle", "little-house",
  "fireworks", "candle", "hot-air-balloon", "sailboat", "flower-bouquet",
}

local mainColors = {
  {222, 91, 120}, {238, 117, 78}, {107, 165, 199}, {221, 143, 79}, {197, 113, 155},
  {108, 119, 188}, {89, 157, 154}, {168, 113, 86}, {238, 182, 73}, {114, 159, 132},
  {91, 154, 216}, {117, 111, 191}, {216, 158, 64}, {133, 153, 100}, {115, 175, 132},
  {179, 105, 160}, {115, 165, 202}, {197, 130, 107}, {114, 138, 185}, {187, 132, 93},
  {220, 111, 72}, {219, 143, 75}, {220, 104, 128}, {82, 151, 183}, {193, 111, 149},
}

local image
local currentPalette

local function color(rgb, lightness)
  local factor = lightness or 1
  return Color {
    r = math.min(255, math.floor(rgb[1] * factor)),
    g = math.min(255, math.floor(rgb[2] * factor)),
    b = math.min(255, math.floor(rgb[3] * factor)),
    a = 255,
  }
end

local function palette(index)
  local main = mainColors[index]
  local nextColor = mainColors[(index % #mainColors) + 1]
  return {
    outline = Color { r = 54, g = 43, b = 65, a = 255 },
    shadow = color(main, 0.57),
    main = color(main),
    light = color(main, 1.34),
    accent = color(nextColor, 1.12),
    cream = Color { r = 255, g = 233, b = 181, a = 255 },
  }
end

local function rect(x, y, width, height, fill)
  for row = y, y + height - 1 do
    for column = x, x + width - 1 do
      image:drawPixel(column, row, fill)
    end
  end
end

local function line(x1, y1, x2, y2, fill)
  local dx = math.abs(x2 - x1)
  local sx = x1 < x2 and 1 or -1
  local dy = -math.abs(y2 - y1)
  local sy = y1 < y2 and 1 or -1
  local err = dx + dy
  while true do
    image:drawPixel(x1, y1, fill)
    if x1 == x2 and y1 == y2 then break end
    local twice = 2 * err
    if twice >= dy then
      err = err + dy
      x1 = x1 + sx
    end
    if twice <= dx then
      err = err + dx
      y1 = y1 + sy
    end
  end
end

local function ellipse(cx, cy, rx, ry, fill)
  for y = -ry, ry do
    for x = -rx, rx do
      if (x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1 then
        image:drawPixel(cx + x, cy + y, fill)
      end
    end
  end
end

local function outlinedEllipse(cx, cy, rx, ry, fill, outline)
  ellipse(cx, cy, rx, ry, outline)
  if rx > 2 and ry > 2 then ellipse(cx, cy, rx - 2, ry - 2, fill) end
end

local function polygon(points, fill)
  local minX, maxX, minY, maxY = 64, 0, 64, 0
  for _, point in ipairs(points) do
    minX = math.min(minX, point[1])
    maxX = math.max(maxX, point[1])
    minY = math.min(minY, point[2])
    maxY = math.max(maxY, point[2])
  end

  for y = minY, maxY do
    for x = minX, maxX do
      local inside = false
      local previous = #points
      for current = 1, #points do
        local a = points[current]
        local b = points[previous]
        if ((a[2] > y) ~= (b[2] > y))
          and (x < (b[1] - a[1]) * (y - a[2]) / (b[2] - a[2]) + a[1]) then
          inside = not inside
        end
        previous = current
      end
      if inside then image:drawPixel(x, y, fill) end
    end
  end

  for index = 1, #points do
    local nextIndex = index % #points + 1
    line(points[index][1], points[index][2], points[nextIndex][1], points[nextIndex][2], currentPalette.outline)
  end
end

local function sparkle(x, y, fill)
  rect(x + 2, y, 1, 5, fill)
  rect(x, y + 2, 5, 1, fill)
  image:drawPixel(x + 1, y + 1, fill)
  image:drawPixel(x + 3, y + 1, fill)
  image:drawPixel(x + 1, y + 3, fill)
  image:drawPixel(x + 3, y + 3, fill)
end

local function drawMotif(index, colors)
  currentPalette = colors
  local floorY = 53
  ellipse(32, floorY, 17, 3, colors.shadow)
  sparkle(10, 15, colors.cream)
  sparkle(49, 20, colors.accent)

  if index == 1 then
    polygon({{32, 50}, {15, 34}, {12, 27}, {15, 21}, {22, 19}, {27, 22}, {32, 28}, {37, 22}, {43, 19}, {49, 22}, {52, 28}, {49, 35}}, colors.main)
    rect(19, 23, 3, 2, colors.light)
    rect(24, 26, 3, 2, colors.light)
    sparkle(31, 35, colors.cream)
  elseif index == 2 then
    outlinedEllipse(32, 28, 15, 19, colors.main, colors.outline)
    ellipse(27, 21, 4, 7, colors.light)
    polygon({{29, 46}, {35, 46}, {32, 52}}, colors.main)
    line(32, 51, 28, 59, colors.outline)
    line(28, 59, 36, 59, colors.shadow)
  elseif index == 3 then
    rect(11, 21, 42, 29, colors.outline)
    rect(14, 24, 36, 23, colors.main)
    polygon({{14, 25}, {32, 38}, {52, 25}, {52, 28}, {32, 43}, {14, 28}}, colors.light)
    line(14, 47, 27, 36, colors.outline)
    line(52, 47, 37, 36, colors.outline)
  elseif index == 4 then
    rect(16, 34, 32, 17, colors.outline)
    rect(19, 36, 26, 13, colors.main)
    rect(19, 36, 26, 4, colors.light)
    rect(23, 40, 3, 3, colors.accent)
    rect(38, 42, 3, 3, colors.accent)
    rect(30, 22, 4, 13, colors.outline)
    rect(31, 23, 2, 10, colors.cream)
    polygon({{30, 21}, {32, 15}, {34, 21}}, colors.accent)
  elseif index == 5 then
    outlinedEllipse(32, 31, 7, 7, colors.accent, colors.outline)
    for _, point in ipairs({{32, 18}, {43, 25}, {40, 39}, {24, 40}, {21, 25}}) do
      outlinedEllipse(point[1], point[2], 7, 9, colors.main, colors.outline)
      ellipse(point[1] - 2, point[2] - 2, 2, 3, colors.light)
    end
    ellipse(32, 31, 5, 5, colors.cream)
  elseif index == 6 then
    polygon({{40, 13}, {34, 19}, {31, 27}, {32, 36}, {38, 44}, {47, 48}, {40, 50}, {29, 47}, {21, 39}, {18, 28}, {22, 19}, {30, 14}}, colors.main)
    line(39, 19, 35, 25, colors.light)
    sparkle(23, 24, colors.cream)
    sparkle(46, 15, colors.accent)
  elseif index == 7 then
    rect(12, 24, 40, 27, colors.outline)
    rect(15, 27, 34, 21, colors.main)
    rect(18, 22, 10, 4, colors.outline)
    rect(20, 23, 6, 2, colors.accent)
    outlinedEllipse(34, 37, 10, 10, colors.accent, colors.outline)
    ellipse(34, 37, 5, 5, colors.main)
    rect(43, 28, 4, 4, colors.cream)
  elseif index == 8 then
    rect(13, 20, 38, 32, colors.outline)
    rect(16, 23, 32, 26, colors.main)
    rect(31, 24, 3, 24, colors.outline)
    rect(19, 27, 9, 2, colors.cream)
    rect(19, 32, 9, 2, colors.light)
    rect(37, 28, 8, 2, colors.cream)
    rect(37, 33, 8, 2, colors.light)
    rect(19, 41, 9, 3, colors.accent)
    rect(37, 41, 8, 3, colors.accent)
  elseif index == 9 then
    polygon({{32, 12}, {37, 25}, {51, 26}, {40, 34}, {44, 48}, {32, 40}, {20, 48}, {24, 34}, {13, 26}, {27, 25}}, colors.main)
    polygon({{31, 18}, {34, 27}, {43, 28}, {36, 33}, {38, 42}, {31, 37}}, colors.light)
    sparkle(12, 42, colors.cream)
  elseif index == 10 then
    polygon({{24, 13}, {40, 13}, {37, 18}, {27, 18}}, colors.accent)
    rect(21, 19, 22, 29, colors.outline)
    rect(24, 22, 16, 22, colors.main)
    rect(27, 25, 10, 16, colors.cream)
    rect(30, 28, 4, 11, colors.light)
    rect(28, 47, 8, 4, colors.outline)
    rect(25, 52, 14, 3, colors.shadow)
    line(26, 18, 23, 14, colors.outline)
    line(38, 18, 41, 14, colors.outline)
  elseif index == 11 then
    polygon({{12, 31}, {52, 15}, {35, 51}, {31, 36}, {21, 42}, {26, 34}}, colors.main)
    line(27, 34, 52, 15, colors.cream)
    line(32, 36, 37, 31, colors.light)
    sparkle(15, 19, colors.accent)
  elseif index == 12 then
    outlinedEllipse(32, 32, 14, 14, colors.main, colors.outline)
    ellipse(27, 27, 4, 4, colors.light)
    ellipse(38, 38, 3, 3, colors.accent)
    line(11, 38, 53, 24, colors.cream)
    line(12, 40, 52, 26, colors.outline)
    sparkle(46, 14, colors.accent)
  elseif index == 13 then
    polygon({{18, 18}, {46, 18}, {43, 31}, {37, 37}, {27, 37}, {21, 31}}, colors.main)
    rect(28, 36, 8, 7, colors.accent)
    rect(23, 43, 18, 4, colors.outline)
    rect(19, 47, 26, 5, colors.cream)
    line(17, 20, 12, 19, colors.outline)
    line(12, 19, 15, 31, colors.outline)
    line(15, 31, 22, 33, colors.outline)
    line(47, 20, 52, 19, colors.outline)
    line(52, 19, 49, 31, colors.outline)
    line(49, 31, 42, 33, colors.outline)
    sparkle(32, 23, colors.cream)
  elseif index == 14 then
    outlinedEllipse(22, 27, 11, 11, colors.accent, colors.outline)
    ellipse(22, 27, 5, 5, colors.outline)
    rect(30, 25, 21, 5, colors.main)
    rect(42, 29, 4, 8, colors.outline)
    rect(47, 29, 4, 6, colors.outline)
    rect(32, 26, 15, 2, colors.light)
    sparkle(17, 22, colors.cream)
  elseif index == 15 then
    polygon({{15, 42}, {19, 27}, {30, 17}, {47, 14}, {45, 30}, {35, 43}, {20, 47}}, colors.main)
    line(19, 44, 43, 19, colors.cream)
    line(26, 37, 25, 28, colors.light)
    line(32, 31, 40, 30, colors.light)
    line(20, 46, 36, 55, colors.outline)
    sparkle(44, 41, colors.accent)
  elseif index == 16 then
    rect(29, 14, 5, 29, colors.outline)
    rect(33, 14, 15, 4, colors.accent)
    polygon({{32, 19}, {48, 18}, {48, 23}, {32, 25}}, colors.light)
    outlinedEllipse(24, 46, 8, 6, colors.main, colors.outline)
    outlinedEllipse(41, 42, 8, 6, colors.main, colors.outline)
    sparkle(16, 20, colors.cream)
  elseif index == 17 then
    for _, arm in ipairs({{{32, 13}, {32, 51}}, {{15, 22}, {49, 42}}, {{15, 42}, {49, 22}}}) do
      line(arm[1][1], arm[1][2], arm[2][1], arm[2][2], colors.main)
      line(arm[1][1] - 1, arm[1][2], arm[2][1] - 1, arm[2][2], colors.outline)
    end
    for _, point in ipairs({{32, 13}, {32, 51}, {15, 22}, {49, 42}, {15, 42}, {49, 22}}) do
      line(point[1], point[2], 32, 32, colors.light)
    end
    sparkle(44, 13, colors.cream)
  elseif index == 18 then
    polygon({{16, 48}, {15, 34}, {19, 25}, {25, 21}, {32, 20}, {39, 21}, {45, 25}, {49, 34}, {48, 48}}, colors.main)
    for x = 21, 43, 6 do
      line(32, 22, x, 46, colors.light)
      line(x, 46, x, 31, colors.accent)
    end
    line(18, 39, 46, 39, colors.cream)
    line(20, 31, 44, 31, colors.cream)
  elseif index == 19 then
    rect(14, 21, 36, 30, colors.outline)
    rect(17, 24, 30, 24, colors.main)
    ellipse(32, 24, 6, 5, colors.accent)
    ellipse(17, 36, 4, 6, colors.accent)
    ellipse(47, 38, 5, 4, colors.accent)
    rect(22, 28, 3, 3, colors.cream)
    rect(38, 41, 5, 3, colors.light)
  elseif index == 20 then
    rect(18, 32, 28, 20, colors.outline)
    rect(21, 35, 22, 15, colors.main)
    polygon({{13, 33}, {32, 15}, {51, 33}, {46, 36}, {32, 23}, {18, 37}}, colors.accent)
    rect(29, 39, 7, 13, colors.outline)
    rect(22, 38, 5, 6, colors.cream)
    rect(38, 38, 5, 6, colors.cream)
  elseif index == 21 then
    for _, point in ipairs({{32, 13}, {47, 22}, {50, 40}, {32, 49}, {14, 40}, {17, 22}}) do
      line(32, 32, point[1], point[2], colors.accent)
      sparkle(point[1] - 2, point[2] - 2, colors.light)
    end
    outlinedEllipse(32, 32, 5, 5, colors.main, colors.outline)
    sparkle(10, 17, colors.cream)
  elseif index == 22 then
    rect(24, 23, 16, 29, colors.outline)
    rect(27, 26, 10, 23, colors.main)
    rect(28, 29, 2, 14, colors.light)
    rect(29, 20, 6, 3, colors.outline)
    polygon({{28, 19}, {30, 12}, {34, 17}, {35, 22}, {31, 24}}, colors.accent)
    ellipse(31, 18, 2, 3, colors.cream)
    rect(20, 52, 24, 3, colors.shadow)
  elseif index == 23 then
    outlinedEllipse(32, 26, 17, 19, colors.main, colors.outline)
    rect(29, 43, 6, 5, colors.accent)
    line(24, 42, 29, 50, colors.outline)
    line(40, 42, 35, 50, colors.outline)
    rect(27, 49, 10, 7, colors.outline)
    rect(29, 50, 6, 4, colors.accent)
    ellipse(26, 20, 5, 8, colors.light)
    line(17, 57, 47, 57, colors.shadow)
  elseif index == 24 then
    polygon({{12, 41}, {52, 41}, {44, 51}, {21, 51}}, colors.outline)
    polygon({{15, 42}, {49, 42}, {42, 48}, {23, 48}}, colors.main)
    polygon({{31, 17}, {31, 39}, {18, 38}}, colors.accent)
    polygon({{34, 22}, {47, 38}, {34, 38}}, colors.light)
    line(13, 55, 52, 55, colors.cream)
    line(19, 58, 46, 58, colors.accent)
  elseif index == 25 then
    polygon({{19, 36}, {45, 36}, {39, 53}, {25, 53}}, colors.accent)
    line(25, 50, 31, 31, colors.outline)
    line(32, 50, 32, 28, colors.outline)
    line(39, 50, 34, 33, colors.outline)
    for _, point in ipairs({{24, 25}, {33, 20}, {41, 27}}) do
      outlinedEllipse(point[1], point[2], 8, 8, colors.main, colors.outline)
      ellipse(point[1] - 2, point[2] - 2, 2, 2, colors.cream)
    end
    line(22, 44, 42, 44, colors.light)
  end
end

for index, motif in ipairs(motifs) do
  image = Image(64, 64, ColorMode.RGB)
  local sprite = Sprite(64, 64, ColorMode.RGB)
  local layer = sprite.layers[1]
  layer.name = motif
  drawMotif(index, palette(index))
  sprite:newCel(layer, 1, image, Point(0, 0))
  sprite:saveAs(sourceDir .. "/" .. motif .. ".aseprite")
end

print("Created 25 editable pixel illustrations in " .. sourceDir)
