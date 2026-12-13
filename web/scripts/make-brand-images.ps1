# Regenerates the static brand images in web/src/app from the PopupOutlet mark (public/mark.svg):
#   icon.png (192x192), apple-icon.png (180x180), opengraph-image.png (1200x630)
# Windows only (System.Drawing). Run from anywhere:  powershell -File web/scripts/make-brand-images.ps1
Add-Type -AssemblyName System.Drawing

$out = Join-Path $PSScriptRoot "..\src\app"
$dark = [System.Drawing.ColorTranslator]::FromHtml("#191916")
$gold = [System.Drawing.ColorTranslator]::FromHtml("#ffc652")
$cream = [System.Drawing.ColorTranslator]::FromHtml("#e8e6df")

# Mark geometry from mark.svg (viewBox 0 0 40 40): circle r=19 at (20,20) + bolt polygon.
$bolt = @(
  @(22, 5), @(9.5, 22), @(18.5, 22), @(17, 35), @(30, 17), @(21, 17)
)

function Draw-Mark($g, [float]$x, [float]$y, [float]$size, $bg) {
  $k = $size / 40.0
  $g.FillEllipse((New-Object System.Drawing.SolidBrush $dark), ($x + 1 * $k), ($y + 1 * $k), (38 * $k), (38 * $k))
  $pts = $bolt | ForEach-Object { New-Object System.Drawing.PointF(($x + $_[0] * $k), ($y + $_[1] * $k)) }
  $g.FillPolygon((New-Object System.Drawing.SolidBrush $gold), [System.Drawing.PointF[]]$pts)
}

function New-Canvas([int]$w, [int]$h, $bg) {
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  if ($bg -eq $null) { $g.Clear([System.Drawing.Color]::Transparent) } else { $g.Clear($bg) }
  return @{ Bmp = $bmp; G = $g }
}

# icon.png - transparent corners, like the SVG favicon
$c = New-Canvas 192 192 $null
Draw-Mark $c.G 0 0 192 $null
$c.Bmp.Save((Join-Path $out "icon.png"), [System.Drawing.Imaging.ImageFormat]::Png)

# apple-icon.png - iOS ignores transparency, so use a white square
$c = New-Canvas 180 180 ([System.Drawing.Color]::White)
Draw-Mark $c.G 0 0 180 $null
$c.Bmp.Save((Join-Path $out "apple-icon.png"), [System.Drawing.Imaging.ImageFormat]::Png)

# opengraph-image.png - 1200x630 default link preview
$c = New-Canvas 1200 630 $dark
$g = $c.G
$ring = New-Object System.Drawing.Pen $gold, 3
$g.DrawEllipse($ring, 90, 120, 130, 130)
Draw-Mark $g 90 120 130 $null
$big = New-Object System.Drawing.Font "Segoe UI", 70, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
$mid = New-Object System.Drawing.Font "Segoe UI", 40, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
$small = New-Object System.Drawing.Font "Segoe UI", 30, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
$white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
$goldB = New-Object System.Drawing.SolidBrush $gold
$creamB = New-Object System.Drawing.SolidBrush $cream
$g.DrawString("Popup", $big, $white, 240, 138)
$popW = $g.MeasureString("Popup", $big).Width - 18
$g.DrawString("Outlet", $big, $goldB, (240 + $popW), 138)
$rect = New-Object System.Drawing.RectangleF 90, 300, 1020, 180
$g.DrawString("Premium pop-up power outlets with USB-C fast charging for kitchens, islands and desks.", $mid, $creamB, $rect)
$g.DrawString("Free US shipping  |  popupoutlet.com", $small, $goldB, 90, 500)
$c.Bmp.Save((Join-Path $out "opengraph-image.png"), [System.Drawing.Imaging.ImageFormat]::Png)

Write-Output "Wrote icon.png, apple-icon.png, opengraph-image.png to $out"
