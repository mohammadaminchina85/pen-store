Add-Type -AssemblyName System.Drawing
$dir = "D:\pen\tmp\candidates"
$files = Get-ChildItem $dir -File | Where-Object { $_.Extension -match '\.(jpg|jpeg|png|webp)$' } | Sort-Object Name
$cols = 5
$thumbW = 240
$thumbH = 180
$labelH = 34
$perSheet = 25
$sheet = 0
for ($start = 0; $start -lt $files.Count; $start += $perSheet) {
  $batch = $files[$start..([Math]::Min($start + $perSheet - 1, $files.Count - 1))]
  $rows = [Math]::Ceiling($batch.Count / $cols)
  $bmp = New-Object System.Drawing.Bitmap ($cols * $thumbW), ($rows * ($thumbH + $labelH))
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::White)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $font = New-Object System.Drawing.Font("Arial", 8)
  $brush = [System.Drawing.Brushes]::Black
  for ($i = 0; $i -lt $batch.Count; $i++) {
    $f = $batch[$i]
    $col = $i % $cols
    $row = [Math]::Floor($i / $cols)
    $x = $col * $thumbW
    $y = $row * ($thumbH + $labelH)
    try {
      $img = [System.Drawing.Image]::FromFile($f.FullName)
      $ratio = [Math]::Min(($thumbW - 10) / $img.Width, ($thumbH - 10) / $img.Height)
      $w = [int]($img.Width * $ratio)
      $h = [int]($img.Height * $ratio)
      $g.DrawImage($img, $x + [int](($thumbW - $w) / 2), $y + [int](($thumbH - $h) / 2), $w, $h)
      $img.Dispose()
    } catch { }
    $g.DrawString(($start + $i).ToString() + ". " + $f.Name, $font, $brush, $x + 3, $y + $thumbH + 2, (New-Object System.Drawing.StringFormat))
    $g.DrawRectangle([System.Drawing.Pens]::LightGray, $x, $y, $thumbW - 1, ($thumbH + $labelH) - 1)
  }
  $g.Dispose()
  $out = "D:\pen\tmp\contact-$sheet.jpg"
  $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Jpeg)
  $bmp.Dispose()
  Write-Output $out
  $sheet++
}
